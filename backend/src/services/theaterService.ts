import prisma from '../prisma/client';
import { AppError } from '../middleware/errorHandler';
import { z } from 'zod';
import { getPaginationParams, getPaginationResult } from '../utils/pagination';

export const createTheaterSchema = z.object({
  name: z.string().min(1),
  address: z.string().min(1),
  city: z.string().min(1),
  state: z.string().min(1),
  pincode: z.string().min(1),
  latitude: z.number().optional(),
  longitude: z.number().optional(),
  amenities: z.string().optional(),
});

export const updateTheaterSchema = createTheaterSchema.partial();

export const createTheater = async (data: z.infer<typeof createTheaterSchema>, ownerId?: string) => {
  return prisma.theater.create({
    data: {
      ...data,
      ownerId,
    },
  });
};

export const updateTheater = async (id: string, data: z.infer<typeof updateTheaterSchema>) => {
  const theater = await prisma.theater.findUnique({ where: { id } });
  
  if (!theater) {
    throw new AppError('Theater not found', 404);
  }

  return prisma.theater.update({
    where: { id },
    data,
  });
};

export const deleteTheater = async (id: string) => {
  const theater = await prisma.theater.findUnique({ where: { id } });
  
  if (!theater) {
    throw new AppError('Theater not found', 404);
  }

  await prisma.theater.delete({ where: { id } });
};

export const getTheaterById = async (id: string) => {
  const theater = await prisma.theater.findUnique({
    where: { id },
    include: {
      screens: {
        include: { seats: true },
      },
    },
  });

  if (!theater) {
    throw new AppError('Theater not found', 404);
  }

  return theater;
};

export const getAllTheaters = async (query: any) => {
  const { page, limit, sortBy, sortOrder } = getPaginationParams(query);
  const { city, search } = query;

  const where: any = {};

  if (city) where.city = city;
  if (search) {
    where.OR = [
      { name: { contains: search, mode: 'insensitive' } },
      { address: { contains: search, mode: 'insensitive' } },
    ];
  }

  const [theaters, total] = await Promise.all([
    prisma.theater.findMany({
      where,
      orderBy: { [sortBy]: sortOrder },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.theater.count({ where }),
  ]);

  return getPaginationResult(theaters, total, page, limit);
};

export const getTheatersByCity = async (city: string) => {
  return prisma.theater.findMany({
    where: { city },
    include: {
      screens: true,
    },
  });
};

export const getTheatersByOwner = async (ownerId: string) => {
  return prisma.theater.findMany({
    where: { ownerId },
    include: {
      screens: {
        include: {
          shows: {
            where: { startTime: { gte: new Date() } },
            include: { movie: true },
            take: 5,
          },
        },
      },
    },
  });
};

export const getTheatersWithShows = async (movieId: string, city: string) => {
  return prisma.theater.findMany({
    where: { city },
    include: {
      shows: {
        where: {
          movieId,
          startTime: { gte: new Date() },
        },
        include: {
          screen: true,
        },
        orderBy: { startTime: 'asc' },
      },
    },
  });
};

export const createScreen = async (theaterId: string, data: { name: string; totalSeats: number }) => {
  const theater = await prisma.theater.findUnique({ where: { id: theaterId } });
  
  if (!theater) {
    throw new AppError('Theater not found', 404);
  }

  const screen = await prisma.screen.create({
    data: {
      ...data,
      theaterId,
    },
  });

  const rows = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J'];
  const seatsPerRow = Math.ceil(data.totalSeats / rows.length);
  
  const seats = [];
  for (const row of rows) {
    for (let col = 1; col <= seatsPerRow; col++) {
      if (seats.length >= data.totalSeats) break;
      
      const seatType = row <= 'C' ? 'VIP' : row <= 'F' ? 'PREMIUM' : 'STANDARD';
      const basePrice = seatType === 'VIP' ? 500 : seatType === 'PREMIUM' ? 350 : 200;
      
      seats.push({
        row,
        column: col,
        seatNumber: `${row}${col}`,
        seatType,
        price: basePrice,
        screenId: screen.id,
      });
    }
  }

  await prisma.seat.createMany({ data: seats });

  return screen;
};

export const getScreenById = async (id: string) => {
  return prisma.screen.findUnique({
    where: { id },
    include: {
      seats: {
        orderBy: [{ row: 'asc' }, { column: 'asc' }],
      },
    },
  });
};
