import { Request, Response, NextFunction } from 'express';
import * as authService from '../services/authService';
import { AuthRequest } from '../middleware/auth';
import { sendResponse, sendError } from '../utils/response';

export const register = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = authService.registerSchema.parse(req.body);
    const result = await authService.register(data);
    sendResponse(res, 201, result, 'Registration successful');
  } catch (error) {
    next(error);
  }
};

export const login = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = authService.loginSchema.parse(req.body);
    const result = await authService.login(data);
    sendResponse(res, 200, result, 'Login successful');
  } catch (error) {
    next(error);
  }
};

export const getProfile = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const user = await authService.getProfile(req.user!.id);
    sendResponse(res, 200, user);
  } catch (error) {
    next(error);
  }
};

export const updateProfile = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const user = await authService.updateProfile(req.user!.id, req.body);
    sendResponse(res, 200, user, 'Profile updated successfully');
  } catch (error) {
    next(error);
  }
};
