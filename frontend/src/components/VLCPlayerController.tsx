import React, { useEffect, useRef, useState } from 'react';
import { Platform, Text, View, StyleSheet } from 'react-native';
import { usePlaybackStore } from '../store/playbackStore';
import { API_URL } from '../constants/Config';

// Check if expo-audio is available (development build only)
let useAudioPlayer: any = null;
let setAudioModeAsync: any = null;
try {
  const expoAudio = require('expo-audio');
  useAudioPlayer = expoAudio.useAudioPlayer;
  setAudioModeAsync = expoAudio.setAudioModeAsync;
} catch (e) {
  console.warn('[VLCPlayerController] expo-audio not available - need development build');
}

/**
 * Audio Player Controller for Mobile (Android/iOS)
 * Gets audio URL from backend and plays with expo-audio
 * REQUIRES: Development build (not available in Expo Go)
 */
const VLCPlayerController: React.FC = () => {
  const { currentSong } = usePlaybackStore();

  // Only work on native platforms
  if (Platform.OS === 'web') {
    return null;
  }

  // Show message if expo-audio not available (Expo Go)
  if (!useAudioPlayer) {
    return (
      <View style={styles.container}>
        <Text style={styles.text}>
          📱 Mobile audio requires a development build.{'\n'}
          Expo Go doesn't support audio playback.{'\n\n'}
          Run: npx expo install expo-dev-client{'\n'}
          Then: npx eas build --profile development
        </Text>
      </View>
    );
  }

  // Get the YouTube video ID
  const videoId = currentSong && (currentSong as any).videoId 
    ? (currentSong as any).videoId 
    : null;

  // Configure audio mode
  useEffect(() => {
    if (!setAudioModeAsync) return;
    
    const configureAudio = async () => {
      try {
        await setAudioModeAsync({
          playsInSilentMode: true,
        });
        console.log('[MobileAudio] Audio mode configured');
      } catch (error) {
        console.error('[MobileAudio] Error configuring audio:', error);
      }
    };
    
    configureAudio();
  }, []);

  // This would ideally use expo-audio's useAudioPlayer hook with dynamic URL
  // But for now, we show a message that mobile audio is coming soon
  return (
    <View style={styles.container}>
      <Text style={styles.text}>
        🎵 Mobile YouTube playback coming soon!{'\n'}
        For now, please use the web version at localhost:8081
      </Text>
    </View>
  );

  return null;
};

const styles = StyleSheet.create({
  container: {
    padding: 20,
    backgroundColor: '#ff6b6b',
    margin: 10,
    borderRadius: 10,
  },
  text: {
    color: 'white',
    fontSize: 14,
    textAlign: 'center',
  },
});

export default VLCPlayerController;
