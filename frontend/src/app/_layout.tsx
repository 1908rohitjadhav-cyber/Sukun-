import { Stack, useRouter, useSegments } from 'expo-router';
import { useEffect } from 'react';
import { View, ActivityIndicator, StyleSheet, Text, StatusBar, Platform } from 'react-native';
import { useAuthStore } from '../store/authStore';
import { LinearGradient } from 'expo-linear-gradient';
import YouTubePlayerController from '../components/YouTubePlayerController';
import VLCPlayerController from '../components/VLCPlayerController';

export default function RootLayout() {
  const { token, loading, loadStoredAuth } = useAuthStore();
  const segments = useSegments();
  const router = useRouter();

  // Load JWT token from local storage on startup
  useEffect(() => {
    loadStoredAuth();
  }, []);

  // Handle routing redirects when auth state changes
  useEffect(() => {
    if (loading) return;

    const inAuthGroup = segments[0] === 'auth';

    if (!token) {
      // Force user to login page
      router.replace('/auth/login');
    } else if (token && (inAuthGroup || !segments[0])) {
      // Direct logged-in user to the music tabs dashboard
      router.replace('/(tabs)');
    }
  }, [token, loading, segments]);

  if (loading) {
    return (
      <LinearGradient
        colors={['#0F051D', '#1D0B3A', '#0B0415']}
        style={styles.loadingContainer}
      >
        <StatusBar barStyle="light-content" />
        <ActivityIndicator size="large" color="#8B5CF6" />
        <Text style={styles.loadingText}>SYNCING HARMONY...</Text>
      </LinearGradient>
    );
  }

  return (
    <>
      <StatusBar barStyle="light-content" />
      {/* YouTube Player Controller (Web only) */}
      <YouTubePlayerController />
      {/* VLC Player Controller (Mobile only) */}
      <VLCPlayerController />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="auth/login" />
        <Stack.Screen name="auth/register" />
        <Stack.Screen name="(tabs)" />
      </Stack>
    </>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    color: 'rgba(255, 255, 255, 0.7)',
    marginTop: 16,
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 2,
  },
});
