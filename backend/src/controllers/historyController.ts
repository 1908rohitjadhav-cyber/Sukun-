import { Response } from 'express';
import { prisma } from '../services/db';
import { AuthenticatedRequest } from '../middleware/auth';

export const addToHistory = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { songId } = req.body;
    const userId = req.user?.userId;

    if (!songId) {
      return res.status(400).json({ error: 'songId is required' });
    }

    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    // Verify song exists
    const song = await prisma.song.findUnique({ where: { id: songId } });
    if (!song) {
      return res.status(404).json({ error: 'Song not found' });
    }

    // Create history entry
    const historyEntry = await prisma.history.create({
      data: {
        userId,
        songId,
      },
      include: {
        song: true,
      },
    });

    res.status(201).json(historyEntry.song);
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Error adding to history' });
  }
};

export const getHistory = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user?.userId;

    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    // Fetch top 50 recently played history items
    const history = await prisma.history.findMany({
      where: { userId },
      include: {
        song: true,
      },
      orderBy: { playedAt: 'desc' },
      take: 50,
    });

    // Deduplicate history entries to return unique songs in order of play
    const uniqueSongsMap = new Map();
    const uniqueSongs: any[] = [];
    
    for (const entry of history) {
      if (!uniqueSongsMap.has(entry.songId)) {
        uniqueSongsMap.set(entry.songId, true);
        uniqueSongs.push(entry.song);
      }
    }

    res.json(uniqueSongs.slice(0, 20)); // Limit to the 20 most recent unique songs
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Error fetching history' });
  }
};
