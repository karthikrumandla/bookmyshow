import { Router } from 'express';
import * as authController from '../controllers/authController';
import { authenticate } from '../middleware/auth';
import { validate } from '../middleware/validate';
import * as authService from '../services/authService';

const router = Router();

router.post('/register', validate(authService.registerSchema), authController.register);
router.post('/login', validate(authService.loginSchema), authController.login);
router.get('/profile', authenticate, authController.getProfile);
router.put('/profile', authenticate, authController.updateProfile);

export default router;
