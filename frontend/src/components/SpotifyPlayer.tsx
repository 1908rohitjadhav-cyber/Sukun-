import React from 'react';
import { View, StyleSheet, Platform } from 'react-native';

interface SpotifyPlayerProps {
  playlistId?: string;
  trackId?: string;
  width?: string | number;
  height?: string | number;
}

export const SpotifyPlayer: React.FC<SpotifyPlayerProps> = ({
  playlistId = '3LMFTphmy8rgElvdil3xcv',
  trackId,
  width = '100%',
  height = 380,
}) => {
  // Only render on web
  if (Platform.OS !== 'web') {
    return null;
  }

  const embedUrl = trackId
    ? `https://open.spotify.com/embed/track/${trackId}?utm_source=generator&theme=0`
    : `https://open.spotify.com/embed/playlist/${playlistId}?utm_source=generator&theme=0`;

  return (
    <View style={[styles.container, { width, height }]}>
      <iframe
        title="Spotify Player"
        src={embedUrl}
        width="100%"
        height="100%"
        style={{ border: 0, borderRadius: 12 }}
        allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
        loading="lazy"
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: '#1a1a1a',
  },
});
