import { Router } from 'express';
import { getPopularTracks, searchSongs, getAlbumInfo, getSongDetails } from '../services/gaana';

const router = Router();

// Get popular tracks from Gaana
router.get('/popular', async (req, res) => {
  try {
    const data = await getPopularTracks();
    if (data) {
      res.json(data);
    } else {
      res.status(500).json({ error: 'Failed to fetch popular tracks' });
    }
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Search songs on Gaana
router.get('/search', async (req, res) => {
  try {
    const { q } = req.query;
    
    if (!q || typeof q !== 'string') {
      return res.status(400).json({ error: 'Query parameter "q" is required' });
    }

    const data = await searchSongs(q);
    if (data) {
      res.json(data);
    } else {
      res.status(404).json({ error: 'No results found' });
    }
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Get album information
router.get('/album/:albumId', async (req, res) => {
  try {
    const { albumId } = req.params;
    const data = await getAlbumInfo(albumId);
    
    if (data) {
      res.json(data);
    } else {
      res.status(404).json({ error: 'Album not found' });
    }
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Get song details from Gaana URL
router.get('/song', async (req, res) => {
  try {
    const { url } = req.query;
    
    if (!url || typeof url !== 'string') {
      return res.status(400).json({ error: 'Query parameter "url" is required' });
    }

    const data = await getSongDetails(url);
    if (data) {
      res.json(data);
    } else {
      res.status(404).json({ error: 'Song not found' });
    }
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
