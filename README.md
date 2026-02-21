# BookMyShow Clone - Production-Ready Full Stack Application

A production-grade movie ticket booking platform built with modern technologies.

## Tech Stack

### Frontend
- React 18 with Vite
- TypeScript
- Tailwind CSS
- shadcn/ui
- React Router
- Axios
- Zustand

### Backend
- Node.js with Express
- TypeScript
- Prisma ORM
- MySQL (primary database)
- MongoDB (logs, notifications, analytics)
- JWT authentication
- Role-based access control

### Infrastructure
- Docker & Docker Compose
- GitHub Actions CI/CD

## Quick Start

### Prerequisites
- Node.js 20+
- Docker & Docker Compose
- MySQL (optional for local dev)
- MongoDB (optional for local dev)

### Local Development

1. **Clone the repository**

2. **Start infrastructure**
   ```bash
   docker-compose up -d mysql mongodb
   ```

3. **Setup Backend**
   ```bash
   cd backend
   cp .env.development .env
   npm install
   npm run prisma:migrate
   npm run seed
   npm run dev
   ```

4. **Setup Frontend**
   ```bash
   cd frontend
   npm install
   npm run dev
   ```

5. **Access the application**
   - Frontend: http://localhost:5173
   - Backend API: http://localhost:3000/api/v1

### Docker Production

```bash
docker-compose up --build
```

## Environment Variables

### Backend (.env.development)
```
PORT=3000
NODE_ENV=development
DATABASE_URL=mysql://root:password@localhost:3306/bookmyshow
MONGODB_URI=mongodb://localhost:27017/bookmyshow
JWT_SECRET=your-secret-key
JWT_EXPIRES_IN=7d
CORS_ORIGIN=http://localhost:5173
```

## Default Users

After running seed:
- **Admin**: admin@bookmyshow.com / admin123
- **Theater Owner**: owner@bookmyshow.com / admin123

## API Endpoints

### Auth
- POST /api/v1/auth/register
- POST /api/v1/auth/login
- GET /api/v1/auth/profile

### Movies
- GET /api/v1/movies
- GET /api/v1/movies/:id
- POST /api/v1/movies (Admin)
- PUT /api/v1/movies/:id (Admin)
- DELETE /api/v1/movies/:id (Admin)

### Theaters
- GET /api/v1/theaters
- GET /api/v1/theaters/:id
- GET /api/v1/theaters/city/:city

### Bookings
- POST /api/v1/bookings/lock
- POST /api/v1/bookings/unlock
- GET /api/v1/bookings/seats/:showId
- POST /api/v1/bookings
- GET /api/v1/bookings/my-bookings
- POST /api/v1/bookings/:id/confirm
- POST /api/v1/bookings/:id/cancel

## Project Structure

```
backend/
├── src/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── routes/
│   ├── services/
│   ├── utils/
│   └── prisma/
├── prisma/
│   └── schema.prisma
└── package.json

frontend/
├── src/
│   ├── components/
│   ├── pages/
│   ├── features/
│   ├── hooks/
│   ├── services/
│   ├── layouts/
│   └── lib/
├── package.json
└── vite.config.ts
```

## License

MIT
