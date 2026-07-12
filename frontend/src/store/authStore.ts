import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_URL } from '../constants/Config';

export interface User {
  id: string;
  name: string;
  email: string;
}

interface AuthState {
  user: User | null;
  token: string | null;
  loading: boolean;
  error: string | null;
  login: (email: string, password: string) => Promise<boolean>;
  register: (name: string, email: string, password: string) => Promise<boolean>;
  logout: () => Promise<void>;
  loadStoredAuth: () => Promise<void>;
  clearError: () => void;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  token: null,
  loading: false,
  error: null,

  clearError: () => set({ error: null }),

  loadStoredAuth: async () => {
    set({ loading: true, error: null });
    try {
      const token = await AsyncStorage.getItem('auth_token');
      if (!token) {
        set({ loading: false });
        return;
      }

      // Validate token by fetching the profile
      const response = await fetch(`${API_URL}/auth/me`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (response.ok && data.user) {
        set({ token, user: data.user, loading: false });
      } else {
        // Token is invalid/expired
        await AsyncStorage.removeItem('auth_token');
        set({ token: null, user: null, loading: false });
      }
    } catch (err: any) {
      console.warn('Failed to load stored authentication:', err.message);
      // We don't clear the token here in case of temporary network errors
      set({ loading: false });
    }
  },

  login: async (email, password) => {
    set({ loading: true, error: null });
    try {
      const response = await fetch(`${API_URL}/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Login failed');
      }

      await AsyncStorage.setItem('auth_token', data.token);
      set({ token: data.token, user: data.user, loading: false });
      return true;
    } catch (err: any) {
      set({ error: err.message || 'Something went wrong', loading: false });
      return false;
    }
  },

  register: async (name, email, password) => {
    set({ loading: true, error: null });
    try {
      const response = await fetch(`${API_URL}/auth/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ name, email, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Registration failed');
      }

      await AsyncStorage.setItem('auth_token', data.token);
      set({ token: data.token, user: data.user, loading: false });
      return true;
    } catch (err: any) {
      set({ error: err.message || 'Something went wrong', loading: false });
      return false;
    }
  },

  logout: async () => {
    set({ loading: true });
    try {
      await AsyncStorage.removeItem('auth_token');
      set({ token: null, user: null, loading: false });
    } catch (err: any) {
      set({ error: 'Failed to log out', loading: false });
    }
  },
}));
