import axios from 'axios';

/**
 * Establish API client to support type-safe HTTP requests with authentication.
 * Best for: Centralized axios instance with token injection and error handling.
 */
const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api/v1';

export const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to inject auth token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('auth_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid - redirect to login
      localStorage.removeItem('auth_token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  },
);

// API endpoints
export const authApi = {
  login: (email: string, password: string) =>
    api.post('/auth/login', { email, password }),
  register: (data: { email: string; password: string; name: string; role?: string }) =>
    api.post('/auth/register', data),
  getProfile: () => api.get('/auth/me'),
};

export const driversApi = {
  getAll: (params?: { status?: string; performanceTier?: string; area?: string }) =>
    api.get('/drivers', { params }),
  getOne: (id: string) => api.get(`/drivers/${id}`),
  getStats: () => api.get('/drivers/stats'),
  getAvailable: (area: string, tier?: string) =>
    api.get(`/drivers/available/${area}`, { params: { tier } }),
};

export const routesApi = {
  getAll: (params?: { date?: string; status?: string; area?: string; color?: string }) =>
    api.get('/routes', { params }),
  getOne: (id: string) => api.get(`/routes/${id}`),
  getDashboard: (date?: string) => api.get('/routes/dashboard', { params: { date } }),
  getNeedingRescue: (area?: string) => api.get('/routes/rescue-needed', { params: { area } }),
  updateLocation: (id: string, lat: number, lng: number) =>
    api.patch(`/routes/${id}/location`, { lat, lng }),
  updateProgress: (id: string, completedStops: number, completedPackages: number) =>
    api.patch(`/routes/${id}/progress`, { completedStops, completedPackages }),
};

export const vtoApi = {
  getOffers: (params?: { driverId?: string; status?: string }) =>
    api.get('/vto/offers', { params }),
  getOne: (id: string) => api.get(`/vto/offers/${id}`),
  createOffer: (data: {
    routeId: string;
    driverId: string;
    reason: string;
    offeredBy: string;
  }) => api.post('/vto/offers', data),
  acceptOffer: (id: string) => api.patch(`/vto/offers/${id}/accept`),
  declineOffer: (id: string) => api.patch(`/vto/offers/${id}/decline`),
};

export const rescueApi = {
  getAssignments: (params?: { date?: string; area?: string; successful?: boolean }) =>
    api.get('/rescue/assignments', { params }),
  getOne: (id: string) => api.get(`/rescue/assignments/${id}`),
  getSummary: (date?: string) => api.get('/rescue/summary', { params: { date } }),
  createRescue: (data: { struggleRouteId: string; reason?: string }) =>
    api.post('/rescue/assignments', data),
  completeRescue: (id: string, actualPackages: number, successful: boolean) =>
    api.patch(`/rescue/assignments/${id}/complete`, { actualPackages, successful }),
};
