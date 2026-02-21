import axios from 'axios'

const api = axios.create({
  baseURL: '/api/v1',
  headers: {
    'Content-Type': 'application/json',
  },
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token')
      window.location.href = '/auth'
    }
    return Promise.reject(error)
  }
)

export const authApi = {
  register: (data: { email: string; password: string; name: string; phone?: string }) =>
    api.post('/auth/register', data),
  login: (data: { email: string; password: string }) =>
    api.post('/auth/login', data),
  getProfile: () => api.get('/auth/profile'),
  updateProfile: (data: { name?: string; phone?: string }) =>
    api.put('/auth/profile', data),
}

export const movieApi = {
  getAll: (params?: { page?: number; limit?: number; city?: string; genre?: string; search?: string }) =>
    api.get('/movies', { params }),
  getById: (id: string) => api.get(`/movies/${id}`),
  getNowShowing: (city?: string) => api.get('/movies/now-showing', { params: { city } }),
  getUpcoming: () => api.get('/movies/upcoming'),
  create: (data: any) => api.post('/movies', data),
  update: (id: string, data: any) => api.put(`/movies/${id}`, data),
  delete: (id: string) => api.delete(`/movies/${id}`),
}

export const theaterApi = {
  getAll: (params?: { page?: number; limit?: number; city?: string; search?: string }) =>
    api.get('/theaters', { params }),
  getById: (id: string) => api.get(`/theaters/${id}`),
  getByCity: (city: string) => api.get(`/theaters/city/${city}`),
  getWithShows: (movieId: string, city: string) =>
    api.get(`/theaters/movie/${movieId}/city/${city}`),
  getShowsByMovie: (movieId: string, city: string) =>
    api.get(`/theaters/movie/${movieId}/shows/${city}`),
  delete: (id: string) => api.delete(`/theaters/${id}`),
}

export const bookingApi = {
  lockSeats: (showId: string, seatIds: string[]) =>
    api.post('/bookings/lock', { showId, seatIds }),
  unlockSeats: (showId: string, seatIds: string[]) =>
    api.post('/bookings/unlock', { showId, seatIds }),
  getSeatStatus: (showId: string) => api.get(`/bookings/seats/${showId}`),
  create: (data: { showId: string; seatIds: string[] }) =>
    api.post('/bookings', data),
  getUserBookings: () => api.get('/bookings/my-bookings'),
  getById: (id: string) => api.get(`/bookings/${id}`),
  confirmBooking: (id: string) => api.post(`/bookings/${id}/confirm`),
  cancelBooking: (id: string) => api.post(`/bookings/${id}/cancel`),
}

export default api
