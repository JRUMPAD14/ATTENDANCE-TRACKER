// API configuration and utilities for backend communication

import Constants from 'expo-constants';
import { Platform } from 'react-native';

const DEFAULT_API_PORT = 3001;

const getHostFromConstants = () => {
  const manifest = Constants.manifest as any;
  const manifest2 = (Constants as any).manifest2 as any;
  const expoConfig = Constants.expoConfig as any;

  const debuggerHost =
    manifest?.debuggerHost ||
    manifest2?.debuggerHost ||
    (expoConfig && expoConfig.hostUri);

  if (!debuggerHost || typeof debuggerHost !== 'string') {
    return null;
  }

  const [host] = debuggerHost.split(':');
  return host;
};

const getApiBaseUrl = () => {
  const envUrl =
    typeof process !== 'undefined' &&
    (process.env.EXPO_PUBLIC_API_URL || process.env.API_BASE_URL);
  if (envUrl) {
    return envUrl;
  }

  const expoExtraUrl =
    (Constants as any)?.expoConfig?.extra?.API_BASE_URL ||
    (Constants as any)?.manifest?.extra?.API_BASE_URL;
  if (expoExtraUrl) {
    return expoExtraUrl;
  }

  const host = getHostFromConstants();
  if (host) {
    return `http://${host}:${DEFAULT_API_PORT}/api`;
  }

  if (Platform.OS === 'web') {
    if (typeof window !== 'undefined' && window.location?.hostname) {
      const hostname = window.location.hostname;
      if (hostname === 'localhost' || hostname === '127.0.0.1' || hostname === '::1') {
        return `http://localhost:${DEFAULT_API_PORT}/api`;
      }
      return `http://${hostname}:${DEFAULT_API_PORT}/api`;
    }
    return `http://localhost:${DEFAULT_API_PORT}/api`;
  }

  if (Platform.OS === 'android') {
    return `http://10.0.2.2:${DEFAULT_API_PORT}/api`;
  }

  return `http://localhost:${DEFAULT_API_PORT}/api`;
};


export const API_BASE_URL = getApiBaseUrl();

console.log('API_BASE_URL:', API_BASE_URL);

const buildError = (message: string, code = 'NETWORK_ERROR') => {
  return new Error(`${code}: ${message}`);
};

export interface AuthResponse {
  success: boolean;
  message: string;
  user?: {
    id: number;
    username: string;
    email: string;
    role: string;
  };
  token?: string;
}

export interface ApiError {
  message: string;
  code: string;
}

// Authentication API calls
export const authApi = {
  login: async (
    username: string,
    password: string
  ): Promise<AuthResponse> => {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({ username, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw buildError(data.message || 'Login failed', 'LOGIN_ERROR');
      }

      return data;
    } catch (error: any) {
      if (error instanceof Error) {
        throw error;
      }
      throw buildError(error?.message || 'Login failed');
    }
  },

  signup: async (
    username: string,
    email: string,
    password: string,
    fullName: string,
    role: string = 'teacher'
  ): Promise<AuthResponse> => {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/signup`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({ username, email, password, fullName, role }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw buildError(data.message || 'Signup failed', 'SIGNUP_ERROR');
      }

      return data;
    } catch (error: any) {
      if (error instanceof Error) {
        throw error;
      }
      throw buildError(error?.message || 'Signup failed');
    }
  },

  logout: async (token: string): Promise<{ success: boolean }> => {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/logout`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
      });

      return await response.json();
    } catch (error: any) {
      throw buildError(error?.message || 'Logout failed');
    }
  },

  verifyToken: async (token: string): Promise<AuthResponse> => {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/verify`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
          Accept: 'application/json',
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw buildError(data.message || 'Token verification failed', 'VERIFY_ERROR');
      }

      return data;
    } catch (error: any) {
      if (error instanceof Error) {
        throw error;
      }
      throw buildError(error?.message || 'Token verification failed');
    }
  },
};

// Attendance API calls
export const attendanceApi = {
  addStudent: async (
    token: string,
    name: string,
    studentId: string,
    email?: string
  ) => {
    try {
      const response = await fetch(`${API_BASE_URL}/students`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
          Accept: 'application/json',
        },
        body: JSON.stringify({ name, studentId, email }),
      });

      if (!response.ok) throw buildError('Failed to add student');
      return await response.json();
    } catch (error: any) {
      if (error instanceof Error) throw error;
      throw buildError(error?.message || 'Failed to add student');
    }
  },

  getStudents: async (token: string) => {
    try {
      const response = await fetch(`${API_BASE_URL}/students`, {
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: 'application/json',
        },
      });

      if (!response.ok) throw buildError('Failed to fetch students');
      return await response.json();
    } catch (error: any) {
      if (error instanceof Error) throw error;
      throw buildError(error?.message || 'Failed to fetch students');
    }
  },

  recordAttendance: async (
    token: string,
    studentId: number,
    date: string,
    status: 'present' | 'absent' | 'late',
    notes?: string
  ) => {
    try {
      const response = await fetch(`${API_BASE_URL}/attendance`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
          Accept: 'application/json',
        },
        body: JSON.stringify({ studentId, date, status, notes }),
      });

      if (!response.ok) throw buildError('Failed to record attendance');
      return await response.json();
    } catch (error: any) {
      if (error instanceof Error) throw error;
      throw buildError(error?.message || 'Failed to record attendance');
    }
  },

  getAttendanceStats: async (
    token: string,
    startDate: string,
    endDate: string
  ) => {
    try {
      const response = await fetch(
        `${API_BASE_URL}/attendance/stats?startDate=${startDate}&endDate=${endDate}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: 'application/json',
          },
        }
      );

      if (!response.ok) throw buildError('Failed to fetch statistics');
      return await response.json();
    } catch (error: any) {
      if (error instanceof Error) throw error;
      throw buildError(error?.message || 'Failed to fetch statistics');
    }
  },

  getAttendanceForDate: async (token: string, date: string) => {
    try {
      const response = await fetch(`${API_BASE_URL}/attendance?date=${date}`, {
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: 'application/json',
        },
      });

      if (!response.ok) throw buildError('Failed to fetch attendance');
      return await response.json();
    } catch (error: any) {
      if (error instanceof Error) throw error;
      throw buildError(error?.message || 'Failed to fetch attendance');
    }
  },
};

export default {
  authApi,
  attendanceApi,
  API_BASE_URL,
};
