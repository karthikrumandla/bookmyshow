import { Response } from 'express';

export interface ApiResponse<T = any> {
  success: boolean;
  message?: string;
  data?: T;
  pagination?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export const sendResponse = <T>(res: Response, statusCode: number, data: T, message?: string): void => {
  const response: ApiResponse<T> = {
    success: true,
    ...(message && { message }),
    data,
  };
  res.status(statusCode).json(response);
};

export const sendError = (res: Response, statusCode: number, message: string): void => {
  res.status(statusCode).json({
    success: false,
    message,
  });
};

export const sendPaginatedResponse = <T>(
  res: Response,
  data: T,
  page: number,
  limit: number,
  total: number,
  message?: string
): void => {
  const totalPages = Math.ceil(total / limit);
  
  res.status(200).json({
    success: true,
    ...(message && { message }),
    data,
    pagination: {
      page,
      limit,
      total,
      totalPages,
    },
  });
};
