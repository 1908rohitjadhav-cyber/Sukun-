import { Router } from 'express';
import {
  createPlaylist,
  getPlaylists,
  getPlaylistById,
  renamePlaylist,
  deletePlaylist,
  addSongToPlaylist,
  removeSongFromPlaylist,
} from '../controllers/playlistController';
import { authenticateJWT } from '../middleware/auth';

const router = Router();

// Protect all playlist routes
router.use(authenticateJWT);

router.post('/', createPlaylist);
router.get('/', getPlaylists);
router.get('/:id', getPlaylistById);
router.put('/:id', renamePlaylist);
router.delete('/:id', deletePlaylist);

// Managing songs inside the playlist
router.post('/add-song', addSongToPlaylist);
router.delete('/:playlistId/songs/:songId', removeSongFromPlaylist);

export default router;
