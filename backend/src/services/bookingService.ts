import prisma from '../prisma/client';
import { AppError } from '../middleware/errorHandler';
import { z } from 'zod';
import { v4 as uuidv4 } from 'uuid';
import { config } from '../config';

const seatLock = new Map<string, { userId: string; expiresAt: Date }>();

export const createShowSchema = z.object({
  movieId: z.string().uuid(),
  theaterId: z.string().uuid(),
  screenId: z.string().uuid(),
  startTime: z.string().datetime(),
  basePrice: z.number().positive(),
});

export const createShow = async (data: z.infer<typeof createShowSchema>) => {
  const { movieId, theaterId, screenId, startTime, basePrice } = data;
  const movie = await prisma.movie.findUnique({ where: { id: movieId } });
  
  if (!movie) {
    throw new AppError('Movie not found', 404);
  }

  const theater = await prisma.theater.findUnique({ where: { id: theaterId } });
  if (!theater) {
    throw new AppError('Theater not found', 404);
  }

  const screen = await prisma.screen.findUnique({ where: { id: screenId } });
  if (!screen || screen.theaterId !== theaterId) {
    throw new AppError('Screen not found', 404);
  }

  const showStartTime = new Date(startTime);
  const showEndTime = new Date(showStartTime.getTime() + movie.duration * 60000);

  const existingShow = await prisma.show.findFirst({
    where: {
      screenId,
      OR: [
        {
          startTime: { lte: showStartTime },
          endTime: { gt: showStartTime },
        },
        {
          startTime: { lt: showEndTime },
          endTime: { gte: showEndTime },
        },
        {
          startTime: { gte: showStartTime },
          endTime: { lte: showEndTime },
        },
      ],
    },
  });

  if (existingShow) {
    throw new AppError('Screen is not available at this time', 409);
  }

  return prisma.show.create({
    data: {
      movieId,
      theaterId,
      screenId,
      startTime: showStartTime,
      endTime: showEndTime,
      basePrice,
    },
  });
};

export const getShowById = async (id: string) => {
  const show = await prisma.show.findUnique({
    where: { id },
    include: {
      movie: true,
      theater: true,
      screen: true,
    },
  });

  if (!show) {
    throw new AppError('Show not found', 404);
  }

  return show;
};

export const getShowsByMovieAndCity = async (movieId: string, city: string) => {
  return prisma.show.findMany({
    where: {
      movieId,
      theater: { city },
      startTime: { gte: new Date() },
    },
    include: {
      theater: true,
      screen: true,
    },
    orderBy: { startTime: 'asc' },
  });
};

export const lockSeats = async (showId: string, seatIds: string[], userId: string) => {
  const show = await prisma.show.findUnique({
    where: { id: showId },
    include: {
      bookings: {
        where: {
          status: { in: ['PENDING', 'CONFIRMED'] },
        },
        include: { seats: true },
      },
    },
  });

  if (!show) {
    throw new AppError('Show not found', 404);
  }

  const bookedSeatIds = new Set(
    show.bookings.flatMap((b) => b.seats.map((s) => s.seatId))
  );

  const lockedSeatIds = new Set<string>();
  seatLock.forEach((value, key) => {
    if (key.startsWith(showId) && value.expiresAt > new Date()) {
      key.split(':').slice(1).forEach((id) => lockedSeatIds.add(id));
    }
  });

  const unavailableSeats = seatIds.filter(
    (id) => bookedSeatIds.has(id) || lockedSeatIds.has(id)
  );

  if (unavailableSeats.length > 0) {
    throw new AppError(
      `Seats are unavailable: ${unavailableSeats.join(', ')}`,
      409
    );
  }

  const lockTimeout = new Date(
    Date.now() + config.seatLock.timeoutMinutes * 60 * 1000
  );

  seatIds.forEach((seatId) => {
    seatLock.set(`${showId}:${seatId}`, { userId, expiresAt: lockTimeout });
  });

  return seatIds;
};

export const unlockSeats = async (showId: string, seatIds: string[]) => {
  seatIds.forEach((seatId) => {
    seatLock.delete(`${showId}:${seatId}`);
  });
};

export const getSeatStatus = async (showId: string) => {
  const show = await prisma.show.findUnique({
    where: { id: showId },
    include: {
      screen: {
        include: { seats: true },
      },
      bookings: {
        where: {
          status: { in: ['PENDING', 'CONFIRMED'] },
        },
        include: { seats: true },
      },
    },
  });

  if (!show) {
    throw new AppError('Show not found', 404);
  }

  const bookedSeatIds = new Set(
    show.bookings.flatMap((b) => b.seats.map((s) => s.seatId))
  );

  const lockedSeats: { seatId: string; expiresAt: Date }[] = [];
  seatLock.forEach((value, key) => {
    if (key.startsWith(showId) && value.expiresAt > new Date()) {
      const seatId = key.split(':')[1];
      lockedSeats.push({ seatId, expiresAt: value.expiresAt });
    }
  });

  const lockedSeatIds = new Set(lockedSeats.map((s) => s.seatId));

  return show.screen.seats.map((seat) => ({
    ...seat,
    status: bookedSeatIds.has(seat.id)
      ? 'BOOKED'
      : lockedSeatIds.has(seat.id)
      ? 'LOCKED'
      : seat.status,
  }));
};

export const createBookingSchema = z.object({
  showId: z.string().uuid(),
  seatIds: z.array(z.string().uuid()).min(1),
});

export const createBooking = async (data: z.infer<typeof createBookingSchema>, userId: string) => {
  const { showId, seatIds } = data;

  const show = await prisma.show.findUnique({
    where: { id: showId },
    include: {
      screen: {
        include: { seats: true },
      },
    },
  });

  if (!show) {
    throw new AppError('Show not found', 404);
  }

  const lockedSeatIds = new Set<string>();
  seatLock.forEach((value, key) => {
    if (key.startsWith(showId) && value.expiresAt > new Date() && value.userId === userId) {
      key.split(':').slice(1).forEach((id) => lockedSeatIds.add(id));
    }
  });

  const invalidSeats = seatIds.filter((id) => !lockedSeatIds.has(id));
  if (invalidSeats.length > 0) {
    throw new AppError('Some seats are not locked', 400);
  }

  const seats = show.screen.seats.filter((s) => seatIds.includes(s.id));
  const totalAmount = seats.reduce((sum, seat) => sum + seat.price, 0);

  const bookingRef = `BMS${Date.now()}${Math.random().toString(36).substr(2, 6).toUpperCase()}`;

  const booking = await prisma.$transaction(async (tx) => {
    const newBooking = await tx.booking.create({
      data: {
        userId,
        showId,
        bookingRef,
        totalAmount,
        status: 'PENDING',
      },
    });

    await tx.bookingSeat.createMany({
      data: seatIds.map((seatId) => ({
        bookingId: newBooking.id,
        seatId,
        price: seats.find((s) => s.id === seatId)!.price,
      })),
    });

    seatIds.forEach((seatId) => {
      seatLock.delete(`${showId}:${seatId}`);
    });

    return newBooking;
  });

  return booking;
};

export const confirmBooking = async (bookingId: string, userId: string) => {
  const booking = await prisma.booking.findUnique({
    where: { id: bookingId },
    include: {
      seats: true,
      show: true,
    },
  });

  if (!booking || booking.userId !== userId) {
    throw new AppError('Booking not found', 404);
  }

  if (booking.status !== 'PENDING') {
    throw new AppError('Booking cannot be confirmed', 400);
  }

  const confirmedBooking = await prisma.$transaction(async (tx) => {
    const updated = await tx.booking.update({
      where: { id: bookingId },
      data: { status: 'CONFIRMED' },
    });

    await tx.payment.create({
      data: {
        bookingId,
        amount: booking.totalAmount,
        status: 'COMPLETED',
        paymentMethod: 'MOCK',
        transactionId: `TXN${Date.now()}`,
        paymentDate: new Date(),
      },
    });

    return updated;
  });

  return confirmedBooking;
};

export const cancelBooking = async (bookingId: string, userId: string) => {
  const booking = await prisma.booking.findUnique({
    where: { id: bookingId },
  });

  if (!booking || booking.userId !== userId) {
    throw new AppError('Booking not found', 404);
  }

  if (booking.status === 'CANCELLED') {
    throw new AppError('Booking already cancelled', 400);
  }

  return prisma.$transaction(async (tx) => {
    await tx.booking.update({
      where: { id: bookingId },
      data: { status: 'CANCELLED' },
    });

    if (booking.status === 'CONFIRMED') {
      await tx.payment.update({
        where: { bookingId },
        data: { status: 'REFUNDED' },
      });
    }

    return { message: 'Booking cancelled successfully' };
  });
};

export const getUserBookings = async (userId: string) => {
  return prisma.booking.findMany({
    where: { userId },
    include: {
      show: {
        include: {
          movie: true,
          theater: true,
          screen: true,
        },
      },
      seats: {
        include: { seat: true },
      },
      payment: true,
    },
    orderBy: { createdAt: 'desc' },
  });
};

export const getBookingById = async (bookingId: string, userId: string) => {
  const booking = await prisma.booking.findUnique({
    where: { id: bookingId },
    include: {
      show: {
        include: {
          movie: true,
          theater: true,
          screen: true,
        },
      },
      seats: {
        include: { seat: true },
      },
      payment: true,
    },
  });

  if (!booking || booking.userId !== userId) {
    throw new AppError('Booking not found', 404);
  }

  return booking;
};
