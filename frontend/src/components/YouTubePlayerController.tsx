import React, { useEffect, useRef, useState, useCallback } from 'react';
import { Platform } from 'react-native';
import YouTube, { YouTubePlayer } from 'react-youtube';
import { usePlaybackStore } from '../store/playbackStore';
import { API_URL } from '../constants/Config';

/**
 * Simple YouTube Player Controller
 * Minimal state management to avoid render loops
 */
const YouTubePlayerController = () => {
  const playerRef = useRef<YouTubePlayer | null>(null);
  const [shouldRender, setShouldRender] = useState(false);
  const progressIntervalRef = useRef<NodeJS.Timeout | null>(null);
  
  const { currentSong, isPlaying, volume } = usePlaybackStore();
  const isWeb = Platform.OS === 'web';
  
  const videoId = currentSong && (currentSong as any).videoId 
    ? (currentSong as any).videoId 
    : null;

  // Decide if we should render the YouTube component
  // Only render once we have a videoId AND are web platform
  useEffect(() => {
    if (isWeb && videoId) {
      setShouldRender(true);
    } else {
      setShouldRender(false);
    }
  }, [videoId, isWeb]);

  // Update progress bar for YouTube player
  useEffect(() => {
    // Don't start interval until player is ready
    if (!playerRef.current) {
      return;
    }

    // Clear any existing interval
    if (progressIntervalRef.current) {
      clearInterval(progressIntervalRef.current);
    }

    console.log('[YouTubeController] 📊 Starting progress tracking');

    // Update progress every 500ms
    progressIntervalRef.current = setInterval(() => {
      if (!playerRef.current) return;

      try {
        const currentTime = playerRef.current.getCurrentTime() * 1000; // Convert to ms
        const duration = playerRef.current.getDuration() * 1000; // Convert to ms
        
        // Only update if we have valid values
        if (!isNaN(currentTime) && !isNaN(duration) && duration > 0) {
          usePlaybackStore.setState({
            position: currentTime,
            duration: duration,
          });
        }
      } catch (e) {
        // Silently catch errors during progress update
      }
    }, 500);

    return () => {
      if (progressIntervalRef.current) {
        console.log('[YouTubeController] 📊 Stopping progress tracking');
        clearInterval(progressIntervalRef.current);
        progressIntervalRef.current = null;
      }
    };
  }, []); // Empty deps - set up once when component mounts

  // Handle play/pause - NO DEPENDENCIES on videoId to avoid re-runs
  useEffect(() => {
    if (!playerRef.current || !shouldRender) return;

    if (isPlaying) {
      try {
        console.log('[YouTubeController] ▶️ Play');
        playerRef.current.playVideo();
      } catch (e) {
        console.error('[YouTubeController] Play error:', e);
      }
    } else {
      try {
        console.log('[YouTubeController] ⏸️ Pause');
        playerRef.current.pauseVideo();
      } catch (e) {
        console.error('[YouTubeController] Pause error:', e);
      }
    }
  }, [isPlaying, shouldRender]);
  
  // Keep YouTube player alive when backgrounded
  useEffect(() => {
    if (!playerRef.current || !shouldRender) return;
    
    const keepAliveInterval = setInterval(() => {
      if (!playerRef.current || !isPlaying) return;
      
      try {
        const playerState = playerRef.current.getPlayerState();
        // If should be playing (state 1) but isn't, resume
        if (playerState !== 1 && playerState !== 3) { // 1 = playing, 3 = buffering
          console.log('[YouTubeController] 🔄 Keep-alive: Resuming YouTube player');
          playerRef.current.playVideo();
        }
      } catch (e) {
        // Silently ignore errors
      }
    }, 1000);
    
    return () => clearInterval(keepAliveInterval);
  }, [isPlaying, shouldRender]);

  // Handle volume
  useEffect(() => {
    if (!playerRef.current || !shouldRender) return;

    try {
      playerRef.current.setVolume(Math.round(volume * 100));
    } catch (e) {
      // Silently fail
    }
  }, [volume, shouldRender]);

  const handleReady = useCallback((event: { target: YouTubePlayer }) => {
    console.log('[YouTubeController] 🎥 Ready:', videoId);
    playerRef.current = event.target;
    
    try {
      event.target.setVolume(Math.round(volume * 100));
    } catch (e) {
      // Ignore
    }

    usePlaybackStore.setState({ isLoading: false });

    // Auto-play if needed
    if (isPlaying) {
      setTimeout(() => {
        try {
          console.log('[YouTubeController] 🎬 Auto-playing');
          event.target.playVideo();
        } catch (e) {
          console.error('[YouTubeController] Auto-play error:', e);
        }
      }, 100);
    }
  }, [videoId, isPlaying, volume]);

  const handleStateChange = useCallback((event: { data: number }) => {
    const state = event.data;
    // 1 = playing, 2 = paused, 0 = ended, -1 = unstarted, 3 = buffering, 5 = cued
    
    if (state === 0) {
      console.log('[YouTubeController] ⏹️ Ended');
      usePlaybackStore.getState().next();
    } else if (state === 1) {
      console.log('[YouTubeController] ▶️ Playing (from state)');
      usePlaybackStore.setState({ isPlaying: true, isLoading: false });
    } else if (state === 2) {
      // IMPORTANT: Ignore pause events when page is hidden (browser backgrounded)
      // The YouTube player fires pause when tab goes background
      // We don't want to set isPlaying: false because keep-alive will resume it
      if (!document.hidden) {
        console.log('[YouTubeController] ⏸️ Paused (from state)');
        usePlaybackStore.setState({ isPlaying: false });
      } else {
        console.log('[YouTubeController] ⏸️ Pause detected in background (ignored)');
        // Page is hidden, don't update state - keep-alive will handle resuming
      }
    } else if (state === 3) {
      console.log('[YouTubeController] ⏳ Buffering');
      usePlaybackStore.setState({ isLoading: true });
    }
  }, []);

  const handleError = useCallback((event: { data: number }) => {
    const errorCodes: { [key: number]: string } = {
      2: 'Invalid parameter',
      5: 'HTML5 player error',
      100: 'Video not found',
      101: 'Video embedding not allowed',
      150: 'Video embedding not allowed',
    };
    
    const errorMsg = errorCodes[event.data] || `Error ${event.data}`;
    console.error('[YouTubeController] ❌ Error:', errorMsg);
    
    // Fallback to JioSaavn if YouTube video can't be embedded
    if ([100, 101, 150].includes(event.data)) {
      console.log('[YouTubeController] 🔄 Trying JioSaavn fallback');
      
      const { currentSong, queue } = usePlaybackStore.getState();
      if (currentSong && (currentSong as any).videoId) {
        const searchQuery = `${currentSong.title} ${currentSong.artist}`;
        
        fetch(`${API_URL}/jiosaavn/search?q=${encodeURIComponent(searchQuery)}&limit=5`)
          .then(res => res.json())
          .then(data => {
            if (data.results && data.results.length > 0) {
              const jioSong = data.results[0];
              console.log('[YouTubeController] ✅ Found on JioSaavn:', jioSong.title);
              
              const jioSaavnSong = {
                id: jioSong.id || `jio_${Date.now()}`,
                title: jioSong.title || currentSong.title,
                artist: jioSong.artist || currentSong.artist,
                album: jioSong.album || 'JioSaavn',
                genre: 'Music',
                duration: jioSong.duration || currentSong.duration,
                url: jioSong.url,
                coverImage: jioSong.thumbnail || currentSong.coverImage,
                isOffline: false,
                createdAt: new Date().toISOString(),
              };
              
              usePlaybackStore.getState().loadSong(jioSaavnSong, queue, true);
            } else {
              console.log('[YouTubeController] Not found on JioSaavn, skipping');
              setTimeout(() => {
                usePlaybackStore.getState().next();
              }, 500);
            }
          })
          .catch(err => {
            console.error('[YouTubeController] JioSaavn search failed:', err);
            setTimeout(() => {
              usePlaybackStore.getState().next();
            }, 500);
          });
      }
    }
  }, []);

  if (!shouldRender || !videoId) {
    return null;
  }

  const opts = {
    height: '0',
    width: '0',
    playerVars: {
      autoplay: 0,
      controls: 0,
      disablekb: 1,
      fs: 0,
      modestbranding: 1,
      playsinline: 1,
      rel: 0,
      showinfo: 0,
      iv_load_policy: 3,
      cc_load_policy: 0,
      enablejsapi: 1,
    },
  };

  return (
    <div style={{ position: 'absolute', top: -9999, left: -9999 }}>
      <YouTube
        videoId={videoId}
        opts={opts}
        onReady={handleReady}
        onStateChange={handleStateChange}
        onError={handleError}
      />
    </div>
  );
};

YouTubePlayerController.displayName = 'YouTubePlayerController';

export default YouTubePlayerController;
