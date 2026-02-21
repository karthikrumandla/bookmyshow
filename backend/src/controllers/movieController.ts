import { Request, Response, NextFunction } from 'express';
import * as movieService from '../services/movieService';
import { AuthRequest } from '../middleware/auth';
import { sendResponse, sendPaginatedResponse } from '../utils/response';

export const createMovie = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const data = movieService.createMovieSchema.parse(req.body);
    const movie = await movieService.createMovie(data);
    sendResponse(res, 201, movie, 'Movie created successfully');
  } catch (error) {
    next(error);
  }
};

export const updateMovie = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const data = movieService.updateMovieSchema.parse(req.body);
    const movie = await movieService.updateMovie(id, data);
    sendResponse(res, 200, movie, 'Movie updated successfully');
  } catch (error) {
    next(error);
  }
};

export const deleteMovie = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    await movieService.deleteMovie(id);
    sendResponse(res, 200, null, 'Movie deleted successfully');
  } catch (error) {
    next(error);
  }
};

export const getMovieById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const movie = await movieService.getMovieById(id);
    sendResponse(res, 200, movie);
  } catch (error) {
    next(error);
  }
};

export const getAllMovies = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await movieService.getAllMovies(req.query);
    sendPaginatedResponse(
      res,
      result.data,
      result.pagination.page,
      result.pagination.limit,
      result.pagination.total
    );
  } catch (error) {
    next(error);
  }
};

export const getMoviesByCity = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { city } = req.params;
    const result = await movieService.getMoviesByCity(city, req.query);
    sendPaginatedResponse(
      res,
      result.data,
      result.pagination.page,
      result.pagination.limit,
      result.pagination.total
    );
  } catch (error) {
    next(error);
  }
};

export const getNowShowing = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { city } = req.query;
    const movies = await movieService.getNowShowingMovies(city as string);
    sendResponse(res, 200, movies);
  } catch (error) {
    next(error);
  }
};

export const getUpcoming = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const movies = await movieService.getUpcomingMovies();
    sendResponse(res, 200, movies);
  } catch (error) {
    next(error);
  }
};
