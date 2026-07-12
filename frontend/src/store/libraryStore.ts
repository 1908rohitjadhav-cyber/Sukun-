import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as FileSystem from 'expo-file-system/legacy';
import { API_URL, STATIC_URL } from '../constants/Config';

export interface Song {
  id: string;
  title: string;
  artist: string;
  album: string;
  genre: string;
  duration: number;
  url: string;
  coverImage: string;
  isOffline?: boolean;
  createdAt?: string;
}

export interface Playlist {
  id: string;
  name: string;
  userId: string;
  songs: Song[];
  createdAt: string;
}

interface LibraryState {
  playlists: Playlist[];
  favorites: Song[];
  history: Song[];
  downloads: Song[];
  loading: boolean;
  error: string | null;

  // Actions
  fetchPlaylists: (token: string) => Promise<void>;
  createPlaylist: (name: string, token: string) => Promise<void>;
  renamePlaylist: (id: string, name: string, token: string) => Promise<void>;
  deletePlaylist: (id: string, token: string) => Promise<void>;
  addSongToPlaylist: (playlistId: string, songId: string, token: string, youtubeMetadata?: any) => Promise<void>;
  removeSongFromPlaylist: (playlistId: string, songId: string, token: string) => Promise<void>;

  fetchFavorites: (token: string) => Promise<void>;
  toggleFavorite: (songId: string, token: string, youtubeMetadata?: any) => Promise<void>;

  fetchHistory: (token: string) => Promise<void>;
  addToHistory: (songId: string, token: string) => Promise<void>;

  // Download actions
  loadDownloads: () => Promise<void>;
  downloadSong: (song: Song, token: string) => Promise<void>;
  removeDownload: (songId: string) => Promise<void>;
  isDownloaded: (songId: string) => boolean;
}

export const useLibraryStore = create<LibraryState>((set, get) => ({
  playlists: [],
  favorites: [],
  history: [],
  downloads: [],
  loading: false,
  error: null,

  fetchPlaylists: async (token) => {
    set({ loading: true, error: null });
    try {
      const response = await fetch(`${API_URL}/playlists`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Failed to fetch playlists');
      set({ playlists: data, loading: false });
    } catch (err: any) {
      set({ error: err.message, loading: false });
    }
  },

  createPlaylist: async (name, token) => {
    try {
      const response = await fetch(`${API_URL}/playlists`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ name }),
      });
      if (response.ok) {
        get().fetchPlaylists(token);
      }
    } catch (err: any) {
      set({ error: err.message });
    }
  },

  renamePlaylist: async (id, name, token) => {
    try {
      const response = await fetch(`${API_URL}/playlists/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ name }),
      });
      if (response.ok) {
        get().fetchPlaylists(token);
      }
    } catch (err: any) {
      set({ error: err.message });
    }
  },

  deletePlaylist: async (id, token) => {
    try {
      const response = await fetch(`${API_URL}/playlists/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (response.ok) {
        get().fetchPlaylists(token);
      }
    } catch (err: any) {
      set({ error: err.message });
    }
  },

  addSongToPlaylist: async (playlistId, songId, token, youtubeMetadata?: any) => {
    try {
      console.log('[Library] Adding song to playlist:', { playlistId, songId, youtubeMetadata });
      const response = await fetch(`${API_URL}/playlists/add-song`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ playlistId, songId, youtubeMetadata }),
      });
      
      const data = await response.json();
      console.log('[Library] Add to playlist response:', { status: response.status, data });
      
      if (response.ok) {
        console.log('[Library] Song added to playlist successfully');
        await get().fetchPlaylists(token);
      } else {
        console.error('[Library] Failed to add song to playlist:', data.error);
        set({ error: data.error || 'Failed to add song to playlist' });
      }
    } catch (err: any) {
      console.error('[Library] Error adding song to playlist:', err);
      set({ error: err.message });
    }
  },

  removeSongFromPlaylist: async (playlistId, songId, token) => {
    try {
      const response = await fetch(`${API_URL}/playlists/${playlistId}/songs/${songId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (response.ok) {
        get().fetchPlaylists(token);
      }
    } catch (err: any) {
      set({ error: err.message });
    }
  },

  fetchFavorites: async (token) => {
    set({ loading: true, error: null });
    try {
      const response = await fetch(`${API_URL}/favorites`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Failed to fetch favorites');
      set({ favorites: data, loading: false });
    } catch (err: any) {
      set({ error: err.message, loading: false });
    }
  },

  toggleFavorite: async (songId, token, youtubeMetadata?: any) => {
    try {
      console.log('[Library] Toggling favorite for song:', songId);
      console.log('[Library] YouTube metadata provided:', youtubeMetadata);
      
      const response = await fetch(`${API_URL}/favorites/toggle`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ songId, youtubeMetadata }),
      });
      
      const data = await response.json();
      console.log('[Library] Toggle favorite response:', { status: response.status, data });
      
      if (response.ok) {
        console.log('[Library] Favorite toggled successfully');
        await get().fetchFavorites(token);
      } else {
        console.error('[Library] Failed to toggle favorite:', data.error);
        set({ error: data.error || 'Failed to toggle favorite' });
      }
    } catch (err: any) {
      console.error('[Library] Error toggling favorite:', err);
      set({ error: err.message });
    }
  },

  fetchHistory: async (token) => {
    try {
      const response = await fetch(`${API_URL}/history`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await response.json();
      if (response.ok) {
        set({ history: data });
      }
    } catch (err: any) {
      console.warn('Failed to fetch history:', err.message);
    }
  },

  addToHistory: async (songId, token) => {
    try {
      await fetch(`${API_URL}/history`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ songId }),
      });
      get().fetchHistory(token);
    } catch (err: any) {
      console.warn('Failed to add to history:', err.message);
    }
  },

  // DOWNLOAD / OFFLINE LOGIC
  loadDownloads: async () => {
    try {
      const stored = await AsyncStorage.getItem('downloaded_songs');
      if (stored) {
        set({ downloads: JSON.parse(stored) });
      }
    } catch (err: any) {
      console.warn('Failed to load downloaded songs list:', err.message);
    }
  },

  isDownloaded: (songId) => {
    return get().downloads.some((song) => song.id === songId);
  },

  downloadSong: async (song, token) => {
    if (get().isDownloaded(song.id)) return;

    try {
      // Create local file paths inside App sandbox documents directory
      const audioFilename = `song_${song.id}.mp3`;
      const localAudioUri = FileSystem.documentDirectory + audioFilename;

      const coverExt = song.coverImage.split('.').pop() || 'png';
      const coverFilename = `cover_${song.id}.${coverExt}`;
      const localCoverUri = FileSystem.documentDirectory + coverFilename;

      // 1. Download audio file from streaming API route
      const audioUrl = `${API_URL}/songs/stream/${song.id}`;
      const audioResult = await FileSystem.downloadAsync(audioUrl, localAudioUri, {
        headers: { Authorization: `Bearer ${token}` },
      });

      // 2. Download cover artwork image
      let finalCoverUri = song.coverImage;
      try {
        const coverUrl = `${STATIC_URL}/${song.coverImage}`;
        const coverResult = await FileSystem.downloadAsync(coverUrl, localCoverUri);
        finalCoverUri = coverResult.uri;
      } catch (coverErr) {
        console.warn('Failed to download cover art offline, reverting to default:', coverErr);
      }

      // 3. Assemble Offline Song Object
      const offlineSong: Song = {
        ...song,
        url: audioResult.uri, // Local filesystem URI
        coverImage: finalCoverUri, // Local cover filesystem URI
        isOffline: true,
      };

      const updatedDownloads = [...get().downloads, offlineSong];
      set({ downloads: updatedDownloads });
      await AsyncStorage.setItem('downloaded_songs', JSON.stringify(updatedDownloads));
    } catch (err: any) {
      console.error('Failed to download song:', err.message);
      set({ error: `Download failed: ${err.message}` });
    }
  },

  removeDownload: async (songId) => {
    try {
      const songToRemove = get().downloads.find((s) => s.id === songId);
      if (!songToRemove) return;

      // Delete files from storage
      try {
        if (songToRemove.url.startsWith('file://')) {
          await FileSystem.deleteAsync(songToRemove.url, { idempotent: true });
        }
        if (songToRemove.coverImage.startsWith('file://')) {
          await FileSystem.deleteAsync(songToRemove.coverImage, { idempotent: true });
        }
      } catch (fileErr) {
        console.warn('Error deleting files from device storage:', fileErr);
      }

      const updatedDownloads = get().downloads.filter((s) => s.id !== songId);
      set({ downloads: updatedDownloads });
      await AsyncStorage.setItem('downloaded_songs', JSON.stringify(updatedDownloads));
    } catch (err: any) {
      console.error('Failed to delete download:', err.message);
    }
  },
}));
