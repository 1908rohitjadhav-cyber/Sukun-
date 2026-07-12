import { Router, Request, Response } from 'express';
import * as youtube from '../services/youtube';

const router = Router();

/**
 * GET /api/youtube/search?q=song+name&limit=20
 * Search for songs on YouTube
 */
router.get('/search', async (req: Request, res: Response) => {
  try {
    const { q, limit } = req.query;
    
    if (!q || typeof q !== 'string') {
      return res.status(400).json({ error: 'Query parameter "q" is required' });
    }

    const limitNum = limit ? parseInt(limit as string, 10) : 20;
    const results = await youtube.searchSongs(q, limitNum);

    res.json(results);
  } catch (error: any) {
    console.error('[YouTube API] Search error:', error.message);
    res.status(500).json({ error: error.message || 'Failed to search songs' });
  }
});

/**
 * GET /api/youtube/trending?limit=20
 * Get trending music videos
 */
router.get('/trending', async (req: Request, res: Response) => {
  try {
    const { limit } = req.query;
    const limitNum = limit ? parseInt(limit as string, 10) : 20;
    
    const results = await youtube.getTrendingSongs(limitNum);
    res.json(results);
  } catch (error: any) {
    console.error('[YouTube API] Trending error:', error.message);
    res.status(500).json({ error: error.message || 'Failed to get trending songs' });
  }
});

/**
 * GET /api/youtube/audio/:videoId
 * Get direct audio URL for a video (client plays directly from YouTube)
 */
router.get('/audio/:videoId', async (req: Request, res: Response) => {
  try {
    const { videoId } = req.params;
    const audioData = await youtube.getAudioUrl(videoId);
    
    res.json({ 
      videoId, 
      audioUrl: audioData.url,
      duration: audioData.duration,
      title: audioData.title,
      format: audioData.format
    });
  } catch (error: any) {
    console.error('[YouTube API] Get audio error:', error.message);
    res.status(500).json({ error: error.message || 'Failed to get audio URL' });
  }
});

export default router;
