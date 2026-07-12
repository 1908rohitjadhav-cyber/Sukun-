import { Router } from 'express';
import { toggleFavorite, getFavorites } from '../controllers/favoriteController';
import { authenticateJWT } from '../middleware/auth';

const router = Router();

router.use(authenticateJWT);

router.post('/toggle', toggleFavorite);
router.get('/', getFavorites);

export default router;
