import { Response } from 'express';
import { prisma } from '../services/db';
import { AuthenticatedRequest } from '../middleware/auth';

export const toggleFavorite = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { songId, youtubeMetadata } = req.body;
    const userId = req.user?.userId;

    if (!songId) {
      return res.status(400).json({ error: 'songId is required' });
    }

    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    // Verify song exists or create it if YouTube metadata provided
    let song = await prisma.song.findUnique({ where: { id: songId } });
    
    if (!song && youtubeMetadata) {
      console.log('[Favorite] Creating YouTube song from metadata:', youtubeMetadata);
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
      console.log('[Favorite] Created YouTube song:', song.id);
    }
    
    if (!song) {
      return res.status(404).json({ error: 'Song not found' });
    }

    // Check if already favorited
    const existingFavorite = await prisma.favorite.findUnique({
      where: {
        userId_songId: { userId, songId: song.id },
      },
    });

    if (existingFavorite) {
      // Remove from favorites
      await prisma.favorite.delete({
        where: {
          userId_songId: { userId, songId: song.id },
        },
      });
      return res.json({ favorited: false, message: 'Song removed from favorites' });
    } else {
      // Add to favorites
      await prisma.favorite.create({
        data: {
          userId,
          songId: song.id,
        },
      });
      return res.json({ favorited: true, message: 'Song added to favorites' });
    }
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Error toggling favorite' });
  }
};

export const getFavorites = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user?.userId;

    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const favorites = await prisma.favorite.findMany({
      where: { userId },
      include: {
        song: true,
      },
      orderBy: {
        // Order by latest favorited
        song: {
          createdAt: 'desc',
        },
      },
    });

    // Flatten and return the song objects
    const songs = favorites.map((fav) => fav.song);
    res.json(songs);
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Error fetching favorites' });
  }
};
