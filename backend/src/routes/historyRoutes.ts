import { Router } from 'express';
import { addToHistory, getHistory } from '../controllers/historyController';
import { authenticateJWT } from '../middleware/auth';

const router = Router();

router.use(authenticateJWT);

router.post('/', addToHistory);
router.get('/', getHistory);

export default router;
