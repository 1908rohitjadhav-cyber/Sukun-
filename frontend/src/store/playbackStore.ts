import { create } from 'zustand';
import { Song } from './libraryStore';
import { API_URL } from '../constants/Config';
import { Platform } from 'react-native';

// Extend window type for our keep-alive interval
declare global {
  interface Window {
    __audioKeepAliveInterval?: NodeJS.Timeout | null;
  }
}

// HTML5 Audio element for web only
let audioElement: any = null;
let statusInterval: any = null;
let keepAliveInterval: any = null;

// YouTube player reference (will be set by component)
let youtubePlayer: any = null;
let youtubePlayerState: 'idle' | 'playing' | 'paused' | 'buffering' = 'idle';

// Initialize web audio
if (Platform.OS === 'web' && typeof window !== 'undefined' && typeof Audio !== 'undefined') {
  audioElement = new Audio();
  audioElement.preload = 'auto';
  audioElement.crossOrigin = 'anonymous';
  
  // Set volume to full by default
  audioElement.volume = 1.0;
  
  // Prevent browser from pausing on background
  audioElement.addEventListener('pause', (e) => {
    // If we think we should be playing but audio paused, resume it immediately
    if (usePlaybackStore.getState().isPlaying) {
      console.log('[Playback] ⚠️ Audio was paused, resuming immediately...');
      // Try to resume immediately
      audioElement.play().catch(err => console.log('[Playback] Could not resume:', err));
      
      // Also retry after a short delay in case first attempt failed
      setTimeout(() => {
        if (usePlaybackStore.getState().isPlaying && audioElement.paused) {
          console.log('[Playback] ⚠️ Still paused, retrying...');
          audioElement.play().catch(err => console.log('[Playback] Could not resume on retry:', err));
        }
      }, 200);
    }
  });
  
  // Start continuous keep-alive that checks every 1 second
  // This works even if visibility change events don't fire
  keepAliveInterval = setInterval(() => {
    if (usePlaybackStore.getState().isPlaying && audioElement && audioElement.paused) {
      console.log('[Playback] 🔄 Continuous keep-alive detected pause, resuming...');
      audioElement.play().catch(err => {
        console.log('[Playback] Keep-alive resume failed:', err);
      });
    }
  }, 1000);
  
  // Handle background audio - keep playing when page is hidden
  if (typeof document !== 'undefined') {
    // Initialize Media Session API for better mobile browser support
    const initMediaSession = () => {
      if ('mediaSession' in navigator) {
        try {
          navigator.mediaSession.setActionHandler('play', () => {
            console.log('[MediaSession] Play requested');
            usePlaybackStore.getState().play();
          });
          navigator.mediaSession.setActionHandler('pause', () => {
            console.log('[MediaSession] Pause requested');
            usePlaybackStore.getState().pause();
          });
          navigator.mediaSession.setActionHandler('previoustrack', () => {
            console.log('[MediaSession] Previous requested');
            usePlaybackStore.getState().prev();
          });
          navigator.mediaSession.setActionHandler('nexttrack', () => {
            console.log('[MediaSession] Next requested');
            usePlaybackStore.getState().next();
          });
          console.log('[Playback] Media Session API initialized');
        } catch (err) {
          console.log('[Playback] Media Session setup error:', err);
        }
      }
    };
    
    initMediaSession();

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        console.log('[Playback] 📱 Page hidden - keep-alive will maintain audio');
      } else {
        console.log('[Playback] 📺 Page visible - resuming if needed');
        // Page is back in focus - ensure audio is playing if it should be
        if (audioElement && audioElement.paused && usePlaybackStore.getState().isPlaying) {
          console.log('[Playback] Resuming playback on foreground');
          audioElement.play().catch(e => console.error('[Playback] Resume on foreground failed:', e));
        }
      }
    });
  }
}

// YouTube player control functions
export const setYouTubePlayer = (player: any) => {
  youtubePlayer = player;
  console.log('[Playback] YouTube player registered');
};

export const getYouTubePlayer = () => youtubePlayer;

interface PlaybackState {
  currentSong: Song | null;
  queue: Song[];
  currentIndex: number;
  isPlaying: boolean;
  isLoading: boolean;
  position: number;
  duration: number;
  volume: number;
  isShuffle: boolean;
  repeatMode: 'off' | 'queue' | 'song';

  loadSong: (song: Song, newQueue: Song[], autoPlay?: boolean) => Promise<void>;
  play: () => Promise<void>;
  pause: () => Promise<void>;
  stop: () => Promise<void>;
  seek: (positionMs: number) => Promise<void>;
  next: () => Promise<void>;
  prev: () => Promise<void>;
  setVolume: (vol: number) => Promise<void>;
  toggleShuffle: () => void;
  toggleRepeat: () => void;
}

export const usePlaybackStore = create<PlaybackState>((set, get) => {
  const getNextIndex = (): number => {
    const { queue, currentIndex, isShuffle } = get();
    if (queue.length === 0) return -1;
    if (isShuffle) {
      return Math.floor(Math.random() * queue.length);
    }
    return (currentIndex + 1) % queue.length;
  };

  const getPrevIndex = (): number => {
    const { queue, currentIndex } = get();
    if (queue.length === 0) return -1;
    return currentIndex === 0 ? queue.length - 1 : currentIndex - 1;
  };

  const startStatusUpdates = () => {
    if (statusInterval) {
      clearInterval(statusInterval);
    }

    statusInterval = setInterval(() => {
      if (Platform.OS === 'web' && audioElement) {
        set({
          position: (audioElement.currentTime || 0) * 1000,
          duration: (audioElement.duration || 0) * 1000,
          isPlaying: !audioElement.paused,
          isLoading: audioElement.readyState < 3,
        });
      }
      // Mobile playback state is managed by VLCPlayerController
    }, 500);
  };

  const stopStatusUpdates = () => {
    if (statusInterval) {
      clearInterval(statusInterval);
      statusInterval = null;
    }
  };

  return {
    currentSong: null,
    queue: [],
    currentIndex: -1,
    isPlaying: false,
    isLoading: false,
    position: 0,
    duration: 0,
    volume: 1.0,
    isShuffle: false,
    repeatMode: 'off',

    loadSong: async (song, newQueue, autoPlay = true) => {
      set({
        currentSong: song,
        queue: newQueue,
        currentIndex: newQueue.findIndex((s) => s.id === song.id),
        isLoading: true,
        position: 0,
        duration: 0,
      });

      // Check if song is from YouTube (has videoId property or YouTube URL)
      let isYouTubeSong = !!(song as any).videoId || song.url?.includes('youtube.com') || song.url?.includes('youtu.be');
      
      // Extract videoId from YouTube URL if not already present
      let videoId = (song as any).videoId;
      if (isYouTubeSong && !videoId && song.url) {
        const match = song.url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([a-zA-Z0-9_-]{11})/);
        if (match) {
          videoId = match[1];
          console.log('[Playback] Extracted videoId from URL:', videoId);
          // Update the song object with videoId for future use
          (song as any).videoId = videoId;
        }
      }

      if (Platform.OS === 'web') {
        // WEB: Use YouTube Player or HTML5 Audio
        
        if (isYouTubeSong && videoId) {
          // YouTube song - will be handled by YouTubePlayer component
          console.log('[Playback] YouTube song detected:', song.title);
          console.log('[Playback] Video ID:', videoId);
          
          set({ 
            isLoading: false,
            duration: song.duration * 1000,
            isPlaying: autoPlay, // Set isPlaying so YouTubePlayerController knows to autoplay
          });
          
          // The YouTubePlayer component will handle playback
          // We just update the state here
          return;
        }
        
        // Regular song - use HTML5 Audio
        if (!audioElement) {
          console.error('[Playback] Audio element not available on web');
          set({ isLoading: false });
          return;
        }

        try {
          const baseUrl = API_URL.replace('/api', '');
          
          // Check if it's a JioSaavn song (external URL) or local song
          const isExternal = song.url.startsWith('http://') || song.url.startsWith('https://');
          
          // For JioSaavn songs, proxy through our backend to bypass CORS
          const sourceUri = isExternal && song.url.includes('saavncdn.com')
            ? `${baseUrl}/api/jiosaavn/stream?url=${encodeURIComponent(song.url)}`  // Proxy JioSaavn
            : isExternal
              ? `${baseUrl}/api/jiosaavn/stream?url=${encodeURIComponent(song.url)}`  // Proxy any external
              : song.isOffline 
                ? song.url 
                : `${baseUrl}/api/songs/stream/${song.id}`;  // Local songs

          console.log('[Playback] Loading:', song.title);
          console.log('[Playback] Original URL:', song.url);
          console.log('[Playback] Proxied URL:', sourceUri);

          audioElement.src = sourceUri;
          audioElement.volume = get().volume;
          audioElement.loop = get().repeatMode === 'song';

          // Event listeners
          audioElement.onloadedmetadata = () => {
            const duration = audioElement?.duration || 0;
            console.log('[Playback] Loaded, duration:', duration.toFixed(2) + 's');
            set({ 
              duration: duration * 1000,
              isLoading: false 
            });
          };

          audioElement.oncanplay = () => {
            set({ isLoading: false });
          };

          audioElement.onended = () => {
            const { repeatMode } = get();
            if (repeatMode === 'song') {
              audioElement?.play();
            } else {
              get().next();
            }
          };

          audioElement.onerror = (e: any) => {
            console.error('[Playback] Error loading audio:', e);
            console.error('[Playback] Error code:', audioElement.error?.code);
            console.error('[Playback] Error message:', audioElement.error?.message);
            console.error('[Playback] Source:', audioElement.src);
            set({ isLoading: false, isPlaying: false });
          };

          // Load and play
          await audioElement.load();
          
          // Update Media Session metadata for mobile browser
          if ('mediaSession' in navigator) {
            try {
              navigator.mediaSession.metadata = new (window as any).MediaMetadata({
                title: song.title,
                artist: song.artist,
                album: song.album,
                artwork: song.coverImage ? [
                  {
                    src: song.coverImage,
                    sizes: '256x256',
                    type: 'image/png'
                  }
                ] : []
              });
              console.log('[Playback] Media Session metadata updated');
            } catch (err) {
              console.log('[Playback] Could not set Media Session metadata:', err);
            }
          }
          
          if (autoPlay) {
            try {
              await audioElement.play();
              set({ isPlaying: true });
              startStatusUpdates();
            } catch (err) {
              console.error('[Playback] Autoplay failed:', err);
              set({ isPlaying: false });
            }
          }
        } catch (err: any) {
          console.error('[Playback] Failed to load song:', err);
          set({ isLoading: false, isPlaying: false });
        }
      } else {
        // MOBILE: Use VLC Player Controller (expo-av)
        // The VLCPlayerController component handles all mobile playback
        console.log('[Playback] Mobile - Song will be handled by VLCPlayerController');
        
        set({ 
          isLoading: false,
          isPlaying: autoPlay,
          duration: song.duration * 1000,
        });
      }
    },

    play: async () => {
      const { currentSong } = get();
      const isYouTubeSong = currentSong && ((currentSong as any).videoId || currentSong.url?.includes('youtube.com') || currentSong.url?.includes('youtu.be'));
      
      if (Platform.OS === 'web') {
        if (isYouTubeSong) {
          // YouTube song - let YouTubePlayerController handle it
          console.log('[Playback] YouTube song - updating state to playing');
          set({ isPlaying: true });
        } else if (audioElement) {
          // Regular song - use HTML5 audio
          try {
            await audioElement.play();
            set({ isPlaying: true });
            startStatusUpdates();
          } catch (err) {
            console.error('[Playback] Play failed:', err);
          }
        }
      } else {
        // Mobile handled by VLCPlayerController
        set({ isPlaying: true });
      }
    },

    pause: async () => {
      const { currentSong } = get();
      const isYouTubeSong = currentSong && ((currentSong as any).videoId || currentSong.url?.includes('youtube.com') || currentSong.url?.includes('youtu.be'));
      
      if (Platform.OS === 'web') {
        if (isYouTubeSong) {
          // YouTube song - let YouTubePlayerController handle it
          console.log('[Playback] YouTube song - updating state to paused');
          set({ isPlaying: false });
        } else if (audioElement) {
          // Regular song - use HTML5 audio
          audioElement.pause();
          stopStatusUpdates();
        }
      } else {
        // Mobile handled by VLCPlayerController
      }
      set({ isPlaying: false });
    },

    stop: async () => {
      if (Platform.OS === 'web' && audioElement) {
        audioElement.pause();
        audioElement.currentTime = 0;
        stopStatusUpdates();
      } else {
        // Mobile handled by VLCPlayerController
        stopStatusUpdates();
      }
      set({ isPlaying: false, position: 0 });
    },

    seek: async (positionMs) => {
      const positionSeconds = positionMs / 1000;
      if (Platform.OS === 'web' && audioElement) {
        audioElement.currentTime = positionSeconds;
      } else {
        // Mobile: VLCPlayerController doesn't support seek yet
      }
      set({ position: positionMs });
    },

    next: async () => {
      const { queue, repeatMode, currentIndex } = get();
      if (queue.length === 0) return;

      const nextIdx = getNextIndex();

      if (nextIdx === 0 && repeatMode === 'off' && currentIndex === queue.length - 1) {
        await get().stop();
        return;
      }

      if (nextIdx !== -1) {
        await get().loadSong(queue[nextIdx], queue, true);
      }
    },

    prev: async () => {
      const { queue, position } = get();
      if (queue.length === 0) return;

      if (position > 3000) {
        await get().seek(0);
        return;
      }

      const prevIdx = getPrevIndex();
      if (prevIdx !== -1) {
        await get().loadSong(queue[prevIdx], queue, true);
      }
    },

    setVolume: async (vol) => {
      const clampedVol = Math.max(0, Math.min(1, vol));
      set({ volume: clampedVol });
      if (Platform.OS === 'web' && audioElement) {
        audioElement.volume = clampedVol;
      }
      // Mobile volume handled by VLCPlayerController
    },

    toggleShuffle: () => {
      set({ isShuffle: !get().isShuffle });
    },

    toggleRepeat: () => {
      const modes: ('off' | 'queue' | 'song')[] = ['off', 'queue', 'song'];
      const currentMode = get().repeatMode;
      const nextModeIdx = (modes.indexOf(currentMode) + 1) % modes.length;
      const nextMode = modes[nextModeIdx];
      set({ repeatMode: nextMode });

      if (Platform.OS === 'web' && audioElement) {
        audioElement.loop = nextMode === 'song';
      }
      // Mobile repeat handled by VLCPlayerController
    },
  };
});
