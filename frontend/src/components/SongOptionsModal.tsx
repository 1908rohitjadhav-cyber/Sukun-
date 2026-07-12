import React, { useState } from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Song, Playlist } from '../store/libraryStore';
import { LinearGradient } from 'expo-linear-gradient';

interface SongOptionsModalProps {
  visible: boolean;
  onClose: () => void;
  song: Song | null;
  playlists: Playlist[];
  onAddToPlaylist: (playlistId: string) => Promise<void>;
  onAddToFavorites?: () => Promise<void>;
  onDownload?: () => Promise<void>;
  isFavorite?: boolean;
  isDownloaded?: boolean;
}

const SongOptionsModal: React.FC<SongOptionsModalProps> = ({
  visible,
  onClose,
  song,
  playlists,
  onAddToPlaylist,
  onAddToFavorites,
  onDownload,
  isFavorite = false,
  isDownloaded = false,
}) => {
  const [loading, setLoading] = useState(false);
  const [showPlaylistPicker, setShowPlaylistPicker] = useState(false);

  if (!song) return null;

  const handleAddToPlaylist = async (playlistId: string) => {
    console.log('[SongOptionsModal] Adding to playlist:', { playlistId, songId: song?.id });
    setLoading(true);
    try {
      await onAddToPlaylist(playlistId);
      console.log('[SongOptionsModal] Successfully added to playlist');
      setShowPlaylistPicker(false);
      onClose();
    } catch (error) {
      console.error('[SongOptionsModal] Error adding to playlist:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddToFavorites = async () => {
    if (!onAddToFavorites) return;
    setLoading(true);
    try {
      await onAddToFavorites();
      onClose();
    } catch (error) {
      console.error('Error adding to favorites:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = async () => {
    if (!onDownload) return;
    setLoading(true);
    try {
      await onDownload();
      onClose();
    } catch (error) {
      console.error('Error downloading:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <TouchableOpacity
        activeOpacity={1}
        onPress={onClose}
        style={styles.overlay}
      >
        <TouchableOpacity activeOpacity={1} style={styles.modalContainer}>
          <LinearGradient
            colors={['#1E0E35', '#2A1548', '#1E0E35']}
            style={styles.modalContent}
          >
            {/* Header */}
            <View style={styles.header}>
              <View style={styles.headerInfo}>
                <Text style={styles.songTitle} numberOfLines={1}>
                  {song.title}
                </Text>
                <Text style={styles.songArtist} numberOfLines={1}>
                  {song.artist}
                </Text>
              </View>
              <TouchableOpacity onPress={onClose} style={styles.closeButton}>
                <Ionicons name="close" size={24} color="#fff" />
              </TouchableOpacity>
            </View>

            {/* Options List */}
            {!showPlaylistPicker ? (
              <ScrollView style={styles.optionsList}>
                {/* Add to Playlist */}
                <TouchableOpacity
                  onPress={() => setShowPlaylistPicker(true)}
                  style={styles.optionItem}
                  disabled={loading}
                >
                  <View style={styles.optionIconBg}>
                    <Ionicons name="list" size={20} color="#8B5CF6" />
                  </View>
                  <Text style={styles.optionText}>Add to Playlist</Text>
                  <Ionicons name="chevron-forward" size={20} color="rgba(255,255,255,0.3)" />
                </TouchableOpacity>

                {/* Add to Favorites */}
                {onAddToFavorites && (
                  <TouchableOpacity
                    onPress={handleAddToFavorites}
                    style={styles.optionItem}
                    disabled={loading || isFavorite}
                  >
                    <View style={[styles.optionIconBg, isFavorite && styles.optionIconBgActive]}>
                      <Ionicons 
                        name={isFavorite ? "heart" : "heart-outline"} 
                        size={20} 
                        color={isFavorite ? "#EF4444" : "#EF4444"} 
                      />
                    </View>
                    <Text style={[styles.optionText, isFavorite && styles.optionTextMuted]}>
                      {isFavorite ? 'Already in Favorites' : 'Add to Favorites'}
                    </Text>
                    {loading && <ActivityIndicator size="small" color="#8B5CF6" />}
                  </TouchableOpacity>
                )}

                {/* Download */}
                {onDownload && (
                  <TouchableOpacity
                    onPress={handleDownload}
                    style={styles.optionItem}
                    disabled={loading || isDownloaded}
                  >
                    <View style={[styles.optionIconBg, isDownloaded && styles.optionIconBgActive]}>
                      <Ionicons 
                        name={isDownloaded ? "checkmark-circle" : "download-outline"} 
                        size={20} 
                        color={isDownloaded ? "#10B981" : "#10B981"} 
                      />
                    </View>
                    <Text style={[styles.optionText, isDownloaded && styles.optionTextMuted]}>
                      {isDownloaded ? 'Downloaded' : 'Download'}
                    </Text>
                    {loading && <ActivityIndicator size="small" color="#8B5CF6" />}
                  </TouchableOpacity>
                )}
              </ScrollView>
            ) : (
              // Playlist Picker
              <View style={styles.playlistPicker}>
                <TouchableOpacity
                  onPress={() => setShowPlaylistPicker(false)}
                  style={styles.backButton}
                >
                  <Ionicons name="arrow-back" size={20} color="#fff" />
                  <Text style={styles.backButtonText}>Back</Text>
                </TouchableOpacity>

                <Text style={styles.pickerTitle}>Select Playlist</Text>

                {playlists.length === 0 ? (
                  <View style={styles.emptyPlaylists}>
                    <Ionicons name="folder-open-outline" size={40} color="rgba(255,255,255,0.2)" />
                    <Text style={styles.emptyText}>No playlists yet</Text>
                    <Text style={styles.emptySubtext}>Create one in the Library tab</Text>
                  </View>
                ) : (
                  <ScrollView style={styles.playlistList}>
                    {playlists.map((playlist) => {
                      const alreadyInPlaylist = playlist.songs.some(s => s.id === song.id);
                      return (
                        <TouchableOpacity
                          key={playlist.id}
                          onPress={() => !alreadyInPlaylist && handleAddToPlaylist(playlist.id)}
                          style={[
                            styles.playlistItem,
                            alreadyInPlaylist && styles.playlistItemDisabled,
                          ]}
                          disabled={loading || alreadyInPlaylist}
                        >
                          <View style={styles.playlistIconBg}>
                            <Ionicons 
                              name={alreadyInPlaylist ? "checkmark" : "musical-note"} 
                              size={18} 
                              color={alreadyInPlaylist ? "#10B981" : "#8B5CF6"} 
                            />
                          </View>
                          <View style={styles.playlistInfo}>
                            <Text style={[
                              styles.playlistName,
                              alreadyInPlaylist && styles.playlistNameMuted,
                            ]}>
                              {playlist.name}
                            </Text>
                            <Text style={styles.playlistCount}>
                              {playlist.songs.length} {playlist.songs.length === 1 ? 'song' : 'songs'}
                            </Text>
                          </View>
                          {loading && <ActivityIndicator size="small" color="#8B5CF6" />}
                        </TouchableOpacity>
                      );
                    })}
                  </ScrollView>
                )}
              </View>
            )}
          </LinearGradient>
        </TouchableOpacity>
      </TouchableOpacity>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'flex-end',
  },
  modalContainer: {
    maxHeight: '70%',
  },
  modalContent: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 24,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
  },
  headerInfo: {
    flex: 1,
    marginRight: 12,
  },
  songTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#fff',
    marginBottom: 4,
  },
  songArtist: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.6)',
  },
  closeButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  optionsList: {
    maxHeight: 300,
  },
  optionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 12,
    borderRadius: 12,
    marginBottom: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
  },
  optionIconBg: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(139, 92, 246, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  optionIconBgActive: {
    backgroundColor: 'rgba(16, 185, 129, 0.1)',
  },
  optionText: {
    flex: 1,
    fontSize: 15,
    fontWeight: '600',
    color: '#fff',
  },
  optionTextMuted: {
    color: 'rgba(255, 255, 255, 0.4)',
  },
  playlistPicker: {
    maxHeight: 400,
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  backButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 8,
  },
  pickerTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#fff',
    marginBottom: 16,
  },
  emptyPlaylists: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyText: {
    color: 'rgba(255, 255, 255, 0.4)',
    fontSize: 15,
    fontWeight: '600',
    marginTop: 12,
  },
  emptySubtext: {
    color: 'rgba(255, 255, 255, 0.25)',
    fontSize: 12,
    marginTop: 4,
  },
  playlistList: {
    maxHeight: 300,
  },
  playlistItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 12,
    borderRadius: 12,
    marginBottom: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.05)',
  },
  playlistItemDisabled: {
    opacity: 0.5,
  },
  playlistIconBg: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(139, 92, 246, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  playlistInfo: {
    flex: 1,
  },
  playlistName: {
    fontSize: 15,
    fontWeight: '700',
    color: '#fff',
    marginBottom: 2,
  },
  playlistNameMuted: {
    color: 'rgba(255, 255, 255, 0.4)',
  },
  playlistCount: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.4)',
  },
});

export default SongOptionsModal;
