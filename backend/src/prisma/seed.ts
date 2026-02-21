import prisma from './client';
import bcrypt from 'bcryptjs';

const seedMovies = async () => {
  const movies = [
    {
      title: 'Dunki',
      description: "A heartwarming tale of friendship and illegal immigration following a group of friends who use the 'Dunki' route to reach abroad.",
      duration: 132,
      releaseDate: new Date('2023-12-21'),
      posterUrl: 'https://placehold.co/300x450/1a1a2e/fff?text=Dunki',
      backdropUrl: 'https://placehold.co/1200x600/1a1a2e/fff?text=Dunki',
      trailerUrl: 'https://www.youtube.com/watch?v=b0GoKfHjO70',
      language: 'Hindi',
      genre: 'Drama',
      rating: 8.2,
      status: 'NOW_SHOWING',
    },
    {
      title: 'Jawan',
      description: 'A high-octane action thriller where a father and son team up to take down a corrupt political system.',
      duration: 165,
      releaseDate: new Date('2023-09-07'),
      posterUrl: 'https://placehold.co/300x450/8b0000/fff?text=Jawan',
      backdropUrl: 'https://placehold.co/1200x600/8b0000/fff?text=Jawan',
      trailerUrl: 'https://www.youtube.com/watch?v=UUb1c6yX6hE',
      language: 'Hindi',
      genre: 'Action',
      rating: 8.5,
      status: 'NOW_SHOWING',
    },
    {
      title: 'Animal',
      description: "A son goes on a quest for vengeance after learning about his father's secrets.",
      duration: 201,
      releaseDate: new Date('2023-12-01'),
      posterUrl: 'https://placehold.co/300x450/2f0000/fff?text=Animal',
      backdropUrl: 'https://placehold.co/1200x600/2f0000/fff?text=Animal',
      trailerUrl: 'https://www.youtube.com/watch?v=VcpgK9X0qlU',
      language: 'Hindi',
      genre: 'Action',
      rating: 8.7,
      status: 'NOW_SHOWING',
    },
    {
      title: 'Pathaan',
      description: 'An Indian spy mission to stop a terrorist attack on the country.',
      duration: 146,
      releaseDate: new Date('2023-01-25'),
      posterUrl: 'https://placehold.co/300x450/ff6600/fff?text=Pathaan',
      backdropUrl: 'https://placehold.co/1200x600/ff6600/fff?text=Pathaan',
      trailerUrl: 'https://www.youtube.com/watch?v=0IONEms3NFI',
      language: 'Hindi',
      genre: 'Action',
      rating: 8.3,
      status: 'NOW_SHOWING',
    },
    {
      title: 'Leo',
      description: 'A hotel owner in Manali becomes the target of a drug cartel when his past is revealed.',
      duration: 164,
      releaseDate: new Date('2023-10-19'),
      posterUrl: 'https://placehold.co/300x450/333399/fff?text=Leo',
      backdropUrl: 'https://placehold.co/1200x600/333399/fff?text=Leo',
      trailerUrl: 'https://www.youtube.com/watch?v=0i8OT3U6E5M',
      language: 'Tamil',
      genre: 'Action',
      rating: 8.4,
      status: 'NOW_SHOWING',
    },
    {
      title: 'Salaar Part 1: Ceasefire',
      description: 'A high-octane action drama about a man who becomes a danger to the world.',
      duration: 175,
      releaseDate: new Date('2023-12-22'),
      posterUrl: 'https://placehold.co/300x450/4a0000/fff?text=Salaar',
      backdropUrl: 'https://placehold.co/1200x600/4a0000/fff?text=Salaar',
      trailerUrl: 'https://www.youtube.com/watch?v=Q1nR8c4w',
      language: 'Tamil',
      genre: 'Action',
      rating: 8.6,
      status: 'NOW_SHOWING',
    },
    {
      title: 'Merry Christmas',
      description: 'A thriller that unfolds on Christmas Eve, changing lives forever.',
      duration: 138,
      releaseDate: new Date('2024-01-12'),
      posterUrl: 'https://placehold.co/300x450/1e3a5f/fff?text=Merry+Christmas',
      backdropUrl: 'https://placehold.co/1200x600/1e3a5f/fff?text=Merry+Christmas',
      trailerUrl: 'https://www.youtube.com/watch?v=abc123',
      language: 'Hindi',
      genre: 'Thriller',
      rating: 7.8,
      status: 'NOW_SHOWING',
    },
    {
      title: 'Fighter',
      description: 'An action-packed aerial thriller about the Indian Air Force.',
      duration: 166,
      releaseDate: new Date('2024-01-25'),
      posterUrl: 'https://placehold.co/300x450/003366/fff?text=Fighter',
      backdropUrl: 'https://placehold.co/1200x600/003366/fff?text=Fighter',
      trailerUrl: 'https://www.youtube.com/watch?v=xyz789',
      language: 'Hindi',
      genre: 'Action',
      rating: 8.1,
      status: 'COMING_SOON',
    },
    {
      title: 'Dhoom 4',
      description: 'The next installment in the iconic Dhoom franchise.',
      duration: 150,
      releaseDate: new Date('2025-06-15'),
      posterUrl: 'https://placehold.co/300x450/ff0000/fff?text=Dhoom+4',
      backdropUrl: 'https://placehold.co/1200x600/ff0000/fff?text=Dhoom+4',
      trailerUrl: 'https://www.youtube.com/watch?v=dhoom4',
      language: 'Hindi',
      genre: 'Action',
      rating: null,
      status: 'COMING_SOON',
    },
    {
      title: 'Pushpa 2: The Rule',
      description: 'The sequel to Pushpa: The Rise, continuing the story of Pushpa Raj.',
      duration: 180,
      releaseDate: new Date('2024-08-15'),
      posterUrl: 'https://placehold.co/300x450/8b4513/fff?text=Pushpa+2',
      backdropUrl: 'https://placehold.co/1200x600/8b4513/fff?text=Pushpa+2',
      trailerUrl: 'https://www.youtube.com/watch?v=pushpa2',
      language: 'Telugu',
      genre: 'Action',
      rating: 8.9,
      status: 'COMING_SOON',
    },
  ];

  for (const movie of movies) {
    const existing = await prisma.movie.findFirst({ where: { title: movie.title } });
    if (existing) {
      await prisma.movie.update({ where: { id: existing.id }, data: movie });
    } else {
      await prisma.movie.create({ data: movie });
    }
  }

  console.log('Movies seeded successfully');
};

const seedTheaters = async () => {
  const hashedPassword = await bcrypt.hash('admin123', 12);

  const admin = await prisma.user.upsert({
    where: { email: 'admin@bookmyshow.com' },
    update: {},
    create: {
      email: 'admin@bookmyshow.com',
      password: hashedPassword,
      name: 'Admin User',
      phone: '9999999999',
      role: 'ADMIN',
    },
  });

  const theaterOwner = await prisma.user.upsert({
    where: { email: 'owner@bookmyshow.com' },
    update: {},
    create: {
      email: 'owner@bookmyshow.com',
      password: hashedPassword,
      name: 'Theater Owner',
      phone: '8888888888',
      role: 'THEATER_OWNER',
    },
  });

  const theaters = [
    {
      name: 'PVR Cinemas - Nexus Mall',
      address: 'Ground Floor, Nexus Mall, MG Road',
      city: 'Mumbai',
      state: 'Maharashtra',
      pincode: '400001',
      latitude: 19.076,
      longitude: 72.8777,
      amenities: 'Parking, Food Court, 3D, IMAX',
      ownerId: theaterOwner.id,
    },
    {
      name: 'INOX Cinemas - Express Avenue',
      address: 'Express Avenue, Royapettah',
      city: 'Chennai',
      state: 'Tamil Nadu',
      pincode: '600014',
      latitude: 13.0569,
      longitude: 80.2625,
      amenities: 'Parking, Dolby Atmos, Gold Class',
      ownerId: theaterOwner.id,
    },
    {
      name: 'Cinepolis - Ambience Mall',
      address: 'Ambience Mall, Vasant Kunj',
      city: 'Delhi',
      state: 'Delhi',
      pincode: '110070',
      latitude: 28.5355,
      longitude: 77.2100,
      amenities: 'Parking, 4DX, Food Court',
      ownerId: theaterOwner.id,
    },
    {
      name: 'Carnival Cinemas - Forum',
      address: 'Forum Mall, Koramangala',
      city: 'Bangalore',
      state: 'Karnataka',
      pincode: '560034',
      latitude: 12.9352,
      longitude: 77.6245,
      amenities: 'Parking, 3D, Recliners',
      ownerId: theaterOwner.id,
    },
    {
      name: 'PVR Cinemas - Phoenix Marketcity',
      address: 'Phoenix Marketcity, Whitefield',
      city: 'Bangalore',
      state: 'Karnataka',
      pincode: '560048',
      latitude: 12.9699,
      longitude: 77.7499,
      amenities: 'Parking, IMAX, Gold Class',
      ownerId: theaterOwner.id,
    },
    {
      name: 'INOX - Atria Mall',
      address: 'Atria Mall, Worli',
      city: 'Mumbai',
      state: 'Maharashtra',
      pincode: '400018',
      latitude: 19.0176,
      longitude: 72.8178,
      amenities: 'Parking, Dolby Atmos',
      ownerId: theaterOwner.id,
    },
    {
      name: 'Miraj Cinemas - CP',
      address: 'Nehru Place Metro Station',
      city: 'Delhi',
      state: 'Delhi',
      pincode: '110019',
      latitude: 28.5663,
      longitude: 77.2566,
      amenities: 'Parking, 3D',
      ownerId: theaterOwner.id,
    },
    {
      name: 'Rajshree Cinemas - Chennai',
      address: 'Kilpauk',
      city: 'Chennai',
      state: 'Tamil Nadu',
      pincode: '600010',
      latitude: 13.0833,
      longitude: 80.2667,
      amenities: 'Parking, 3D',
      ownerId: theaterOwner.id,
    },
    {
      name: 'PVR Cinemas - Lulu Mall',
      address: 'Lulu Mall, Edappally',
      city: 'Kochi',
      state: 'Kerala',
      pincode: '682024',
      latitude: 9.9816,
      longitude: 76.2999,
      amenities: 'Parking, IMAX, Food Court',
      ownerId: theaterOwner.id,
    },
    {
      name: 'Cinepolis - Express Avenue',
      address: 'Express Avenue, Whitefield',
      city: 'Bangalore',
      state: 'Karnataka',
      pincode: '560066',
      latitude: 12.9699,
      longitude: 77.7499,
      amenities: 'Parking, 4DX',
      ownerId: theaterOwner.id,
    },
  ];

  for (const theater of theaters) {
    const existing = await prisma.theater.findFirst({ where: { name: theater.name, city: theater.city } });
    let createdTheater;
    if (!existing) {
      createdTheater = await prisma.theater.create({ data: theater });
    } else {
      createdTheater = existing;
    }

    for (let i = 1; i <= 3; i++) {
      const existingScreen = await prisma.screen.findFirst({ 
        where: { name: `Screen ${i}`, theaterId: createdTheater.id } 
      });
      let screen;
      if (!existingScreen) {
        screen = await prisma.screen.create({
          data: {
            name: `Screen ${i}`,
            totalSeats: i === 1 ? 150 : i === 2 ? 120 : 100,
            theaterId: createdTheater.id,
          },
        });
      } else {
        screen = existingScreen;
      }

      const rows = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J'];
      const seatsPerRow = Math.ceil(screen.totalSeats / rows.length);

      for (const row of rows) {
        for (let col = 1; col <= seatsPerRow; col++) {
          if ((rows.indexOf(row) * seatsPerRow + col) > screen.totalSeats) break;

          const seatType = row <= 'C' ? 'VIP' : row <= 'F' ? 'PREMIUM' : 'STANDARD';
          const basePrice = seatType === 'VIP' ? 500 : seatType === 'PREMIUM' ? 350 : 200;

          const existingSeat = await prisma.seat.findFirst({
            where: { screenId: screen.id, seatNumber: `${row}${col}` },
          });
          if (!existingSeat) {
            await prisma.seat.create({
              data: {
                row,
                column: col,
                seatNumber: `${row}${col}`,
                seatType,
                price: basePrice,
                screenId: screen.id,
              },
            });
          }
        }
      }
    }
  }

  console.log('Theaters and screens seeded successfully');
};

const seedShows = async () => {
  const movies = await prisma.movie.findMany({
    where: { status: 'NOW_SHOWING' },
    take: 5,
  });

  const screens = await prisma.screen.findMany({ take: 10 });

  const timeSlots = [
    { hour: 9, minute: 30 },
    { hour: 12, minute: 30 },
    { hour: 15, minute: 30 },
    { hour: 18, minute: 30 },
    { hour: 21, minute: 30 },
  ];

  for (const movie of movies) {
    for (const screen of screens.slice(0, 3)) {
      for (let day = 0; day < 7; day++) {
        for (const slot of timeSlots) {
          const date = new Date();
          date.setDate(date.getDate() + day);
          date.setHours(slot.hour, slot.minute, 0, 0);

          const endTime = new Date(date.getTime() + movie.duration * 60000);

          const existingShow = await prisma.show.findFirst({
            where: { screenId: screen.id, startTime: date },
          });
          if (!existingShow) {
            await prisma.show.create({
              data: {
                movieId: movie.id,
                theaterId: screen.theaterId,
                screenId: screen.id,
                startTime: date,
                endTime,
                basePrice: 250,
                status: 'ACTIVE',
              },
            });
          }
        }
      }
    }
  }

  console.log('Shows seeded successfully');
};

const seed = async () => {
  try {
    console.log('Starting seed...');
    await seedMovies();
    await seedTheaters();
    await seedShows();
    console.log('Seed completed successfully');
  } catch (error) {
    console.error('Seed failed:', error);
  } finally {
    await prisma.$disconnect();
  }
};

seed();
