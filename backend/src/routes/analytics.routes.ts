import { Router } from 'express';
import { getDemandPrediction, getCampusEvents, getAdminHeatmapData } from '../controllers/analytics.controller';
import { requireAuth, requireRole } from '../middlewares/auth';
import { Role } from '@prisma/client';

const router = Router();

router.get('/demand', requireAuth, getDemandPrediction);
router.get('/events', requireAuth, getCampusEvents);

// Admin only Operations Control Center
router.get('/admin/heatmap', requireAuth, requireRole([Role.ADMIN]), getAdminHeatmapData);

export default router;
