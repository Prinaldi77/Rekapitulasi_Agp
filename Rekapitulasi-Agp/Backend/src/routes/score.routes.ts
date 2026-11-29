import { Router } from 'express';
import { submitScores } from '../controllers/score.controller';
import { requireAuth, requireWriteAccess } from '../middlewares/auth';

const router = Router();

// POST /api/scores/submit (Protected: Requires Supabase Auth Bearer token & write role)
router.post('/submit', requireAuth, requireWriteAccess, submitScores);

export default router;
