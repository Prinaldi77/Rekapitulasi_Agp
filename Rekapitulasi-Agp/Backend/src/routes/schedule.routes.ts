import { Router } from 'express';
import { getSchedules, createSchedule, updateScheduleStatus, deleteSchedule } from '../controllers/schedule.controller';
import { requireAuth, requireWriteAccess } from '../middlewares/auth';

const router = Router();

// GET /api/schedules (Public read)
router.get('/', getSchedules);

// POST /api/schedules (Protected: Requires write role, blocks REVIEWER)
router.post('/', requireAuth, requireWriteAccess, createSchedule);

// PATCH /api/schedules/status (Protected: Requires write role, blocks REVIEWER)
router.patch('/status', requireAuth, requireWriteAccess, updateScheduleStatus);

// DELETE /api/schedules/:id (Protected: Requires write role, blocks REVIEWER)
router.delete('/:id', requireAuth, requireWriteAccess, deleteSchedule);

export default router;
