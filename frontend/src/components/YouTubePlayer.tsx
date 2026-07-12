import React, { useEffect, useRef, useState } from 'react';
import YouTube, { YouTubeProps, YouTubePlayer as YTPlayer } from 'react-youtube';
import { Platform } from 'react-native';

interface YouTubePlayerProps {
  videoId: string;
  autoplay?: boolean;
  onReady?: () => void;
  onPlay?: () => void;
  onPause?: () => void;
  onEnd?: () => void;
  onError?: (error: any) => void;
  onStateChange?: (state: number) => void;
  volume?: number;
  seekTo?: number;
}

/**
 * YouTube Player Component for Web
 * Plays YouTube videos in audio-only mode (hidden player)
 */
const YouTubePlayerComponent: React.FC<YouTubePlayerProps> = ({
  videoId,
  autoplay = false,
  onReady,
  onPlay,
  onPause,
  onEnd,
  onError,
  onStateChange,
  volume = 100,
  seekTo,
}) => {
  const playerRef = useRef<YTPlayer | null>(null);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    if (isReady && playerRef.current && seekTo !== undefined) {
      playerRef.current.seekTo(seekTo, true);
    }
  }, [seekTo, isReady]);

  useEffect(() => {
    if (isReady && playerRef.current) {
      playerRef.current.setVolume(volume);
    }
  }, [volume, isReady]);

  const opts: YouTubeProps['opts'] = {
    height: '0',
    width: '0',
    playerVars: {
      autoplay: autoplay ? 1 : 0,
      controls: 0,
      disablekb: 1,
      fs: 0,
      modestbranding: 1,
      playsinline: 1,
      rel: 0,
      showinfo: 0,
      iv_load_policy: 3,
      cc_load_policy: 0,
    },
  };

  const handleReady = (event: { target: YTPlayer }) => {
    console.log('[YouTubePlayer] Player ready for video:', videoId);
    playerRef.current = event.target;
    setIsReady(true);
    
    // Set initial volume
    event.target.setVolume(volume);
    
    if (onReady) {
      onReady();
    }
  };

  const handleStateChange = (event: { data: number }) => {
    console.log('[YouTubePlayer] State changed:', event.data);
    
    // YouTube Player States:
    // -1 (unstarted)
    // 0 (ended)
    // 1 (playing)
    // 2 (paused)
    // 3 (buffering)
    // 5 (video cued)
    
    switch (event.data) {
      case 1: // Playing
        if (onPlay) onPlay();
        break;
      case 2: // Paused
        if (onPause) onPause();
        break;
      case 0: // Ended
        if (onEnd) onEnd();
        break;
    }
    
    if (onStateChange) {
      onStateChange(event.data);
    }
  };

  const handleError = (event: { data: number }) => {
    console.error('[YouTubePlayer] Error:', event.data);
    // Error codes:
    // 2 – Invalid parameter
    // 5 – HTML5 player error
    // 100 – Video not found or private
    // 101/150 – Video not allowed to be played in embedded players
    
    if (onError) {
      onError(event);
    }
  };

  // Only render on web
  if (Platform.OS !== 'web') {
    return null;
  }

  return (
    <div style={{ display: 'none' }}>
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

export default YouTubePlayerComponent;

// Export methods to control player externally
export interface YouTubePlayerHandle {
  play: () => void;
  pause: () => void;
  stop: () => void;
  seekTo: (seconds: number) => void;
  setVolume: (volume: number) => void;
  getDuration: () => number;
  getCurrentTime: () => number;
  getPlayerState: () => number;
}

export const createYouTubePlayerHandle = (player: YTPlayer | null): YouTubePlayerHandle | null => {
  if (!player) return null;
  
  return {
    play: () => player.playVideo(),
    pause: () => player.pauseVideo(),
    stop: () => player.stopVideo(),
    seekTo: (seconds: number) => player.seekTo(seconds, true),
    setVolume: (volume: number) => player.setVolume(volume),
    getDuration: () => player.getDuration(),
    getCurrentTime: () => player.getCurrentTime(),
    getPlayerState: () => player.getPlayerState(),
  };
};
