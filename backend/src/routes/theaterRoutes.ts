import { Router } from 'express';
import * as theaterController from '../controllers/theaterController';
import { authenticate, authorize } from '../middleware/auth';
import { validate } from '../middleware/validate';
import * as theaterService from '../services/theaterService';
import * as bookingService from '../services/bookingService';
import { Role } from '@prisma/client';

const router = Router();

router.post('/', authenticate, authorize(Role.ADMIN, Role.THEATER_OWNER), validate(theaterService.createTheaterSchema), theaterController.createTheater);
router.put('/:id', authenticate, authorize(Role.ADMIN, Role.THEATER_OWNER), validate(theaterService.updateTheaterSchema), theaterController.updateTheater);
router.delete('/:id', authenticate, authorize(Role.ADMIN), theaterController.deleteTheater);
router.get('/:id', theaterController.getTheaterById);
router.get('/', theaterController.getAllTheaters);
router.get('/city/:city', theaterController.getTheatersByCity);
router.get('/owner/my-theaters', authenticate, authorize(Role.THEATER_OWNER), theaterController.getTheatersByOwner);

router.get('/movie/:movieId/city/:city', theaterController.getTheatersWithShows);

router.post('/:theaterId/screens', authenticate, authorize(Role.ADMIN, Role.THEATER_OWNER), theaterController.createScreen);
router.get('/screens/:id', theaterController.getScreenById);

router.post('/shows', authenticate, authorize(Role.ADMIN, Role.THEATER_OWNER), validate(bookingService.createShowSchema), theaterController.createShow);
router.get('/shows/:id', theaterController.getShowById);
router.get('/movie/:movieId/shows/:city', theaterController.getShowsByMovieAndCity);

export default router;
