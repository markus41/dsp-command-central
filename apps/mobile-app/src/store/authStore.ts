import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { authApi } from '../services/api';

/**
 * Establish authentication store to support login state management.
 * Best for: Persistent authentication with AsyncStorage token caching.
 */

interface User {
  id: string;
  email: string;
  name: string;
  role: string;
}

interface AuthState {
  isAuthenticated: boolean;
  user: User | null;
  token: string | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  loadStoredAuth: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
  isAuthenticated: false,
  user: null,
  token: null,
  isLoading: false,

  /**
   * Establish login flow to support driver authentication.
   * Best for: Credential validation with token persistence.
   */
  login: async (email: string, password: string) => {
    set({ isLoading: true });
    try {
      const response = await authApi.login(email, password);
      const { user, token } = response.data;

      await AsyncStorage.setItem('auth_token', token);
      await AsyncStorage.setItem('user', JSON.stringify(user));

      set({
        isAuthenticated: true,
        user,
        token,
        isLoading: false,
      });
    } catch (error) {
      set({ isLoading: false });
      throw error;
    }
  },

  /**
   * Establish logout flow to support session termination.
   * Best for: Clearing stored credentials and resetting state.
   */
  logout: async () => {
    await AsyncStorage.removeItem('auth_token');
    await AsyncStorage.removeItem('user');

    set({
      isAuthenticated: false,
      user: null,
      token: null,
    });
  },

  /**
   * Establish stored auth loading to support persistent sessions.
   * Best for: Auto-login on app restart if valid token exists.
   */
  loadStoredAuth: async () => {
    set({ isLoading: true });
    try {
      const token = await AsyncStorage.getItem('auth_token');
      const userStr = await AsyncStorage.getItem('user');

      if (token && userStr) {
        const user = JSON.parse(userStr);

        // Verify token is still valid
        await authApi.getProfile();

        set({
          isAuthenticated: true,
          user,
          token,
          isLoading: false,
        });
      } else {
        set({ isLoading: false });
      }
    } catch (error) {
      // Token invalid - clear storage
      await AsyncStorage.removeItem('auth_token');
      await AsyncStorage.removeItem('user');
      set({ isLoading: false });
    }
  },
}));
