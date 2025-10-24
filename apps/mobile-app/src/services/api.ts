import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

/**
 * Establish API client to support type-safe HTTP requests with token persistence.
 * Best for: Mobile-optimized axios instance with AsyncStorage token management.
 */
const API_URL = process.env.API_URL || 'http://localhost:3001/api/v1';

export const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,
});

// Request interceptor to inject auth token
api.interceptors.request.use(async (config) => {
  const token = await AsyncStorage.getItem('auth_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      // Token expired - clear storage
      await AsyncStorage.removeItem('auth_token');
      await AsyncStorage.removeItem('user');
      // App navigator will redirect to login
    }
    return Promise.reject(error);
  },
);

// API endpoints
export const authApi = {
  login: (email: string, password: string) =>
    api.post('/auth/login', { email, password }),
  getProfile: () => api.get('/auth/me'),
};

export const routesApi = {
  getMyRoutes: (date?: string) =>
    api.get('/routes', { params: { date } }),
  getOne: (id: string) => api.get(`/routes/${id}`),
  updateLocation: (id: string, lat: number, lng: number) =>
    api.patch(`/routes/${id}/location`, { lat, lng }),
  updateProgress: (id: string, completedStops: number, completedPackages: number) =>
    api.patch(`/routes/${id}/progress`, { completedStops, completedPackages }),
};

export const vtoApi = {
  getMyOffers: () => api.get('/vto/offers'),
  acceptOffer: (id: string) => api.patch(`/vto/offers/${id}/accept`),
  declineOffer: (id: string) => api.patch(`/vto/offers/${id}/decline`),
};

export const rescueApi = {
  getMyRescues: () => api.get('/rescue/assignments'),
  completeRescue: (id: string, actualPackages: number, successful: boolean) =>
    api.patch(`/rescue/assignments/${id}/complete`, { actualPackages, successful }),
};
