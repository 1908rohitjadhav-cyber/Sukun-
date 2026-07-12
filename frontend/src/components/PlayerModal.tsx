import React, { useEffect, useRef } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  Image,
  Dimensions,
  Animated,
  Easing,
  Platform,
  SafeAreaView,
  StatusBar,
  ScrollView,
  Modal,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons, Feather } from '@expo/vector-icons';
import { usePlaybackStore } from '../store/playbackStore';
import { useLibraryStore } from '../store/libraryStore';
import { useAuthStore } from '../store/authStore';
import { STATIC_URL } from '../constants/Config';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

interface PlayerModalProps {
  visible: boolean;
  onClose: () => void;
}

export default function PlayerModal({ visible, onClose }: PlayerModalProps) {
  const {
    currentSong,
    queue,
    currentIndex,
    isPlaying,
    position,
    duration,
    isShuffle,
    repeatMode,
    play,
    pause,
    next,
    prev,
    seek,
    toggleShuffle,
    toggleRepeat,
    loadSong,
  } = usePlaybackStore();

  const { favorites, toggleFavorite, isDownloaded, downloadSong, removeDownload } = useLibraryStore();
  const { token } = useAuthStore();

  const [showQueue, setShowQueue] = React.useState(false);

  // Rotation Animation
  const rotateAnim = useRef(new Animated.Value(0)).current;
  const rotateLoop = useRef<Animated.CompositeAnimation | null>(null);

  // Slide Animation for Modal open/close
  const slideAnim = useRef(new Animated.Value(SCREEN_HEIGHT)).current;

  // Rotation logic
  useEffect(() => {
    if (isPlaying) {
      rotateLoop.current = Animated.loop(
        Animated.timing(rotateAnim, {
          toValue: 1,
          duration: 15000,
          easing: Easing.linear,
          useNativeDriver: Platform.OS !== 'web',
        })
      );
      rotateLoop.current.start();
    } else {
      if (rotateLoop.current) {
        rotateLoop.current.stop();
      }
    }
    return () => {
      if (rotateLoop.current) rotateLoop.current.stop();
    };
  }, [isPlaying]);

  // Modal open/close slide transition
  useEffect(() => {
    Animated.spring(slideAnim, {
      toValue: visible ? 0 : SCREEN_HEIGHT,
      useNativeDriver: Platform.OS !== 'web',
      tension: 50,
      friction: 9,
    }).start();
  }, [visible]);

  if (!currentSong) return null;

  const isFav = favorites.some((s) => s.id === currentSong.id);
  const downloaded = isDownloaded(currentSong.id);

  // Format milliseconds to M:SS
  const formatTime = (ms: number) => {
    if (isNaN(ms) || ms <= 0) return '0:00';
    const totalSeconds = Math.floor(ms / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;
  };

  const handleSeek = (percentage: number) => {
    const targetMs = percentage * duration;
    seek(targetMs);
  };

  const handleFavoriteToggle = () => {
    if (token) {
      // Pass YouTube metadata if it's a YouTube song
      const youtubeMetadata = (currentSong as any).videoId ? {
        videoId: (currentSong as any).videoId,
        title: currentSong.title,
        artist: currentSong.artist,
        duration: currentSong.duration,
        thumbnail: currentSong.coverImage,
        url: currentSong.url,
      } : undefined;
      toggleFavorite(currentSong.id, token, youtubeMetadata);
    }
  };

  const handleDownloadToggle = () => {
    if (token) {
      if (downloaded) {
        removeDownload(currentSong.id);
      } else {
        downloadSong(currentSong, token);
      }
    }
  };

  const spin = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  const progressPercentage = duration > 0 ? position / duration : 0;

  // Resolve cover image path
  const coverUrl = currentSong.coverImage.startsWith('file://')
    ? currentSong.coverImage
    : `${STATIC_URL}/${currentSong.coverImage}`;

  return (
    <Animated.View style={[styles.modalContainer, { transform: [{ translateY: slideAnim }] }]}>
      <LinearGradient colors={['#1F0E3D', '#0F051D', '#090212']} style={styles.gradientBg}>
        <SafeAreaView style={styles.safeArea}>
          <StatusBar barStyle="light-content" />

          {/* Header */}
          <View style={styles.header}>
            <TouchableOpacity onPress={onClose} style={styles.headerButton}>
              <Ionicons name="chevron-down" size={28} color="#fff" />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>NOW PLAYING</Text>
            <View style={styles.headerRight}>
              <TouchableOpacity onPress={() => setShowQueue(true)} style={styles.headerButton}>
                <Ionicons
                  name="list-outline"
                  size={24}
                  color="rgba(255,255,255,0.6)"
                />
              </TouchableOpacity>
              <TouchableOpacity onPress={handleDownloadToggle} style={[styles.headerButton, { marginLeft: 8 }]}>
                <Ionicons
                  name={downloaded ? 'arrow-down-circle' : 'arrow-down-circle-outline'}
                  size={24}
                  color={downloaded ? '#8B5CF6' : 'rgba(255,255,255,0.6)'}
                />
              </TouchableOpacity>
            </View>
          </View>

          {/* Song Metadata top */}
          <View style={styles.metaTop}>
            <View>
              <Text style={styles.songTitle} numberOfLines={1}>{currentSong.title}</Text>
              <Text style={styles.songArtist} numberOfLines={1}>{currentSong.artist}</Text>
            </View>
            <TouchableOpacity onPress={handleFavoriteToggle} style={styles.favoriteButton}>
              <Ionicons
                name={isFav ? 'heart' : 'heart-outline'}
                size={28}
                color={isFav ? '#EF4444' : '#fff'}
              />
            </TouchableOpacity>
          </View>

          {/* Rotating Disk Area */}
          <View style={styles.diskContainer}>
            {/* Ambient Background Glow */}
            <View style={styles.glowRing} />

            {/* Rotating disk */}
            <Animated.View style={[styles.rotatingDiskBorder, { transform: [{ rotate: spin }] }]}>
              <View style={styles.rotatingDiskInner}>
                <Image source={{ uri: coverUrl }} style={styles.diskCover} />
                {/* Disk Center Hole */}
                <View style={styles.diskCenter} />
              </View>
            </Animated.View>
          </View>

          {/* Progress / Seeker Area */}
          <View style={styles.progressContainer}>
            {/* Custom Seeker Track */}
            <TouchableOpacity
              activeOpacity={0.8}
              style={styles.seekerTrack}
              onPress={(e) => {
                // Approximate press point for simple web/mobile seeking
                const clickX = e.nativeEvent.locationX;
                const trackWidth = SCREEN_WIDTH - 64;
                const pct = Math.max(0, Math.min(1, clickX / trackWidth));
                handleSeek(pct);
              }}
            >
              <View style={styles.seekerBackground} />
              <View style={[styles.seekerFill, { width: `${progressPercentage * 100}%` }]} />
              <View style={[styles.seekerHandle, { left: `${progressPercentage * 100}%` }]} />
            </TouchableOpacity>

            <View style={styles.timeRow}>
              <Text style={styles.timeText}>{formatTime(position)}</Text>
              <Text style={styles.timeText}>{formatTime(duration)}</Text>
            </View>
          </View>

          {/* Control Buttons */}
          <View style={styles.controlsRow}>
            {/* Shuffle */}
            <TouchableOpacity onPress={toggleShuffle} style={styles.iconButton}>
              <Ionicons
                name="shuffle-outline"
                size={26}
                color={isShuffle ? '#A78BFA' : 'rgba(255, 255, 255, 0.6)'}
              />
            </TouchableOpacity>

            {/* Previous */}
            <TouchableOpacity onPress={prev} style={styles.iconButton}>
              <Ionicons name="play-back" size={32} color="#fff" />
            </TouchableOpacity>

            {/* Play/Pause (Glass Container) */}
            <TouchableOpacity
              onPress={isPlaying ? pause : play}
              style={styles.playPauseContainer}
            >
              <Ionicons
                name={isPlaying ? 'pause' : 'play'}
                size={34}
                color="#fff"
                style={isPlaying ? null : { marginLeft: 4 }}
              />
            </TouchableOpacity>

            {/* Next */}
            <TouchableOpacity onPress={next} style={styles.iconButton}>
              <Ionicons name="play-forward" size={32} color="#fff" />
            </TouchableOpacity>

            {/* Repeat */}
            <TouchableOpacity onPress={toggleRepeat} style={styles.iconButton}>
              <Ionicons
                name={repeatMode === 'song' ? 'repeat' : 'repeat-outline'}
                size={26}
                color={repeatMode !== 'off' ? '#A78BFA' : 'rgba(255, 255, 255, 0.6)'}
              />
              {repeatMode === 'song' && <Text style={styles.repeatBadge}>1</Text>}
            </TouchableOpacity>
          </View>

          {/* Spacer */}
          <View style={{ height: 40 }} />
        </SafeAreaView>
      </LinearGradient>

      {/* Queue Modal */}
      <Modal visible={showQueue} transparent animationType="slide">
        <View style={styles.queueModalOverlay}>
          <View style={styles.queueModalContainer}>
            <LinearGradient
              colors={['#2A1548', '#1E0E35', '#120723']}
              style={styles.queueModalContent}
            >
              {/* Queue Header */}
              <View style={styles.queueHeader}>
                <Text style={styles.queueTitle}>Queue ({queue.length} songs)</Text>
                <TouchableOpacity onPress={() => setShowQueue(false)} style={styles.queueCloseBtn}>
                  <Ionicons name="close" size={24} color="#fff" />
                </TouchableOpacity>
              </View>

              {/* Queue List */}
              <ScrollView style={styles.queueList} showsVerticalScrollIndicator={false}>
                {queue.map((song, index) => {
                  const isCurrent = index === currentIndex;
                  const coverUrl = song.coverImage.startsWith('file://')
                    ? song.coverImage
                    : song.coverImage.startsWith('http')
                    ? song.coverImage
                    : `${STATIC_URL}/${song.coverImage}`;

                  return (
                    <TouchableOpacity
                      key={`queue-${song.id}-${index}`}
                      onPress={() => {
                        loadSong(song, queue, true);
                        setShowQueue(false);
                      }}
                      style={[styles.queueItem, isCurrent && styles.queueItemActive]}
                    >
                      {isCurrent && (
                        <View style={styles.nowPlayingIndicator}>
                          <View style={[styles.nowPlayingBar, styles.bar1]} />
                          <View style={[styles.nowPlayingBar, styles.bar2]} />
                          <View style={[styles.nowPlayingBar, styles.bar3]} />
                        </View>
                      )}
                      <Image source={{ uri: coverUrl }} style={styles.queueItemCover} />
                      <View style={styles.queueItemDetails}>
                        <Text 
                          style={[styles.queueItemTitle, isCurrent && styles.queueItemTitleActive]} 
                          numberOfLines={1}
                        >
                          {song.title}
                        </Text>
                        <Text style={styles.queueItemArtist} numberOfLines={1}>
                          {song.artist}
                        </Text>
                      </View>
                      {isCurrent && (
                        <Ionicons name="volume-high" size={20} color="#8B5CF6" />
                      )}
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>
            </LinearGradient>
          </View>
        </View>
      </Modal>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  modalContainer: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    zIndex: 999,
    width: SCREEN_WIDTH,
    height: SCREEN_HEIGHT,
  },
  gradientBg: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
    justifyContent: 'space-between',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    paddingTop: Platform.OS === 'android' ? 36 : 10,
    height: 60,
  },
  headerButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.05)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerTitle: {
    color: 'rgba(255,255,255,0.6)',
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 2,
  },
  metaTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 32,
    marginTop: 20,
  },
  songTitle: {
    color: '#fff',
    fontSize: 28,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  songArtist: {
    color: 'rgba(255, 255, 255, 0.6)',
    fontSize: 16,
    fontWeight: '500',
    marginTop: 4,
  },
  favoriteButton: {
    padding: 8,
  },
  diskContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginVertical: 30,
  },
  glowRing: {
    position: 'absolute',
    width: SCREEN_WIDTH * 0.76,
    height: SCREEN_WIDTH * 0.76,
    borderRadius: (SCREEN_WIDTH * 0.76) / 2,
    backgroundColor: 'rgba(139, 92, 246, 0.15)',
    borderWidth: 1,
    borderColor: 'rgba(139, 92, 246, 0.3)',
    shadowColor: '#8B5CF6',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.6,
    shadowRadius: 50,
  },
  rotatingDiskBorder: {
    width: SCREEN_WIDTH * 0.7,
    height: SCREEN_WIDTH * 0.7,
    borderRadius: (SCREEN_WIDTH * 0.7) / 2,
    padding: 2,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.15)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  rotatingDiskInner: {
    width: '98%',
    height: '98%',
    borderRadius: (SCREEN_WIDTH * 0.7) / 2,
    backgroundColor: '#000',
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  diskCover: {
    width: '100%',
    height: '100%',
    opacity: 0.85,
  },
  diskCenter: {
    position: 'absolute',
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#090212',
    borderWidth: 6,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  progressContainer: {
    paddingHorizontal: 32,
    marginBottom: 20,
  },
  seekerTrack: {
    height: 16,
    justifyContent: 'center',
    position: 'relative',
  },
  seekerBackground: {
    height: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 2,
  },
  seekerFill: {
    position: 'absolute',
    height: 4,
    backgroundColor: '#8B5CF6',
    borderRadius: 2,
  },
  seekerHandle: {
    position: 'absolute',
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: '#A78BFA',
    borderWidth: 2,
    borderColor: '#fff',
    marginTop: -5,
    transform: [{ translateX: -7 }],
  },
  timeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  timeText: {
    color: 'rgba(255, 255, 255, 0.5)',
    fontSize: 12,
    fontWeight: '600',
  },
  controlsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 40,
    marginBottom: 20,
  },
  iconButton: {
    padding: 10,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  playPauseContainer: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.18)',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#8B5CF6',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 15,
    elevation: 5,
  },
  repeatBadge: {
    position: 'absolute',
    bottom: 2,
    right: 2,
    backgroundColor: '#8B5CF6',
    color: '#fff',
    fontSize: 8,
    fontWeight: 'bold',
    width: 12,
    height: 12,
    borderRadius: 6,
    textAlign: 'center',
    lineHeight: 12,
  },
  queueModalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    justifyContent: 'flex-end',
  },
  queueModalContainer: {
    maxHeight: '80%',
  },
  queueModalContent: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    paddingBottom: 40,
  },
  queueHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
  },
  queueTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#fff',
  },
  queueCloseBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  queueList: {
    maxHeight: 500,
  },
  queueItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 12,
    marginBottom: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
  },
  queueItemActive: {
    backgroundColor: 'rgba(139, 92, 246, 0.15)',
    borderWidth: 1,
    borderColor: 'rgba(139, 92, 246, 0.3)',
  },
  nowPlayingIndicator: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 2,
    marginRight: 12,
    width: 16,
    height: 16,
  },
  nowPlayingBar: {
    width: 3,
    backgroundColor: '#8B5CF6',
    borderRadius: 2,
  },
  bar1: {
    height: 8,
  },
  bar2: {
    height: 14,
  },
  bar3: {
    height: 10,
  },
  queueItemCover: {
    width: 48,
    height: 48,
    borderRadius: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    marginRight: 12,
  },
  queueItemDetails: {
    flex: 1,
  },
  queueItemTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#fff',
    marginBottom: 2,
  },
  queueItemTitleActive: {
    color: '#A78BFA',
  },
  queueItemArtist: {
    fontSize: 13,
    color: 'rgba(255, 255, 255, 0.5)',
  },
});
