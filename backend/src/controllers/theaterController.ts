import { Request, Response, NextFunction } from 'express';
import * as theaterService from '../services/theaterService';
import * as bookingService from '../services/bookingService';
import { AuthRequest } from '../middleware/auth';
import { sendResponse, sendPaginatedResponse } from '../utils/response';

export const createTheater = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const data = theaterService.createTheaterSchema.parse(req.body);
    const theater = await theaterService.createTheater(data, req.user?.id);
    sendResponse(res, 201, theater, 'Theater created successfully');
  } catch (error) {
    next(error);
  }
};

export const updateTheater = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const data = theaterService.updateTheaterSchema.parse(req.body);
    const theater = await theaterService.updateTheater(id, data);
    sendResponse(res, 200, theater, 'Theater updated successfully');
  } catch (error) {
    next(error);
  }
};

export const deleteTheater = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    await theaterService.deleteTheater(id);
    sendResponse(res, 200, null, 'Theater deleted successfully');
  } catch (error) {
    next(error);
  }
};

export const getTheaterById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const theater = await theaterService.getTheaterById(id);
    sendResponse(res, 200, theater);
  } catch (error) {
    next(error);
  }
};

export const getAllTheaters = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await theaterService.getAllTheaters(req.query);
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

export const getTheatersByCity = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { city } = req.params;
    const theaters = await theaterService.getTheatersByCity(city);
    sendResponse(res, 200, theaters);
  } catch (error) {
    next(error);
  }
};

export const getTheatersByOwner = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const theaters = await theaterService.getTheatersByOwner(req.user!.id);
    sendResponse(res, 200, theaters);
  } catch (error) {
    next(error);
  }
};

export const getTheatersWithShows = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { movieId, city } = req.params;
    const theaters = await theaterService.getTheatersWithShows(movieId, city);
    sendResponse(res, 200, theaters);
  } catch (error) {
    next(error);
  }
};

export const createScreen = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { theaterId } = req.params;
    const screen = await theaterService.createScreen(theaterId, req.body);
    sendResponse(res, 201, screen, 'Screen created successfully');
  } catch (error) {
    next(error);
  }
};

export const getScreenById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const screen = await theaterService.getScreenById(id);
    sendResponse(res, 200, screen);
  } catch (error) {
    next(error);
  }
};

export const createShow = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const data = bookingService.createShowSchema.parse(req.body);
    const show = await bookingService.createShow(data);
    sendResponse(res, 201, show, 'Show created successfully');
  } catch (error) {
    next(error);
  }
};

export const getShowById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const show = await bookingService.getShowById(id);
    sendResponse(res, 200, show);
  } catch (error) {
    next(error);
  }
};

export const getShowsByMovieAndCity = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { movieId, city } = req.params;
    const shows = await bookingService.getShowsByMovieAndCity(movieId, city);
    sendResponse(res, 200, shows);
  } catch (error) {
    next(error);
  }
};

export const lockSeats = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { showId } = req.params;
    const { seatIds } = req.body;
    const seats = await bookingService.lockSeats(showId, seatIds, req.user!.id);
    sendResponse(res, 200, seats, 'Seats locked successfully');
  } catch (error) {
    next(error);
  }
};

export const unlockSeats = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { showId } = req.params;
    const { seatIds } = req.body;
    await bookingService.unlockSeats(showId, seatIds);
    sendResponse(res, 200, null, 'Seats unlocked');
  } catch (error) {
    next(error);
  }
};

export const getSeatStatus = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { showId } = req.params;
    const seats = await bookingService.getSeatStatus(showId);
    sendResponse(res, 200, seats);
  } catch (error) {
    next(error);
  }
};

export const createBooking = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const data = bookingService.createBookingSchema.parse(req.body);
    const booking = await bookingService.createBooking(data, req.user!.id);
    sendResponse(res, 201, booking, 'Booking created successfully');
  } catch (error) {
    next(error);
  }
};

export const confirmBooking = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const booking = await bookingService.confirmBooking(id, req.user!.id);
    sendResponse(res, 200, booking, 'Booking confirmed successfully');
  } catch (error) {
    next(error);
  }
};

export const cancelBooking = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const result = await bookingService.cancelBooking(id, req.user!.id);
    sendResponse(res, 200, result);
  } catch (error) {
    next(error);
  }
};

export const getUserBookings = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const bookings = await bookingService.getUserBookings(req.user!.id);
    sendResponse(res, 200, bookings);
  } catch (error) {
    next(error);
  }
};

export const getBookingById = async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const booking = await bookingService.getBookingById(id, req.user!.id);
    sendResponse(res, 200, booking);
  } catch (error) {
    next(error);
  }
};
