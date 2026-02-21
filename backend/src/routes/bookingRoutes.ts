import { Router } from 'express';
import * as bookingController from '../controllers/theaterController';
import { authenticate } from '../middleware/auth';
import { validate } from '../middleware/validate';
import * as bookingService from '../services/bookingService';

const router = Router();

router.post('/lock', authenticate, (req, res, next) => {
  req.body = { showId: req.body.showId, seatIds: req.body.seatIds };
  next();
}, (req, res, next) => validate(bookingService.createBookingSchema)(req, res, next), bookingController.lockSeats);

router.post('/unlock', authenticate, bookingController.unlockSeats);

router.get('/seats/:showId', bookingController.getSeatStatus);

router.post('/', authenticate, validate(bookingService.createBookingSchema), bookingController.createBooking);
router.get('/my-bookings', authenticate, bookingController.getUserBookings);
router.get('/:id', authenticate, bookingController.getBookingById);
router.post('/:id/confirm', authenticate, bookingController.confirmBooking);
router.post('/:id/cancel', authenticate, bookingController.cancelBooking);

export default router;
