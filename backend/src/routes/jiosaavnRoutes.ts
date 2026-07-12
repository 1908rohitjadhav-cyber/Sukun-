import { Router, Request, Response } from 'express';
import * as jiosaavn from '../services/jiosaavn';
import fetch from 'node-fetch';

const router = Router();

/**
 * GET /api/jiosaavn/search?q=song+name
 * Search for songs
 */
router.get('/search', async (req: Request, res: Response) => {
  try {
    const { q, limit } = req.query;
    
    if (!q || typeof q !== 'string') {
      return res.status(400).json({ error: 'Query parameter "q" is required' });
    }

    const limitNum = limit ? parseInt(limit as string, 10) : 20;
    const results = await jiosaavn.searchSongs(q, limitNum);

    res.json(results);
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Failed to search songs' });
  }
});

/**
 * GET /api/jiosaavn/trending
 * Get trending/popular songs
 */
router.get('/trending', async (req: Request, res: Response) => {
  try {
    const { limit } = req.query;
    const limitNum = limit ? parseInt(limit as string, 10) : 20;
    
    const results = await jiosaavn.getTrendingSongs(limitNum);
    res.json(results);
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Failed to get trending songs' });
  }
});

/**
 * GET /api/jiosaavn/song/:id
 * Get song details by ID
 */
router.get('/song/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const song = await jiosaavn.getSongById(id);
    res.json(song);
  } catch (error: any) {
    res.status(404).json({ error: error.message || 'Song not found' });
  }
});

/**
 * GET /api/jiosaavn/album/:id
 * Get album details
 */
router.get('/album/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const album = await jiosaavn.getAlbum(id);
    res.json(album);
  } catch (error: any) {
    res.status(404).json({ error: error.message || 'Album not found' });
  }
});

/**
 * GET /api/jiosaavn/playlist/:id
 * Get playlist details
 */
router.get('/playlist/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const playlist = await jiosaavn.getPlaylist(id);
    res.json(playlist);
  } catch (error: any) {
    res.status(404).json({ error: error.message || 'Playlist not found' });
  }
});

/**
 * GET /api/jiosaavn/stream?url=<mp3_url>
 * Proxy JioSaavn audio to bypass CORS
 */
router.get('/stream', async (req: Request, res: Response) => {
  try {
    const { url } = req.query;
    
    if (!url || typeof url !== 'string') {
      return res.status(400).json({ error: 'URL parameter is required' });
    }

    console.log('[JioSaavn] Streaming:', url);

    // Fetch the audio from JioSaavn CDN with proper headers
    const audioResponse = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Accept': 'audio/mpeg,audio/*;q=0.9,*/*;q=0.8',
        'Accept-Language': 'en-US,en;q=0.9',
        'Referer': 'https://www.jiosaavn.com/',
        'Origin': 'https://www.jiosaavn.com',
      },
    });

    if (!audioResponse.ok) {
      console.error('[JioSaavn] Stream fetch failed:', audioResponse.status, audioResponse.statusText);
      return res.status(audioResponse.status).json({ 
        error: 'Failed to fetch audio from CDN',
        details: `${audioResponse.status} ${audioResponse.statusText}`,
        url: url
      });
    }

    // Set appropriate headers for audio streaming
    res.setHeader('Content-Type', 'audio/mpeg');
    res.setHeader('Accept-Ranges', 'bytes');
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Cache-Control', 'public, max-age=31536000');
    
    // Get content length if available
    const contentLength = audioResponse.headers.get('content-length');
    if (contentLength) {
      res.setHeader('Content-Length', contentLength);
    }

    console.log('[JioSaavn] Streaming audio, size:', contentLength || 'unknown');

    // Stream the audio to the client
    audioResponse.body?.pipe(res);
  } catch (error: any) {
    console.error('[JioSaavn] Stream error:', error.message);
    res.status(500).json({ error: 'Failed to stream audio', details: error.message });
  }
});

export default router;
