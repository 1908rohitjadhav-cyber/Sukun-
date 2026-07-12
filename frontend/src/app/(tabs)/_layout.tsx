import React, { useState } from 'react';
import { Tabs } from 'expo-router';
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  Image,
  Dimensions,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { usePlaybackStore } from '../../store/playbackStore';
import { STATIC_URL } from '../../constants/Config';
import PlayerModal from '../../components/PlayerModal';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export default function TabLayout() {
  const [playerExpanded, setPlayerExpanded] = useState(false);
  const { currentSong, isPlaying, play, pause, next, position, duration } = usePlaybackStore();

  const progressPercentage = duration > 0 ? position / duration : 0;

  // Resolve cover image path
  const coverUrl = currentSong?.coverImage.startsWith('file://')
    ? currentSong.coverImage
    : `${STATIC_URL}/${currentSong?.coverImage}`;

  return (
    <View style={styles.container}>
      <Tabs
        screenOptions={{
          headerShown: false,
          tabBarActiveTintColor: '#A78BFA',
          tabBarInactiveTintColor: 'rgba(255,255,255,0.4)',
          tabBarStyle: styles.tabBar,
          tabBarLabelStyle: styles.tabBarLabel,
          tabBarHideOnKeyboard: true,
        }}
      >
        <Tabs.Screen
          name="index"
          options={{
            title: 'Home',
            tabBarIcon: ({ color, focused }) => (
              <Ionicons name={focused ? 'home' : 'home-outline'} size={22} color={color} />
            ),
          }}
        />
        <Tabs.Screen
          name="search"
          options={{
            title: 'Search',
            tabBarIcon: ({ color, focused }) => (
              <Ionicons name={focused ? 'search' : 'search-outline'} size={22} color={color} />
            ),
          }}
        />
        <Tabs.Screen
          name="library"
          options={{
            title: 'Library',
            tabBarIcon: ({ color, focused }) => (
              <Ionicons name={focused ? 'musical-notes' : 'musical-notes-outline'} size={22} color={color} />
            ),
          }}
        />
        <Tabs.Screen
          name="profile"
          options={{
            title: 'Profile',
            tabBarIcon: ({ color, focused }) => (
              <Ionicons name={focused ? 'person' : 'person-outline'} size={22} color={color} />
            ),
          }}
        />
      </Tabs>

      {/* Floating Mini-Player */}
      {currentSong && (
        <TouchableOpacity
          activeOpacity={0.9}
          onPress={() => setPlayerExpanded(true)}
          style={styles.miniPlayer}
        >
          {/* Progress Tracker Background */}
          <View style={styles.miniProgressContainer}>
            <View style={[styles.miniProgressBar, { width: `${progressPercentage * 100}%` }]} />
          </View>

          <View style={styles.miniPlayerContent}>
            {/* Album Cover */}
            <Image source={{ uri: coverUrl }} style={styles.miniCover} />

            {/* Title & Artist */}
            <View style={styles.miniInfo}>
              <Text style={styles.miniTitle} numberOfLines={1}>
                {currentSong.title}
              </Text>
              <Text style={styles.miniArtist} numberOfLines={1}>
                {currentSong.artist}
              </Text>
            </View>

            {/* Play/Pause Button */}
            <TouchableOpacity
              onPress={() => (isPlaying ? pause() : play())}
              style={styles.miniControlBtn}
            >
              <Ionicons name={isPlaying ? 'pause' : 'play'} size={24} color="#fff" />
            </TouchableOpacity>

            {/* Next Button */}
            <TouchableOpacity onPress={() => next()} style={styles.miniControlBtn}>
              <Ionicons name="play-forward" size={24} color="#fff" />
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      )}

      {/* Full Screen Player Modal */}
      <PlayerModal visible={playerExpanded} onClose={() => setPlayerExpanded(false)} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0B0415',
  },
  tabBar: {
    position: 'absolute',
    bottom: 16,
    left: 16,
    right: 16,
    height: 64,
    borderRadius: 24,
    backgroundColor: 'rgba(15, 5, 29, 0.95)',
    borderTopWidth: 0,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    elevation: 0,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 15,
    paddingTop: 8,
    paddingBottom: 8,
  },
  tabBarLabel: {
    fontSize: 11,
    fontWeight: '600',
    marginTop: 4,
  },
  miniPlayer: {
    position: 'absolute',
    bottom: 92, // Sits perfectly floating above the 16px bottom inset + 64px height tab bar
    left: 16,
    right: 16,
    height: 64,
    backgroundColor: 'rgba(24, 10, 44, 0.92)',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.35,
    shadowRadius: 12,
    elevation: 5,
    zIndex: 99,
  },
  miniPlayerContent: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
  },
  miniCover: {
    width: 44,
    height: 44,
    borderRadius: 10,
    backgroundColor: 'rgba(255,255,255,0.05)',
  },
  miniInfo: {
    flex: 1,
    marginLeft: 12,
    marginRight: 8,
  },
  miniTitle: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '700',
  },
  miniArtist: {
    color: 'rgba(255,255,255,0.5)',
    fontSize: 12,
    fontWeight: '500',
    marginTop: 2,
  },
  miniControlBtn: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 4,
  },
  miniProgressContainer: {
    height: 2,
    width: '100%',
    backgroundColor: 'rgba(255,255,255,0.08)',
  },
  miniProgressBar: {
    height: '100%',
    backgroundColor: '#8B5CF6',
  },
});
