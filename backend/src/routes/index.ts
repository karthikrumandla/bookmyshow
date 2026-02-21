import { Router } from 'express';
import authRoutes from './authRoutes';
import movieRoutes from './movieRoutes';
import theaterRoutes from './theaterRoutes';
import bookingRoutes from './bookingRoutes';

const router = Router();

router.use('/auth', authRoutes);
router.use('/movies', movieRoutes);
router.use('/theaters', theaterRoutes);
router.use('/bookings', bookingRoutes);

router.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

export default router;
