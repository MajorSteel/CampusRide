import { Router } from 'express';
import { updateStatus, updateLocation, updateBattery, getNearbyDrivers } from '../controllers/driver.controller';
import { requireAuth, requireRole } from '../middlewares/auth';
import { Role } from '@prisma/client';

const router = Router();

router.put('/me/status', requireAuth, requireRole([Role.DRIVER]), updateStatus);
router.put('/me/location', requireAuth, requireRole([Role.DRIVER]), updateLocation);
router.put('/me/battery', requireAuth, requireRole([Role.DRIVER]), updateBattery);
router.get('/nearby', requireAuth, getNearbyDrivers);

export default router;
