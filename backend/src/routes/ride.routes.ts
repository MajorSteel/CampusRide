import { Router } from 'express';
import { requestRide, getRide, acceptRide, updateRideStatus, cancelRide } from '../controllers/ride.controller';
import { requireAuth, requireRole } from '../middlewares/auth';
import { Role } from '@prisma/client';

const router = Router();

// Passenger routes
router.post('/', requireAuth, requireRole([Role.PASSENGER]), requestRide);

// Shared routes
router.get('/:id', requireAuth, getRide);
router.post('/:id/cancel', requireAuth, cancelRide);

// Driver routes
router.post('/:id/accept', requireAuth, requireRole([Role.DRIVER]), acceptRide);
router.put('/:id/status', requireAuth, requireRole([Role.DRIVER]), updateRideStatus);

export default router;
