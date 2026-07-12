import { Response } from 'express';
import { prisma } from '../services/db';
import { AuthenticatedRequest } from '../middleware/auth';

export const createPlaylist = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { name } = req.body;
    const userId = req.user?.userId;

    if (!name) {
      return res.status(400).json({ error: 'Playlist name is required' });
    }

    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const playlist = await prisma.playlist.create({
      data: {
        name,
        userId,
      },
    });

    res.status(201).json(playlist);
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Error creating playlist' });
  }
};

export const getPlaylists = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user?.userId;

    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const playlists = await prisma.playlist.findMany({
      where: { userId },
      include: {
        songs: {
          include: {
            song: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    // Format output to flatten playlist songs
    const formattedPlaylists = playlists.map((p) => ({
      id: p.id,
      name: p.name,
      userId: p.userId,
      createdAt: p.createdAt,
      songs: p.songs.map((ps) => ps.song),
    }));

    res.json(formattedPlaylists);
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Error fetching playlists' });
  }
};

export const getPlaylistById = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;
    const userId = req.user?.userId;

    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const playlist = await prisma.playlist.findFirst({
      where: { id, userId },
      include: {
        songs: {
          include: {
            song: true,
          },
        },
      },
    });

    if (!playlist) {
      return res.status(404).json({ error: 'Playlist not found' });
    }

    const formattedPlaylist = {
      id: playlist.id,
      name: playlist.name,
      userId: playlist.userId,
      createdAt: playlist.createdAt,
      songs: playlist.songs.map((ps) => ps.song),
    };

    res.json(formattedPlaylist);
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Error fetching playlist' });
  }
};

export const renamePlaylist = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { name } = req.body;
    const userId = req.user?.userId;

    if (!name) {
      return res.status(400).json({ error: 'Playlist name is required' });
    }

    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const playlist = await prisma.playlist.findFirst({
      where: { id, userId },
    });

    if (!playlist) {
      return res.status(404).json({ error: 'Playlist not found' });
    }

    const updatedPlaylist = await prisma.playlist.update({
      where: { id },
      data: { name },
    });

    res.json(updatedPlaylist);
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Error renaming playlist' });
  }
};

export const deletePlaylist = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;
    const userId = req.user?.userId;

    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const playlist = await prisma.playlist.findFirst({
      where: { id, userId },
    });

    if (!playlist) {
      return res.status(404).json({ error: 'Playlist not found or access denied' });
    }

    await prisma.playlist.delete({
      where: { id },
    });

    res.json({ message: 'Playlist deleted successfully' });
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Error deleting playlist' });
  }
};

export const addSongToPlaylist = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { playlistId, songId, youtubeMetadata } = req.body;
    const userId = req.user?.userId;

    if (!playlistId || !songId) {
      return res.status(400).json({ error: 'playlistId and songId are required' });
    }

    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    // Verify playlist belongs to user
    const playlist = await prisma.playlist.findFirst({
      where: { id: playlistId, userId },
    });

    if (!playlist) {
      return res.status(404).json({ error: 'Playlist not found' });
    }

    // Try to find song in database
    let song = await prisma.song.findUnique({
      where: { id: songId },
    });

    // If song not found and we have YouTube metadata, create it
    if (!song && youtubeMetadata) {
      console.log('[Playlist] Creating YouTube song from metadata:', youtubeMetadata);
      song = await prisma.song.create({
        data: {
          id: youtubeMetadata.videoId || songId,
          title: youtubeMetadata.title || 'Untitled',
          artist: youtubeMetadata.artist || 'Unknown Artist',
          album: 'YouTube',
          genre: 'Music',
          duration: youtubeMetadata.duration || 180,
          url: youtubeMetadata.url || `https://www.youtube.com/watch?v=${youtubeMetadata.videoId}`,
          coverImage: youtubeMetadata.thumbnail || 'default.png',
        },
      });
      console.log('[Playlist] Created YouTube song:', song.id);
    }
    
    // Ensure song has videoId for YouTube detection in frontend
    if (song && !song.url?.includes('youtube.com') && youtubeMetadata?.videoId) {
      console.log('[Playlist] Updating song URL for YouTube:', youtubeMetadata.videoId);
      song = await prisma.song.update({
        where: { id: song.id },
        data: { url: youtubeMetadata.url || `https://www.youtube.com/watch?v=${youtubeMetadata.videoId}` }
      });
    }

    if (!song) {
      return res.status(404).json({ error: 'Song not found' });
    }

    // Check if song already in playlist
    const existingLink = await prisma.playlistSong.findUnique({
      where: {
        playlistId_songId: { playlistId, songId: song.id },
      },
    });

    if (existingLink) {
      return res.status(400).json({ error: 'Song is already in this playlist' });
    }

    const playlistSong = await prisma.playlistSong.create({
      data: {
        playlistId,
        songId: song.id,
      },
      include: {
        song: true,
      },
    });

    res.status(201).json(playlistSong.song);
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Error adding song to playlist' });
  }
};

export const removeSongFromPlaylist = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { playlistId, songId } = req.params;
    const userId = req.user?.userId;

    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    // Verify playlist belongs to user
    const playlist = await prisma.playlist.findFirst({
      where: { id: playlistId, userId },
    });

    if (!playlist) {
      return res.status(404).json({ error: 'Playlist not found' });
    }

    // Check if link exists
    const existingLink = await prisma.playlistSong.findUnique({
      where: {
        playlistId_songId: { playlistId, songId },
      },
    });

    if (!existingLink) {
      return res.status(404).json({ error: 'Song is not in this playlist' });
    }

    await prisma.playlistSong.delete({
      where: {
        playlistId_songId: { playlistId, songId },
      },
    });

    res.json({ message: 'Song removed from playlist successfully' });
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Error removing song from playlist' });
  }
};
