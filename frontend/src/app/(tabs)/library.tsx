import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Image,
  TextInput,
  Modal,
  ActivityIndicator,
  SafeAreaView,
  Platform,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useAuthStore } from '../../store/authStore';
import { usePlaybackStore } from '../../store/playbackStore';
import { useLibraryStore, Song, Playlist } from '../../store/libraryStore';
import { STATIC_URL } from '../../constants/Config';

type LibraryTab = 'playlists' | 'favorites' | 'downloads';

export default function LibraryScreen() {
  const { token } = useAuthStore();
  const { loadSong, currentSong } = usePlaybackStore();
  const {
    playlists,
    favorites,
    downloads,
    loading,
    fetchPlaylists,
    createPlaylist,
    deletePlaylist,
    removeSongFromPlaylist,
    fetchFavorites,
    loadDownloads,
    removeDownload,
    addToHistory,
  } = useLibraryStore();

  const [activeTab, setActiveTab] = useState<LibraryTab>('playlists');
  const [selectedPlaylist, setSelectedPlaylist] = useState<Playlist | null>(null);
  
  // Playlist Modal States
  const [createModalVisible, setCreateModalVisible] = useState(false);
  const [newPlaylistName, setNewPlaylistName] = useState('');
  const [playlistActionLoading, setPlaylistActionLoading] = useState(false);

  useEffect(() => {
    if (token) {
      fetchPlaylists(token);
      fetchFavorites(token);
    }
    loadDownloads();
  }, [token]);

  // Sync selected playlist details if playlists update in the store
  useEffect(() => {
    if (selectedPlaylist) {
      const updated = playlists.find((p) => p.id === selectedPlaylist.id);
      if (updated) {
        setSelectedPlaylist(updated);
      } else {
        setSelectedPlaylist(null);
      }
    }
  }, [playlists]);

  const handlePlaySong = async (song: Song, queue: Song[]) => {
    await loadSong(song, queue, true);
    if (token && !song.isOffline) {
      await addToHistory(song.id, token);
    }
  };

  const handleCreatePlaylist = async () => {
    if (!newPlaylistName.trim() || !token) return;
    setPlaylistActionLoading(true);
    await createPlaylist(newPlaylistName.trim(), token);
    setNewPlaylistName('');
    setCreateModalVisible(false);
    setPlaylistActionLoading(false);
  };

  const handleDeletePlaylist = async (id: string) => {
    if (!token) return;
    await deletePlaylist(id, token);
    setSelectedPlaylist(null);
  };

  const handleRemoveSongFromPlaylist = async (songId: string) => {
    if (!selectedPlaylist || !token) return;
    await removeSongFromPlaylist(selectedPlaylist.id, songId, token);
  };

  // Format song duration (seconds -> M:SS)
  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  return (
    <LinearGradient
      colors={['#0F051D', '#120723', '#0B0415']}
      style={styles.container}
    >
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.header}>
          <Text style={styles.title}>Your Library</Text>

          {/* Segmented Tab Headers */}
          <View style={styles.tabHeaderRow}>
            {(['playlists', 'favorites', 'downloads'] as LibraryTab[]).map((tab) => (
              <TouchableOpacity
                key={tab}
                onPress={() => {
                  setActiveTab(tab);
                  setSelectedPlaylist(null);
                }}
                style={[styles.tabButton, activeTab === tab && styles.activeTabButton]}
              >
                <Text style={[styles.tabButtonText, activeTab === tab && styles.activeTabButtonText]}>
                  {tab.charAt(0).toUpperCase() + tab.slice(1)}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          {loading && activeTab !== 'downloads' ? (
            <ActivityIndicator size="large" color="#8B5CF6" style={styles.loader} />
          ) : selectedPlaylist ? (
            // PLAYLIST CONTENT DETAILS VIEW
            <View style={styles.playlistDetailContainer}>
              {/* Back Button */}
              <TouchableOpacity onPress={() => setSelectedPlaylist(null)} style={styles.backBtn}>
                <Ionicons name="arrow-back" size={24} color="#fff" />
                <Text style={styles.backBtnText}>Back to Playlists</Text>
              </TouchableOpacity>

              <View style={styles.playlistDetailHeader}>
                <View style={styles.playlistHeaderMeta}>
                  <Text style={styles.playlistDetailTitle}>{selectedPlaylist.name}</Text>
                  <Text style={styles.playlistDetailCount}>
                    {selectedPlaylist.songs.length} {selectedPlaylist.songs.length === 1 ? 'song' : 'songs'}
                  </Text>
                </View>

                {/* Delete Playlist Button */}
                <TouchableOpacity
                  onPress={() => handleDeletePlaylist(selectedPlaylist.id)}
                  style={styles.deletePlaylistBtn}
                >
                  <Ionicons name="trash-outline" size={20} color="#EF4444" />
                </TouchableOpacity>
              </View>

              {/* Playlist Tracks List */}
              {selectedPlaylist.songs.length === 0 ? (
                <View style={styles.emptyContainer}>
                  <Ionicons name="musical-notes-outline" size={48} color="rgba(255,255,255,0.2)" />
                  <Text style={styles.emptyText}>Playlist is empty</Text>
                  <Text style={styles.emptySubtext}>Search for tracks and add them here</Text>
                </View>
              ) : (
                <View style={styles.songsList}>
                  {selectedPlaylist.songs.map((song) => {
                    const isCurrent = currentSong?.id === song.id;
                    const coverUrl = `${STATIC_URL}/${song.coverImage}`;
                    return (
                      <View key={`pl-song-${song.id}`} style={styles.songRowContainer}>
                        <TouchableOpacity
                          onPress={() => handlePlaySong(song, selectedPlaylist.songs)}
                          style={[styles.songRow, isCurrent && styles.activeSongRow]}
                        >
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
                        </TouchableOpacity>

                        {/* Remove song from playlist */}
                        <TouchableOpacity
                          onPress={() => handleRemoveSongFromPlaylist(song.id)}
                          style={styles.removeSongBtn}
                        >
                          <Ionicons name="close-outline" size={22} color="rgba(255,255,255,0.4)" />
                        </TouchableOpacity>
                      </View>
                    );
                  })}
                </View>
              )}
            </View>
          ) : (
            // TAB VIEWS
            <View>
              {/* PLAYLISTS TAB */}
              {activeTab === 'playlists' && (
                <View>
                  <TouchableOpacity
                    onPress={() => setCreateModalVisible(true)}
                    style={styles.createPlaylistRow}
                  >
                    <View style={styles.createIconBg}>
                      <Ionicons name="add" size={28} color="#fff" />
                    </View>
                    <Text style={styles.createPlaylistText}>Create New Playlist</Text>
                  </TouchableOpacity>

                  {playlists.length === 0 ? (
                    <View style={styles.emptyContainer}>
                      <Ionicons name="folder-open-outline" size={48} color="rgba(255,255,255,0.2)" />
                      <Text style={styles.emptyText}>No playlists created yet</Text>
                    </View>
                  ) : (
                    <View style={styles.playlistGrid}>
                      {playlists.map((playlist) => (
                        <TouchableOpacity
                          key={playlist.id}
                          onPress={() => setSelectedPlaylist(playlist)}
                          style={styles.playlistCard}
                        >
                          {/* Folder Art Placeholder */}
                          <View style={styles.playlistFolderArt}>
                            {playlist.songs.slice(0, 4).length > 0 ? (
                              <View style={styles.folderArtGrid}>
                                {playlist.songs.slice(0, 4).map((song, i) => (
                                  <Image
                                    key={`grid-art-${song.id}-${i}`}
                                    source={{ uri: `${STATIC_URL}/${song.coverImage}` }}
                                    style={styles.folderArtGridImg}
                                  />
                                ))}
                              </View>
                            ) : (
                              <Ionicons name="musical-note" size={32} color="rgba(255,255,255,0.3)" />
                            )}
                          </View>

                          <Text style={styles.playlistCardTitle} numberOfLines={1}>
                            {playlist.name}
                          </Text>
                          <Text style={styles.playlistCardCount}>
                            {playlist.songs.length} {playlist.songs.length === 1 ? 'song' : 'songs'}
                          </Text>
                        </TouchableOpacity>
                      ))}
                    </View>
                  )}
                </View>
              )}

              {/* FAVORITES TAB */}
              {activeTab === 'favorites' && (
                <View>
                  {favorites.length === 0 ? (
                    <View style={styles.emptyContainer}>
                      <Ionicons name="heart-outline" size={48} color="rgba(255,255,255,0.2)" />
                      <Text style={styles.emptyText}>No favorite tracks yet</Text>
                      <Text style={styles.emptySubtext}>Tap the heart icon on any song to add it here</Text>
                    </View>
                  ) : (
                    <View style={styles.songsList}>
                      {favorites.map((song) => {
                        const isCurrent = currentSong?.id === song.id;
                        const coverUrl = `${STATIC_URL}/${song.coverImage}`;
                        return (
                          <TouchableOpacity
                            key={`fav-tab-song-${song.id}`}
                            onPress={() => handlePlaySong(song, favorites)}
                            style={[styles.songRow, isCurrent && styles.activeSongRow]}
                          >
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
                  )}
                </View>
              )}

              {/* DOWNLOADS TAB */}
              {activeTab === 'downloads' && (
                <View>
                  {downloads.length === 0 ? (
                    <View style={styles.emptyContainer}>
                      <Ionicons name="cloud-download-outline" size={48} color="rgba(255,255,255,0.2)" />
                      <Text style={styles.emptyText}>No offline downloads</Text>
                      <Text style={styles.emptySubtext}>Tap the download arrow on the player screen to save songs offline</Text>
                    </View>
                  ) : (
                    <View style={styles.songsList}>
                      {downloads.map((song) => {
                        const isCurrent = currentSong?.id === song.id;
                        // For downloaded tracks, coverImage is a local file:// scheme
                        const coverUrl = song.coverImage;
                        return (
                          <View key={`dl-tab-song-${song.id}`} style={styles.songRowContainer}>
                            <TouchableOpacity
                              onPress={() => handlePlaySong(song, downloads)}
                              style={[styles.songRow, isCurrent && styles.activeSongRow, { flex: 1 }]}
                            >
                              <Image source={{ uri: coverUrl }} style={styles.songCover} />
                              <View style={styles.songDetails}>
                                <Text
                                  style={[styles.songTitleText, isCurrent && styles.activeText]}
                                  numberOfLines={1}
                                >
                                  {song.title}
                                </Text>
                                <Text style={styles.songArtistText} numberOfLines={1}>
                                  {song.artist} • <Text style={styles.offlineLabel}>Offline</Text>
                                </Text>
                              </View>
                            </TouchableOpacity>

                            {/* Remove Download Button */}
                            <TouchableOpacity
                              onPress={() => removeDownload(song.id)}
                              style={styles.deleteDownloadBtn}
                            >
                              <Ionicons name="trash-outline" size={20} color="rgba(255,255,255,0.4)" />
                            </TouchableOpacity>
                          </View>
                        );
                      })}
                    </View>
                  )}
                </View>
              )}
            </View>
          )}

          {/* Bottom space */}
          <View style={{ height: 180 }} />
        </ScrollView>

        {/* CREATE PLAYLIST MODAL */}
        <Modal visible={createModalVisible} transparent animationType="fade">
          <View style={styles.modalOverlay}>
            <View style={styles.modalCard}>
              <Text style={styles.modalTitle}>New Playlist</Text>
              <TextInput
                style={styles.modalInput}
                placeholder="Enter playlist name"
                placeholderTextColor="rgba(255,255,255,0.4)"
                value={newPlaylistName}
                onChangeText={setNewPlaylistName}
                autoFocus
              />
              <View style={styles.modalButtonsRow}>
                <TouchableOpacity
                  onPress={() => {
                    setNewPlaylistName('');
                    setCreateModalVisible(false);
                  }}
                  style={[styles.modalBtn, styles.modalCancelBtn]}
                >
                  <Text style={styles.modalCancelText}>Cancel</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={handleCreatePlaylist}
                  disabled={playlistActionLoading || !newPlaylistName.trim()}
                  style={[styles.modalBtn, styles.modalConfirmBtn]}
                >
                  {playlistActionLoading ? (
                    <ActivityIndicator size="small" color="#fff" />
                  ) : (
                    <Text style={styles.modalConfirmText}>Create</Text>
                  )}
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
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
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: '#fff',
    marginBottom: 16,
  },
  tabHeaderRow: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
    borderRadius: 14,
    padding: 4,
    marginBottom: 10,
  },
  tabButton: {
    flex: 1,
    paddingVertical: 10,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 10,
  },
  activeTabButton: {
    backgroundColor: '#8B5CF6',
  },
  tabButtonText: {
    color: 'rgba(255,255,255,0.5)',
    fontSize: 14,
    fontWeight: '700',
  },
  activeTabButtonText: {
    color: '#fff',
  },
  scrollContent: {
    paddingHorizontal: 24,
    paddingTop: 10,
  },
  loader: {
    marginTop: 60,
  },
  createPlaylistRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
    backgroundColor: 'rgba(255,255,255,0.02)',
    padding: 12,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.05)',
  },
  createIconBg: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: '#8B5CF6',
    justifyContent: 'center',
    alignItems: 'center',
  },
  createPlaylistText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
    marginLeft: 16,
  },
  playlistGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 16,
  },
  playlistCard: {
    width: '47%',
    marginBottom: 8,
  },
  playlistFolderArt: {
    width: '100%',
    aspectRatio: 1,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.04)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  folderArtGrid: {
    width: '100%',
    height: '100%',
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  folderArtGridImg: {
    width: '50%',
    height: '50%',
  },
  playlistCardTitle: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '700',
    marginTop: 10,
  },
  playlistCardCount: {
    color: 'rgba(255,255,255,0.5)',
    fontSize: 12,
    marginTop: 2,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
    backgroundColor: 'rgba(255,255,255,0.01)',
    borderRadius: 24,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.04)',
    marginTop: 10,
  },
  emptyText: {
    color: 'rgba(255,255,255,0.4)',
    fontSize: 15,
    fontWeight: '700',
    marginTop: 12,
  },
  emptySubtext: {
    color: 'rgba(255,255,255,0.25)',
    fontSize: 12,
    marginTop: 6,
    textAlign: 'center',
    paddingHorizontal: 24,
  },
  songsList: {
    gap: 12,
    marginTop: 10,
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
    borderRadius: 16,
  },
  activeSongRow: {
    backgroundColor: 'rgba(139, 92, 246, 0.08)',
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
  removeSongBtn: {
    padding: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  deleteDownloadBtn: {
    padding: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  offlineLabel: {
    color: '#10B981',
    fontWeight: '700',
  },
  playlistDetailContainer: {
    marginTop: 10,
  },
  backBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
    alignSelf: 'flex-start',
  },
  backBtnText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '700',
    marginLeft: 8,
  },
  playlistDetailHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    marginBottom: 24,
    borderBottomWidth: 1,
    borderColor: 'rgba(255,255,255,0.05)',
    paddingBottom: 16,
  },
  playlistHeaderMeta: {
    flex: 1,
  },
  playlistDetailTitle: {
    color: '#fff',
    fontSize: 26,
    fontWeight: '900',
  },
  playlistDetailCount: {
    color: 'rgba(255,255,255,0.5)',
    fontSize: 14,
    fontWeight: '500',
    marginTop: 6,
  },
  deletePlaylistBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(239, 68, 68, 0.08)',
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.15)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  modalCard: {
    width: '100%',
    backgroundColor: '#1E0E35',
    borderRadius: 24,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.4,
    shadowRadius: 20,
    elevation: 8,
  },
  modalTitle: {
    color: '#fff',
    fontSize: 20,
    fontWeight: '800',
    marginBottom: 20,
  },
  modalInput: {
    height: 52,
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    borderRadius: 14,
    paddingHorizontal: 16,
    color: '#fff',
    fontSize: 15,
    marginBottom: 24,
  },
  modalButtonsRow: {
    flexDirection: 'row',
    gap: 12,
  },
  modalBtn: {
    flex: 1,
    height: 48,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalCancelBtn: {
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  modalCancelText: {
    color: 'rgba(255,255,255,0.7)',
    fontWeight: '700',
  },
  modalConfirmBtn: {
    backgroundColor: '#8B5CF6',
  },
  modalConfirmText: {
    color: '#fff',
    fontWeight: '700',
  },
});
