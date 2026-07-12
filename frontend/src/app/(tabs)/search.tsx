import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TextInput,
  ScrollView,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  SafeAreaView,
  Platform,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useAuthStore } from '../../store/authStore';
import { usePlaybackStore } from '../../store/playbackStore';
import { Song, useLibraryStore } from '../../store/libraryStore';
import { API_URL, STATIC_URL } from '../../constants/Config';
import SongOptionsModal from '../../components/SongOptionsModal';

// YouTube Song Interface
interface YouTubeSong {
  id: string;
  videoId: string;
  title: string;
  artist: string;
  duration: number;
  thumbnail: string;
}

// Color themes for browse categories
const GENRE_CATEGORIES = [
  { name: 'Pop', colors: ['#EF4444', '#B91C1C'] as const, query: 'pop music 2024' },
  { name: 'Rock', colors: ['#EC4899', '#BE185D'] as const, query: 'rock music' },
  { name: 'Hip Hop', colors: ['#3B82F6', '#1D4ED8'] as const, query: 'hip hop rap' },
  { name: 'Electronic', colors: ['#10B981', '#047857'] as const, query: 'electronic music' },
  { name: 'Indie', colors: ['#F59E0B', '#B45309'] as const, query: 'indie music' },
  { name: 'Jazz', colors: ['#8B5CF6', '#6D28D9'] as const, query: 'jazz music' },
];

export default function SearchScreen() {
  const { token } = useAuthStore();
  const { loadSong, currentSong } = usePlaybackStore();
  const { addToHistory, playlists, fetchPlaylists, addSongToPlaylist, favorites, toggleFavorite, fetchFavorites } = useLibraryStore();

  const [query, setQuery] = useState('');
  const [results, setResults] = useState<YouTubeSong[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedGenre, setSelectedGenre] = useState<string | null>(null);
  const [source, setSource] = useState<'youtube'>('youtube');
  
  // Song Options Modal
  const [selectedSong, setSelectedSong] = useState<Song | null>(null);
  const [optionsModalVisible, setOptionsModalVisible] = useState(false);

  // Load playlists and favorites on mount
  useEffect(() => {
    if (token) {
      fetchPlaylists(token);
      fetchFavorites(token);
    }
  }, [token]);

  // Search YouTube
  const searchYouTube = async (searchQuery: string) => {
    if (!searchQuery.trim()) return;
    setLoading(true);
    try {
      console.log('[Search] Searching YouTube for:', searchQuery);
      const response = await fetch(
        `${API_URL}/youtube/search?q=${encodeURIComponent(searchQuery)}&limit=20`
      );
      const data = await response.json();
      console.log('[Search] YouTube results:', data);
      if (response.ok && data.results) {
        setResults(data.results);
        setSource('youtube');
      } else {
        console.error('[Search] YouTube search failed:', data);
      }
    } catch (err) {
      console.error('[Search] Failed to search YouTube:', err);
    } finally {
      setLoading(false);
    }
  };

  // Get YouTube trending
  const getTrending = async () => {
    setLoading(true);
    try {
      console.log('[Search] Getting YouTube trending...');
      const response = await fetch(`${API_URL}/youtube/trending?limit=20`);
      const data = await response.json();
      console.log('[Search] Trending results:', data);
      if (response.ok && data.results) {
        setResults(data.results);
        setSource('youtube');
      } else {
        console.error('[Search] Trending failed:', data);
      }
    } catch (err) {
      console.error('[Search] Failed to get trending:', err);
    } finally {
      setLoading(false);
    }
  };

  // Debounced search
  useEffect(() => {
    if (query) {
      const delay = setTimeout(() => {
        searchYouTube(query);
      }, 500);
      return () => clearTimeout(delay);
    } else if (!selectedGenre) {
      setResults([]);
    }
  }, [query]);

  // Convert YouTube song to app Song format
  const convertToSong = (youtubeSong: YouTubeSong): Song => {
    return {
      id: youtubeSong.videoId,
      title: youtubeSong.title,
      artist: youtubeSong.artist,
      album: 'YouTube',
      duration: youtubeSong.duration,
      coverImage: youtubeSong.thumbnail,
      url: `https://www.youtube.com/watch?v=${youtubeSong.videoId}`,
      genre: 'Music',
      isOffline: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      videoId: youtubeSong.videoId, // Add videoId for YouTube detection
    } as Song & { videoId: string };
  };

  const handlePlaySong = async (youtubeSong: YouTubeSong) => {
    console.log('[Search] Playing YouTube song:', youtubeSong.title);
    const song = convertToSong(youtubeSong);
    const allSongs = results.map(convertToSong);
    await loadSong(song, allSongs, true);
  };

  const handleOpenOptions = (youtubeSong: YouTubeSong) => {
    const song = convertToSong(youtubeSong);
    setSelectedSong(song);
    setOptionsModalVisible(true);
  };

  const handleAddToPlaylist = async (playlistId: string) => {
    if (!selectedSong || !token) return;
    
    // Extract YouTube metadata if it's a YouTube song
    const youtubeMetadata = (selectedSong as any).videoId ? {
      videoId: (selectedSong as any).videoId,
      title: selectedSong.title,
      artist: selectedSong.artist,
      duration: selectedSong.duration,
      thumbnail: selectedSong.coverImage,
      url: selectedSong.url,
    } : undefined;
    
    console.log('[Search] Calling addSongToPlaylist with:', { playlistId, songId: selectedSong.id, youtubeMetadata });
    await addSongToPlaylist(playlistId, selectedSong.id, token, youtubeMetadata);
  };

  const handleToggleFavorite = async () => {
    if (!selectedSong || !token) return;
    // Pass YouTube metadata if it's a YouTube song
    const youtubeMetadata = (selectedSong as any).videoId ? {
      videoId: (selectedSong as any).videoId,
      title: selectedSong.title,
      artist: selectedSong.artist,
      duration: selectedSong.duration,
      thumbnail: selectedSong.coverImage,
      url: selectedSong.url,
    } : undefined;
    await toggleFavorite(selectedSong.id, token, youtubeMetadata);
  };

  const isSongFavorite = (songId: string) => {
    return favorites.some(fav => fav.id === songId);
  };

  const handleClear = () => {
    setQuery('');
    setSelectedGenre(null);
    setResults([]);
  };

  const selectGenre = (genreName: string, genreQuery: string) => {
    setSelectedGenre(genreName);
    setQuery('');
    searchYouTube(genreQuery);
  };

  // Load trending on mount
  useEffect(() => {
    getTrending();
  }, []);

  // Format seconds to M:SS
  const formatDuration = (seconds: number | string) => {
    const sec = typeof seconds === 'string' ? parseInt(seconds) : seconds;
    const mins = Math.floor(sec / 60);
    const secs = sec % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  const isBrowsing = !query && !selectedGenre;

  return (
    <LinearGradient
      colors={['#0F051D', '#120723', '#0B0415']}
      style={styles.container}
    >
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.header}>
          <Text style={styles.title}>Search</Text>

          {/* Search Bar */}
          <View style={styles.searchBarContainer}>
            <Ionicons name="search" size={20} color="rgba(255, 255, 255, 0.4)" style={styles.searchIcon} />
            <TextInput
              style={styles.searchInput}
              placeholder="Songs, Artists, Albums..."
              placeholderTextColor="rgba(255, 255, 255, 0.4)"
              value={query}
              onChangeText={(text) => {
                setQuery(text);
                setSelectedGenre(null); // Clear selected genre on text input
              }}
              autoCapitalize="none"
            />
            {(query || selectedGenre) && (
              <TouchableOpacity onPress={handleClear} style={styles.clearBtn}>
                <Ionicons name="close-circle" size={20} color="rgba(255,255,255,0.5)" />
              </TouchableOpacity>
            )}
          </View>
        </View>

        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          {selectedGenre && (
            <View style={styles.activeGenreBadgeContainer}>
              <View style={styles.genreBadge}>
                <Text style={styles.genreBadgeText}>Genre: {selectedGenre}</Text>
                <TouchableOpacity onPress={() => setSelectedGenre(null)} style={styles.removeGenreBtn}>
                  <Ionicons name="close" size={14} color="#fff" />
                </TouchableOpacity>
              </View>
            </View>
          )}

          {loading ? (
            <ActivityIndicator size="large" color="#8B5CF6" style={styles.loader} />
          ) : isBrowsing ? (
            // Browse Categories Grid
            <View style={styles.browseSection}>
              <Text style={styles.sectionTitle}>Browse Music</Text>
              <View style={styles.genreGrid}>
                {GENRE_CATEGORIES.map((genre) => (
                  <TouchableOpacity
                    key={`cat-${genre.name}`}
                    onPress={() => selectGenre(genre.name, genre.query)}
                    style={styles.gridBtn}
                  >
                    <LinearGradient
                      colors={genre.colors}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 1 }}
                      style={styles.gridGradient}
                    >
                      <Text style={styles.genreName}>{genre.name}</Text>
                      {/* Decorative music icon floating in bottom corner */}
                      <Ionicons
                        name="musical-notes"
                        size={44}
                        color="rgba(255, 255, 255, 0.15)"
                        style={styles.decorIcon}
                      />
                    </LinearGradient>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          ) : (
            // Search Results List
            <View style={styles.resultsSection}>
              <Text style={styles.sectionTitle}>
                {source === 'youtube' ? '🎵 YouTube Results' : 'Search Results'}
              </Text>
              {results.length === 0 ? (
                <View style={styles.emptyContainer}>
                  <Ionicons name="search-outline" size={48} color="rgba(255,255,255,0.2)" />
                  <Text style={styles.emptyText}>No matches found</Text>
                </View>
              ) : (
                <View style={styles.songsList}>
                  {results.map((song) => {
                    const isCurrent = currentSong?.id === song.videoId;
                    const imageUrl = song.thumbnail || 'https://via.placeholder.com/150';
                    const artist = song.artist || 'Unknown Artist';
                    
                    return (
                      <View key={`search-song-${song.videoId}`} style={styles.songRowContainer}>
                        <TouchableOpacity
                          onPress={() => handlePlaySong(song)}
                          style={[styles.songRow, isCurrent && styles.activeSongRow]}
                        >
                          <Image source={{ uri: imageUrl }} style={styles.songCover} />
                          <View style={styles.songDetails}>
                            <Text
                              style={[styles.songTitleText, isCurrent && styles.activeText]}
                              numberOfLines={1}
                            >
                              {song.title}
                            </Text>
                            <Text style={styles.songArtistText} numberOfLines={1}>
                              {artist}
                            </Text>
                          </View>
                          <Text style={styles.songDuration}>{formatDuration(song.duration)}</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                          onPress={() => handleOpenOptions(song)}
                          style={styles.optionsButton}
                        >
                          <Ionicons name="ellipsis-vertical" size={20} color="rgba(255,255,255,0.5)" />
                        </TouchableOpacity>
                      </View>
                    );
                  })}
                </View>
              )}
            </View>
          )}

          {/* Spacer to avoid bottom tab overlaps */}
          <View style={{ height: 180 }} />
        </ScrollView>

        {/* Song Options Modal */}
        <SongOptionsModal
          visible={optionsModalVisible}
          onClose={() => setOptionsModalVisible(false)}
          song={selectedSong}
          playlists={playlists}
          onAddToPlaylist={handleAddToPlaylist}
          onAddToFavorites={handleToggleFavorite}
          isFavorite={selectedSong ? isSongFavorite(selectedSong.id) : false}
        />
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
  header: {
    paddingHorizontal: 24,
    paddingTop: Platform.OS === 'android' ? 44 : 20,
    paddingBottom: 8,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: '#fff',
    marginBottom: 16,
  },
  searchBarContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    borderRadius: 14,
    height: 50,
    paddingHorizontal: 14,
  },
  searchIcon: {
    marginRight: 10,
  },
  searchInput: {
    flex: 1,
    color: '#fff',
    fontSize: 15,
    height: '100%',
  },
  clearBtn: {
    padding: 4,
  },
  scrollContent: {
    paddingHorizontal: 24,
  },
  activeGenreBadgeContainer: {
    flexDirection: 'row',
    marginTop: 10,
    marginBottom: 4,
  },
  genreBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#8B5CF6',
    borderRadius: 30,
    paddingVertical: 6,
    paddingHorizontal: 12,
  },
  genreBadgeText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '700',
  },
  removeGenreBtn: {
    marginLeft: 6,
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: 'rgba(0,0,0,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  loader: {
    marginTop: 60,
  },
  browseSection: {
    marginTop: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#fff',
    marginBottom: 16,
    letterSpacing: 0.5,
  },
  genreGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 12,
  },
  gridBtn: {
    width: '48%',
    height: 110,
    borderRadius: 16,
    overflow: 'hidden',
  },
  gridGradient: {
    flex: 1,
    padding: 16,
    justifyContent: 'space-between',
    position: 'relative',
  },
  genreName: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '700',
  },
  decorIcon: {
    position: 'absolute',
    bottom: -10,
    right: -10,
  },
  resultsSection: {
    marginTop: 20,
  },
  songsList: {
    gap: 12,
  },
  songRowContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.02)',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.04)',
    paddingRight: 8,
  },
  songRow: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
  },
  activeSongRow: {
    backgroundColor: 'rgba(139, 92, 246, 0.08)',
    borderColor: 'rgba(139, 92, 246, 0.25)',
  },
  songCover: {
    width: 48,
    height: 48,
    borderRadius: 10,
    backgroundColor: 'rgba(255,255,255,0.05)',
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
  optionsButton: {
    padding: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 40,
    backgroundColor: 'rgba(255,255,255,0.02)',
    borderRadius: 20,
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
