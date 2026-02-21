import { Router } from 'express';
import * as movieController from '../controllers/movieController';
import { authenticate, authorize } from '../middleware/auth';
import { validate } from '../middleware/validate';
import * as movieService from '../services/movieService';
import { Role } from '@prisma/client';

const router = Router();

router.get('/now-showing', movieController.getNowShowing);
router.get('/upcoming', movieController.getUpcoming);
router.post('/', authenticate, authorize(Role.ADMIN), validate(movieService.createMovieSchema), movieController.createMovie);
router.put('/:id', authenticate, authorize(Role.ADMIN), validate(movieService.updateMovieSchema), movieController.updateMovie);
router.delete('/:id', authenticate, authorize(Role.ADMIN), movieController.deleteMovie);
router.get('/:id', movieController.getMovieById);
router.get('/', movieController.getAllMovies);

export default router;
