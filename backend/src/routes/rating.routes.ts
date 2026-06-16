import { Router } from 'express';
import { rateRide } from '../controllers/rating.controller';
import { requireAuth } from '../middlewares/auth';

const router = Router();

router.post('/ride/:id', requireAuth, rateRide);

export default router;
