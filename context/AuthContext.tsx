import React, { createContext, useContext, useEffect } from "react";
import { authApi } from "../lib/api";
import { storage } from "../lib/storage";

export interface User {
  id: number;
  username: string;
  email: string;
  role: string;
  fullName?: string;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (username: string, password: string) => Promise<User | null>;
  signup: (
    username: string,
    email: string,
    password: string,
    fullName: string,
    role?: string
  ) => Promise<User | null>;
  logout: () => Promise<void>;
  restoreToken: () => Promise<void>;
  error: string | null;
  clearError: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = React.useReducer(authReducer, initialState);

  useEffect(() => {
    bootstrapAsync();
  }, []);

  const bootstrapAsync = async () => {
    try {
      const userToken = await storage.getItem("userToken");
      if (userToken) {
        const response = await authApi.verifyToken(userToken);
        if (response.user) {
          dispatch({ type: "SIGN_IN_SUCCESS", user: response.user, token: userToken });
        } else {
          await storage.removeItem("userToken");
          dispatch({ type: "SIGN_OUT" });
        }
      }
    } catch {
      dispatch({ type: "SIGN_OUT" });
    } finally {
      dispatch({ type: "RESTORE_COMPLETE" });
    }
  };

  const isAuthenticated = !!(state.user && state.token);

  const authContext: AuthContextType = {
    ...state,
    isAuthenticated,
    login: async (username: string, password: string) => {
      dispatch({ type: "SIGN_IN_START" });
      try {
        const response = await authApi.login(username, password);

        if (response.token && response.user) {
          await storage.setItem("userToken", response.token);
          dispatch({ type: "SIGN_IN_SUCCESS", user: response.user, token: response.token });
          return response.user;
        }

        const message = response.message || "Login failed";
        dispatch({ type: "SET_ERROR", error: message });
        return null;
      } catch (error: any) {
        dispatch({ type: "SET_ERROR", error: error.message || "Login failed" });
        throw error;
      }
    },

  signup: async (
    username: string,
    email: string,
    password: string,
    fullName: string,
    role: string = "teacher"
  ) => {
    dispatch({ type: "SIGN_UP_START" });
    try {
      const response = await authApi.signup(username, email, password, fullName, role);

      if (response.token && response.user) {
        await storage.setItem("userToken", response.token);
        dispatch({ type: "SIGN_IN_SUCCESS", user: response.user, token: response.token });
        return response.user;
      }

      const message = response.message || "Signup failed";
      dispatch({ type: "SET_ERROR", error: message });
      return null;
    } catch (error: any) {
      dispatch({ type: "SET_ERROR", error: error.message || "Signup failed" });
      throw error;
    }
  },

    logout: async () => {
      dispatch({ type: "SIGN_OUT_START" });
      try {
        if (state.token) {
          await authApi.logout(state.token);
        }
        await storage.removeItem("userToken");
        dispatch({ type: "SIGN_OUT" });
      } catch (error: any) {
        dispatch({ type: "SET_ERROR", error: error.message });
        throw error;
      }
    },

    restoreToken: async () => {
      dispatch({ type: "RESTORE_TOKEN", token: null });
      try {
        const userToken = await storage.getItem("userToken");
        if (userToken) {
          const response = await authApi.verifyToken(userToken);
          if (response.user) {
            dispatch({ type: "SIGN_IN_SUCCESS", user: response.user, token: userToken });
          }
        }
      } catch (error) {
        console.error("Token restore failed:", error);
      }
    },

    clearError: () => {
      dispatch({ type: "CLEAR_ERROR" });
    },
  };

  return (
    <AuthContext.Provider value={authContext}>{children}</AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
}

// Reducer
type AuthState = {
  isLoading: boolean;
  isSignout: boolean;
  user: User | null;
  token: string | null;
  error: string | null;
};

type AuthAction =
  | { type: "RESTORE_TOKEN"; token: string | null }
  | { type: "RESTORE_COMPLETE" }
  | { type: "SIGN_IN_START" }
  | { type: "SIGN_IN_SUCCESS"; user: User; token: string }
  | { type: "SIGN_UP_START" }
  | { type: "SIGN_OUT_START" }
  | { type: "SIGN_OUT" }
  | { type: "SET_ERROR"; error: string }
  | { type: "CLEAR_ERROR" };

const initialState: AuthState = {
  isLoading: true,
  isSignout: false,
  user: null,
  token: null,
  error: null,
};

function authReducer(state: AuthState, action: AuthAction): AuthState {
  switch (action.type) {
    case "RESTORE_TOKEN":
      return {
        ...state,
        token: action.token,
      };

    case "RESTORE_COMPLETE":
      return {
        ...state,
        isLoading: false,
      };

    case "SIGN_IN_START":
      return {
        ...state,
        isLoading: true,
        error: null,
      };

    case "SIGN_IN_SUCCESS":
      return {
        ...state,
        isSignout: false,
        user: action.user,
        token: action.token,
        isLoading: false,
        error: null,
      };

    case "SIGN_UP_START":
      return {
        ...state,
        isLoading: true,
        error: null,
      };

    case "SIGN_OUT_START":
      return {
        ...state,
        isLoading: true,
      };

    case "SIGN_OUT":
      return {
        ...state,
        isSignout: true,
        user: null,
        token: null,
        isLoading: false,
        error: null,
      };

    case "SET_ERROR":
      return {
        ...state,
        error: action.error,
        isLoading: false,
      };

    case "CLEAR_ERROR":
      return {
        ...state,
        error: null,
      };

    default:
      return state;
  }
}
