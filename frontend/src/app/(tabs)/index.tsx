import React, { useEffect, useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  RefreshControl,
  SafeAreaView,
  Platform,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useAuthStore } from '../../store/authStore';
import { usePlaybackStore } from '../../store/playbackStore';
import { useLibraryStore, Song } from '../../store/libraryStore';
import { API_URL, STATIC_URL } from '../../constants/Config';

export default function HomeScreen() {
  const { user, token } = useAuthStore();
  const { loadSong, currentSong, isPlaying } = usePlaybackStore();
  const {
    favorites,
    history,
    fetchFavorites,
    fetchHistory,
    addToHistory,
  } = useLibraryStore();

  const [allSongs, setAllSongs] = useState<Song[]>([]);
  const [trendingSongs, setTrendingSongs] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const loadData = async () => {
    if (!token) return;
    setLoading(true);
    try {
      // 1. Fetch trending YouTube songs
      const trendingRes = await fetch(`${API_URL}/youtube/trending?limit=20`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const trendingData = await trendingRes.json();
      if (trendingRes.ok && trendingData.results) {
        setTrendingSongs(trendingData.results);
      }

      // 2. Fetch local songs (if any)
      const songsRes = await fetch(`${API_URL}/songs`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const songsData = await songsRes.json();
      if (songsRes.ok) {
        setAllSongs(songsData);
      }

      // 3. Fetch Favorites & History
      await Promise.all([
        fetchFavorites(token),
        fetchHistory(token),
      ]);
    } catch (err) {
      console.warn('Error loading home data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    if (!token) return;
    setRefreshing(true);
    try {
      const trendingRes = await fetch(`${API_URL}/youtube/trending?limit=20`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const trendingData = await trendingRes.json();
      if (trendingRes.ok && trendingData.results) {
        setTrendingSongs(trendingData.results);
      }

      const songsRes = await fetch(`${API_URL}/songs`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const songsData = await songsRes.json();
      if (songsRes.ok) setAllSongs(songsData);
      
      await Promise.all([fetchFavorites(token), fetchHistory(token)]);
    } catch (err) {
      console.warn(err);
    } finally {
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [token]);

  const handlePlaySong = async (song: Song, queue: Song[]) => {
    if (!token) return;
    await loadSong(song, queue, true);
    await addToHistory(song.id, token);
  };

  const getGreeting = () => {
    const hours = new Date().getHours();
    if (hours < 12) return 'Good Morning';
    if (hours < 18) return 'Good Afternoon';
    return 'Good Evening';
  };

  // Format song duration (seconds -> M:SS)
  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  return (
    <LinearGradient
      colors={['#0F051D', '#15082A', '#0B0415']}
      style={styles.container}
    >
      <SafeAreaView style={styles.safeArea}>
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
              tintColor="#8B5CF6"
              colors={['#8B5CF6']}
            />
          }
        >
          {/* Header */}
          <View style={styles.header}>
            <View>
              <Text style={styles.greeting}>{getGreeting()}</Text>
              <Text style={styles.username}>{user?.name || 'Listener'}</Text>
            </View>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>
                {user?.name ? user.name.charAt(0).toUpperCase() : 'U'}
              </Text>
            </View>
          </View>

          {loading && trendingSongs.length === 0 ? (
            <ActivityIndicator size="large" color="#8B5CF6" style={styles.loader} />
          ) : (
            <>
              {/* Hero Banner - Trending Songs */}
              {trendingSongs.length > 0 && (
                <View style={styles.heroBannerContainer}>
                  <Text style={styles.heroTitle}>🔥 Trending Now</Text>
                  <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.heroBannerScroll}
                    pagingEnabled
                  >
                    {trendingSongs.slice(0, 5).map((song, index) => (
                      <TouchableOpacity
                        key={`hero-${song.id}`}
                        onPress={() => handlePlaySong(
                          { ...song, url: '', coverImage: song.thumbnail } as Song,
                          trendingSongs.map(s => ({ ...s, url: '', coverImage: s.thumbnail } as Song))
                        )}
                        style={styles.heroBanner}
                      >
                        <Image 
                          source={{ uri: song.thumbnail }} 
                          style={styles.heroBannerImage}
                        />
                        <LinearGradient
                          colors={['transparent', 'rgba(0,0,0,0.9)']}
                          style={styles.heroBannerGradient}
                        >
                          <View style={styles.heroBannerContent}>
                            <Text style={styles.heroBannerTitle} numberOfLines={2}>
                              {song.title}
                            </Text>
                            <Text style={styles.heroBannerArtist} numberOfLines={1}>
                              {song.artist || 'Unknown Artist'}
                            </Text>
                            <View style={styles.heroBannerPlayButton}>
                              <Ionicons name="play" size={20} color="#fff" />
                              <Text style={styles.heroBannerPlayText}>Play Now</Text>
                            </View>
                          </View>
                        </LinearGradient>
                      </TouchableOpacity>
                    ))}
                  </ScrollView>
                </View>
              )}

              {/* Favorites Horizontal Roll */}
              {favorites.length > 0 && (
                <View style={styles.sectionContainer}>
                  <Text style={styles.sectionTitle}>Your Favorites ❤️</Text>
                  <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.horizontalScroll}
                  >
                    {favorites.map((song) => {
                      const coverUrl = `${STATIC_URL}/${song.coverImage}`;
                      return (
                        <TouchableOpacity
                          key={`fav-${song.id}`}
                          onPress={() => handlePlaySong(song, favorites)}
                          style={styles.favCard}
                        >
                          <Image source={{ uri: coverUrl }} style={styles.favCover} />
                          <Text style={styles.favTitle} numberOfLines={1}>
                            {song.title}
                          </Text>
                          <Text style={styles.favArtist} numberOfLines={1}>
                            {song.artist}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </ScrollView>
                </View>
              )}

              {/* Recently Played */}
              {history.length > 0 && (
                <View style={styles.sectionContainer}>
                  <Text style={styles.sectionTitle}>Recently Played</Text>
                  <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.horizontalScroll}
                  >
                    {history.map((song) => {
                      const coverUrl = `${STATIC_URL}/${song.coverImage}`;
                      return (
                        <TouchableOpacity
                          key={`hist-${song.id}`}
                          onPress={() => handlePlaySong(song, history)}
                          style={styles.recentCard}
                        >
                          <Image source={{ uri: coverUrl }} style={styles.recentCover} />
                          <Text style={styles.recentTitle} numberOfLines={1}>
                            {song.title}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </ScrollView>
                </View>
              )}

              {/* Trending YouTube Songs */}
              {trendingSongs.length > 0 && (
                <View style={styles.sectionContainer}>
                  <Text style={styles.sectionTitle}>🎵 Discover Music</Text>
                  <View style={styles.songsList}>
                    {trendingSongs.slice(5, 15).map((song, index) => {
                      const isCurrent = currentSong?.id === song.id || (currentSong as any)?.videoId === song.videoId;
                      return (
                        <TouchableOpacity
                          key={`trending-${song.id}`}
                          onPress={() => handlePlaySong(
                            { ...song, url: '', coverImage: song.thumbnail } as Song,
                            trendingSongs.map(s => ({ ...s, url: '', coverImage: s.thumbnail } as Song))
                          )}
                          style={[styles.songRow, isCurrent && styles.activeSongRow]}
                        >
                          <Text style={styles.songNumber}>
                            {index + 6 < 10 ? `0${index + 6}` : index + 6}
                          </Text>
                          <Image source={{ uri: song.thumbnail }} style={styles.songCover} />
                          <View style={styles.songDetails}>
                            <Text
                              style={[styles.songTitleText, isCurrent && styles.activeText]}
                              numberOfLines={1}
                            >
                              {song.title}
                            </Text>
                            <Text style={styles.songArtistText} numberOfLines={1}>
                              {song.artist || 'Unknown Artist'}
                            </Text>
                          </View>
                          <Text style={styles.songDuration}>{formatDuration(song.duration)}</Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                </View>
              )}

              {/* All Songs / Featured (if any local songs exist) */}
              {allSongs.length > 0 && (
                <View style={styles.sectionContainer}>
                  <Text style={styles.sectionTitle}>Local Library</Text>
                  <View style={styles.songsList}>
                    {allSongs.map((song, index) => {
                      const isCurrent = currentSong?.id === song.id;
                      const coverUrl = `${STATIC_URL}/${song.coverImage}`;
                      return (
                        <TouchableOpacity
                          key={`song-${song.id}`}
                          onPress={() => handlePlaySong(song, allSongs)}
                          style={[styles.songRow, isCurrent && styles.activeSongRow]}
                        >
                          <Text style={styles.songNumber}>
                            {index + 1 < 10 ? `0${index + 1}` : index + 1}
                          </Text>
                          <Image source={{ uri: coverUrl }} style={styles.songCover} />
                          <View style={styles.songDetails}>
                            <Text
                              style={[styles.songTitleText, isCurrent && styles.activeText]}
                              numberOfLines={1}
                            >
                              {song.title}
                            </Text>
                            <Text style={styles.songArtistText} numberOfLines={1}>
                              {song.artist}
                            </Text>
                          </View>
                          <Text style={styles.songDuration}>{formatDuration(song.duration)}</Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                </View>
              )}
            </>
          )}

          {/* Spacer to avoid being covered by mini-player and tab bar */}
          <View style={{ height: 180 }} />
        </ScrollView>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  scrollContent: {
    paddingTop: Platform.OS === 'android' ? 44 : 20,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    marginBottom: 24,
  },
  greeting: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.5)',
    fontWeight: '500',
  },
  username: {
    fontSize: 24,
    fontWeight: '800',
    color: '#fff',
    marginTop: 4,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#8B5CF6',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  avatarText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '700',
  },
  loader: {
    marginTop: 60,
  },
  heroBannerContainer: {
    marginBottom: 32,
  },
  heroTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: '#fff',
    paddingHorizontal: 24,
    marginBottom: 16,
    letterSpacing: 0.5,
  },
  heroBannerScroll: {
    paddingHorizontal: 24,
    gap: 16,
  },
  heroBanner: {
    width: 320,
    height: 180,
    borderRadius: 24,
    overflow: 'hidden',
    backgroundColor: 'rgba(255,255,255,0.05)',
  },
  heroBannerImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  heroBannerGradient: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: '70%',
    justifyContent: 'flex-end',
  },
  heroBannerContent: {
    padding: 20,
  },
  heroBannerTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#fff',
    marginBottom: 4,
  },
  heroBannerArtist: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.7)',
    marginBottom: 12,
  },
  heroBannerPlayButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#8B5CF6',
    alignSelf: 'flex-start',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
    gap: 6,
  },
  heroBannerPlayText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '700',
  },
  sectionContainer: {
    marginBottom: 32,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#fff',
    paddingHorizontal: 24,
    marginBottom: 16,
    letterSpacing: 0.5,
  },
  horizontalScroll: {
    paddingHorizontal: 24,
    gap: 16,
  },
  favCard: {
    width: 140,
    backgroundColor: 'rgba(255,255,255,0.03)',
    borderRadius: 20,
    padding: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.06)',
  },
  favCover: {
    width: 116,
    height: 116,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.05)',
  },
  favTitle: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '700',
    marginTop: 10,
  },
  favArtist: {
    color: 'rgba(255, 255, 255, 0.5)',
    fontSize: 12,
    marginTop: 2,
  },
  recentCard: {
    alignItems: 'center',
    width: 90,
  },
  recentCover: {
    width: 80,
    height: 80,
    borderRadius: 40, // circular recently played icons matching Spotify profile look
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderWidth: 1.5,
    borderColor: 'rgba(139, 92, 246, 0.2)',
  },
  recentTitle: {
    color: '#fff',
    fontSize: 11,
    fontWeight: '600',
    marginTop: 8,
    textAlign: 'center',
    width: '100%',
  },
  songsList: {
    paddingHorizontal: 24,
    gap: 12,
  },
  songRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.02)',
    borderRadius: 16,
    padding: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.04)',
  },
  activeSongRow: {
    backgroundColor: 'rgba(139, 92, 246, 0.08)',
    borderColor: 'rgba(139, 92, 246, 0.25)',
  },
  songNumber: {
    color: 'rgba(255,255,255,0.3)',
    fontSize: 13,
    fontWeight: '700',
    width: 24,
  },
  songCover: {
    width: 48,
    height: 48,
    borderRadius: 10,
    backgroundColor: 'rgba(255,255,255,0.05)',
    marginLeft: 8,
  },
  songDetails: {
    flex: 1,
    marginLeft: 12,
  },
  songTitleText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '700',
  },
  songArtistText: {
    color: 'rgba(255,255,255,0.5)',
    fontSize: 13,
    marginTop: 2,
  },
  songDuration: {
    color: 'rgba(255,255,255,0.4)',
    fontSize: 12,
    fontWeight: '600',
  },
  activeText: {
    color: '#A78BFA',
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 40,
    backgroundColor: 'rgba(255,255,255,0.02)',
    borderRadius: 20,
    marginHorizontal: 24,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.05)',
  },
  emptyText: {
    color: 'rgba(255,255,255,0.4)',
    fontSize: 14,
    fontWeight: '600',
    marginTop: 12,
  },
});
