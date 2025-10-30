import { observable, observe } from "@legendapp/state";
import { syncObservable } from "@legendapp/state/sync";
import { ObservablePersistMMKV } from "@legendapp/state/persist-plugins/mmkv";
import { httpClient } from "@/services/http-client";
import type { User } from "@/services/types";

// Callback types
type AuthCallback = () => void | Promise<void>;

interface AuthCallbacks {
  onLogin?: AuthCallback[];
  onLogout?: AuthCallback[];
  onAuthStateChange?: AuthCallback[];
}

type AuthState = {
  token: string | null;
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
};

type AuthActions = {
  setAuthState: (token: string, user: User) => void;
  resetAuthState: () => void;
  setLoading: (loading: boolean) => void;
  updateUser: (user: Partial<User>) => void;
  registerCallback: (event: keyof AuthCallbacks, callback: AuthCallback) => void;
  unregisterCallback: (event: keyof AuthCallbacks, callback: AuthCallback) => void;
};

// Internal callbacks storage (not persisted)
const authCallbacks: AuthCallbacks = {
  onLogin: [],
  onLogout: [],
  onAuthStateChange: [],
};

// Create the observable with typed structure
export const authState$ = observable<AuthState & AuthActions>({
  // State
  token: null,
  user: null,
  isAuthenticated: false,
  isLoading: false,

  // Actions
  setAuthState: (token: string, user: User) => {
    console.log("[Auth State] Setting auth state for user:", user.email);

    authState$.token.set(token);
    authState$.user.set(user);
    authState$.isAuthenticated.set(true);
    authState$.isLoading.set(false);

    // Set token in HTTP client
    httpClient.setToken(token);

    // Execute login callbacks
    const callbacks = authCallbacks.onLogin || [];
    callbacks.forEach(async (callback) => {
      try {
        await callback();
      } catch (error) {
        console.error("[Auth State] Login callback error:", error);
      }
    });

    // Execute auth state change callbacks
    const stateChangeCallbacks = authCallbacks.onAuthStateChange || [];
    stateChangeCallbacks.forEach(async (callback) => {
      try {
        await callback();
      } catch (error) {
        console.error("[Auth State] Auth state change callback error:", error);
      }
    });
  },

  resetAuthState: () => {
    console.log("[Auth State] Resetting auth state");

    // Execute logout callbacks BEFORE clearing state
    const callbacks = authCallbacks.onLogout || [];
    callbacks.forEach(async (callback) => {
      try {
        await callback();
      } catch (error) {
        console.error("[Auth State] Logout callback error:", error);
      }
    });

    // Clear state
    authState$.token.set(null);
    authState$.user.set(null);
    authState$.isAuthenticated.set(false);
    authState$.isLoading.set(false);

    // Clear token from HTTP client
    httpClient.setToken(null);

    // Execute auth state change callbacks
    const stateChangeCallbacks = authCallbacks.onAuthStateChange || [];
    stateChangeCallbacks.forEach(async (callback) => {
      try {
        await callback();
      } catch (error) {
        console.error("[Auth State] Auth state change callback error:", error);
      }
    });
  },

  setLoading: (loading: boolean) => {
    authState$.isLoading.set(loading);
  },

  updateUser: (userUpdate: Partial<User>) => {
    const currentUser = authState$.user.peek();
    if (currentUser) {
      authState$.user.set({ ...currentUser, ...userUpdate });
      console.log("[Auth State] User updated:", userUpdate);
    }
  },

  registerCallback: (event: keyof AuthCallbacks, callback: AuthCallback) => {
    if (!authCallbacks[event]) {
      authCallbacks[event] = [];
    }
    authCallbacks[event]!.push(callback);
    console.log(`[Auth State] Registered ${event} callback`);
  },

  unregisterCallback: (event: keyof AuthCallbacks, callback: AuthCallback) => {
    const callbacks = authCallbacks[event];
    if (callbacks) {
      const index = callbacks.indexOf(callback);
      if (index > -1) {
        callbacks.splice(index, 1);
        console.log(`[Auth State] Unregistered ${event} callback`);
      }
    }
  },
});

// Persist only the state, not the actions
syncObservable(authState$, {
  persist: {
    name: "auth_state",
    plugin: ObservablePersistMMKV,
  },
});

// Observe token changes to sync with HTTP client
observe(() => {
  const token = authState$.token.get();
  httpClient.setToken(token);
});

// Helper to check if user is authenticated (non-reactive)
export const isAuthenticated = (): boolean => {
  return authState$.isAuthenticated.peek();
};

// Helper to get current user (non-reactive)
export const getCurrentUser = (): User | null => {
  return authState$.user.peek();
};

// Helper to get current token (non-reactive)
export const getToken = (): string | null => {
  return authState$.token.peek();
};
