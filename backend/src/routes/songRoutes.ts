import { Router } from 'express';
import { getSongs, getSongById, streamSong, uploadSong } from '../controllers/songController';
import { upload } from '../middleware/upload';
import { authenticateJWT } from '../middleware/auth';

const router = Router();

// Routes for fetching and streaming songs (accessible to all authenticated users)
router.get('/', authenticateJWT, getSongs);
router.get('/stream/:id', streamSong); // streaming can be public so audio element has direct access
router.get('/:id', authenticateJWT, getSongById);

// Route for uploading songs (requires authentication)
router.post(
  '/upload',
  authenticateJWT,
  upload.fields([
    { name: 'audio', maxCount: 1 },
    { name: 'coverImage', maxCount: 1 }
  ]),
  uploadSong
);

export default router;
