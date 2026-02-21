import prisma from '../prisma/client';
import { AppError } from '../middleware/errorHandler';
import { z } from 'zod';
import { getPaginationParams, getPaginationResult } from '../utils/pagination';

export const createMovieSchema = z.object({
  title: z.string().min(1),
  description: z.string().optional(),
  duration: z.number().int().positive(),
  releaseDate: z.string().datetime(),
  posterUrl: z.string().url().optional(),
  backdropUrl: z.string().url().optional(),
  trailerUrl: z.string().url().optional(),
  language: z.string().min(1),
  genre: z.string().min(1),
  rating: z.number().min(0).max(10).optional(),
  status: z.string().optional(),
});

export const updateMovieSchema = createMovieSchema.partial();

export const movieFilterSchema = z.object({
  city: z.string().optional(),
  language: z.string().optional(),
  genre: z.string().optional(),
  status: z.string().optional(),
  search: z.string().optional(),
});

export const createMovie = async (data: z.infer<typeof createMovieSchema>) => {
  return prisma.movie.create({
    data: {
      ...data,
      releaseDate: new Date(data.releaseDate),
    },
  });
};

export const updateMovie = async (id: string, data: z.infer<typeof updateMovieSchema>) => {
  const movie = await prisma.movie.findUnique({ where: { id } });
  
  if (!movie) {
    throw new AppError('Movie not found', 404);
  }

  return prisma.movie.update({
    where: { id },
    data: {
      ...data,
      ...(data.releaseDate && { releaseDate: new Date(data.releaseDate) }),
    },
  });
};

export const deleteMovie = async (id: string) => {
  const movie = await prisma.movie.findUnique({ where: { id } });
  
  if (!movie) {
    throw new AppError('Movie not found', 404);
  }

  await prisma.movie.delete({ where: { id } });
};

export const getMovieById = async (id: string) => {
  const movie = await prisma.movie.findUnique({
    where: { id },
    include: {
      shows: {
        where: { startTime: { gte: new Date() } },
        include: {
          theater: true,
          screen: true,
        },
        orderBy: { startTime: 'asc' },
        take: 10,
      },
    },
  });

  if (!movie) {
    throw new AppError('Movie not found', 404);
  }

  return movie;
};

export const getAllMovies = async (query: any) => {
  const { page, limit, sortBy, sortOrder } = getPaginationParams(query);
  const filters = movieFilterSchema.parse(query);

  const where: any = {};

  if (filters.status) where.status = filters.status;
  if (filters.language) where.language = filters.language;
  if (filters.genre) where.genre = filters.genre;
  if (filters.search) {
    where.OR = [
      { title: { contains: filters.search, mode: 'insensitive' } },
      { description: { contains: filters.search, mode: 'insensitive' } },
    ];
  }

  const [movies, total] = await Promise.all([
    prisma.movie.findMany({
      where,
      orderBy: { [sortBy]: sortOrder },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.movie.count({ where }),
  ]);

  return getPaginationResult(movies, total, page, limit);
};

export const getMoviesByCity = async (city: string, query: any) => {
  const { page, limit } = getPaginationParams(query);

  const shows = await prisma.show.findMany({
    where: {
      theater: { city },
      startTime: { gte: new Date() },
    },
    include: {
      movie: true,
      theater: true,
      screen: true,
    },
    orderBy: { startTime: 'asc' },
  });

  const movieMap = new Map();
  shows.forEach((show) => {
    if (!movieMap.has(show.movie.id)) {
      movieMap.set(show.movie.id, {
        ...show.movie,
        shows: [],
      });
    }
    movieMap.get(show.movie.id).shows.push({
      id: show.id,
      startTime: show.startTime,
      endTime: show.endTime,
      theater: show.theater,
      screen: show.screen,
    });
  });

  const movies = Array.from(movieMap.values());
  const total = movies.length;
  const paginatedMovies = movies.slice((page - 1) * limit, page * limit);

  return getPaginationResult(paginatedMovies, total, page, limit);
};

export const getNowShowingMovies = async (city?: string) => {
  const where: any = {
    status: 'NOW_SHOWING',
    releaseDate: { lte: new Date() },
  };

  if (city) {
    where.shows = {
      some: {
        theater: { city },
        startTime: { gte: new Date() },
      },
    };
  }

  return prisma.movie.findMany({
    where,
    include: {
      shows: {
        where: { startTime: { gte: new Date() } },
        include: { theater: true },
        take: 5,
      },
    },
    orderBy: { releaseDate: 'desc' },
    take: 20,
  });
};

export const getUpcomingMovies = async () => {
  return prisma.movie.findMany({
    where: {
      status: 'COMING_SOON',
      releaseDate: { gt: new Date() },
    },
    orderBy: { releaseDate: 'asc' },
    take: 20,
  });
};
