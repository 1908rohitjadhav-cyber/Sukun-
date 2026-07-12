import { Router } from 'express';
import { searchArtist, searchTrack, getAlbumDetails } from '../services/audiodb';

const router = Router();

// Search for artist information
router.get('/artist/:name', async (req, res) => {
  try {
    const artistData = await searchArtist(req.params.name);
    if (artistData) {
      res.json(artistData);
    } else {
      res.status(404).json({ error: 'Artist not found' });
    }
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Search for track information
router.get('/track/:artist/:song', async (req, res) => {
  try {
    const trackData = await searchTrack(req.params.artist, req.params.song);
    if (trackData) {
      res.json(trackData);
    } else {
      res.status(404).json({ error: 'Track not found' });
    }
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Get album details
router.get('/album/:name', async (req, res) => {
  try {
    const albumData = await getAlbumDetails(req.params.name);
    if (albumData) {
      res.json(albumData);
    } else {
      res.status(404).json({ error: 'Album not found' });
    }
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
