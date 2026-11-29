import { Router } from 'express';
import { getBaracks, createBarack, deleteBarack } from '../controllers/barack.controller';
import { requireAuth, requireWriteAccess } from '../middlewares/auth';

const router = Router();

// GET /api/baracks (Public/Internal read)
router.get('/', getBaracks);

// POST /api/baracks (Protected: Requires write role, blocks REVIEWER)
router.post('/', requireAuth, requireWriteAccess, createBarack);

// DELETE /api/baracks/:id (Protected: Requires write role, blocks REVIEWER)
router.delete('/:id', requireAuth, requireWriteAccess, deleteBarack);

export default router;
