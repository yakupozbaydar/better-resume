import { useCallback, useEffect } from "react";
import { useValue } from "@legendapp/state/react";
import { useMutation } from "@tanstack/react-query";
import { router } from "expo-router";
import { authService } from "@/services/auth.service";
import { authState$, getCurrentUser, isAuthenticated, getToken } from "@/store/auth.state";
import type { LoginRequest, RegisterRequest, User, ApiResponse, AuthResponse } from "@/services/types";

/**
 * Main authentication hook that provides access to auth state and actions
 */
export const useAuth = () => {
  // Reactive state values
  const token = useValue(authState$.token);
  const user = useValue(authState$.user);
  const isAuthenticatedValue = useValue(authState$.isAuthenticated);
  const isLoading = useValue(authState$.isLoading);

  return {
    // State
    token,
    user,
    isAuthenticated: isAuthenticatedValue,
    isLoading,

    // Actions
    setAuthState: authState$.setAuthState,
    resetAuthState: authState$.resetAuthState,
    setLoading: authState$.setLoading,
    updateUser: authState$.updateUser,

    // Callback registration
    registerCallback: authState$.registerCallback,
    unregisterCallback: authState$.unregisterCallback,

    // Non-reactive helpers (static functions)
    helpers: {
      getCurrentUser,
      isAuthenticated,
      getToken,
    },
  };
};

/**
 * Hook for login mutation with automatic state management
 */
export const useLogin = () => {
  return useMutation<ApiResponse<AuthResponse>, Error, LoginRequest>({
    mutationFn: async (credentials: LoginRequest) => {
      authState$.setLoading(true);
      const response = await authService.login(credentials);
      return response;
    },
    onSuccess: async (response, variables) => {
      if (response.success && response.data) {
        const { accessToken, refreshToken, user } = response.data;
        
        console.log("[useLogin] Login response user:", user);

        // Token'ı set et
        authService.setToken(accessToken);

        // Backend'den gelen user bilgisini User tipine dönüştür
        const fullUser: User = {
          id: user.id,
          email: user.email,
          fullName: user.fullName,
          role: "user",
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };

        authState$.setAuthState(accessToken, fullUser);
        console.log("[useLogin] Login successful:", fullUser);
        router.replace("/(tabs)");
      } else {
        authState$.setLoading(false);
        console.error("[useLogin] Invalid response structure:", response);
      }
    },
    onError: (error) => {
      console.error("[useLogin] Login error:", error);
      authState$.setLoading(false);
    },
  });
};

/**
 * Hook for register mutation with automatic state management
 */
export const useRegister = () => {
  return useMutation<ApiResponse<AuthResponse>, Error, RegisterRequest>({
    mutationFn: async (data: RegisterRequest) => {
      authState$.setLoading(true);
      const response = await authService.register(data);
      return response;
    },
    onSuccess: async (response, variables) => {
      if (response.success && response.data) {
        const { accessToken, refreshToken, user } = response.data;
        
        console.log("[useRegister] Register response user:", user);

        // Token'ı set et
        authService.setToken(accessToken);

        // Backend'den gelen user bilgisini User tipine dönüştür
        const fullUser: User = {
          id: user.id,
          email: user.email,
          fullName: user.fullName,
          role: "user",
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };

        authState$.setAuthState(accessToken, fullUser);
        console.log("[useRegister] Registration successful:", fullUser);
        router.replace("/(tabs)");
      } else {
        authState$.setLoading(false);
        console.error("[useRegister] Invalid response structure:", response);
      }
    },
    onError: (error) => {
      console.error("[useRegister] Registration error:", error);
      authState$.setLoading(false);
    },
  });
};

/**
 * Hook for logout with callback support
 */
export const useLogout = () => {
  return useCallback(() => {
    console.log("[useLogout] Logging out...");
    // This will trigger onLogout callbacks
    authState$.resetAuthState();
  }, []);
};

/**
 * Hook to register callbacks for auth events
 * Automatically unregisters on unmount
 *
 * @example
 * useAuthCallback('onLogout', () => {
 *   router.push('/login');
 * });
 */
export const useAuthCallback = (
  event: "onLogin" | "onLogout" | "onAuthStateChange",
  callback: () => void | Promise<void>
) => {
  useEffect(() => {
    // Register callback
    authState$.registerCallback(event, callback);

    // Cleanup - unregister on unmount
    return () => {
      authState$.unregisterCallback(event, callback);
    };
  }, [event, callback]);
};

/**
 * Hook to redirect to login if not authenticated
 * Useful for protected screens
 */
export const useRequireAuth = () => {
  const isAuthenticatedValue = useValue(authState$.isAuthenticated);

  useEffect(() => {
    if (!isAuthenticatedValue) {
      console.log("[useRequireAuth] User not authenticated, redirecting to welcome");
      router.replace("/auth/welcome");
    }
  }, [isAuthenticatedValue]);

  return isAuthenticatedValue;
};

/**
 * Hook to redirect to home if already authenticated
 * Useful for login/register screens
 */
export const useRedirectIfAuthenticated = () => {
  const isAuthenticatedValue = useValue(authState$.isAuthenticated);

  useEffect(() => {
    if (isAuthenticatedValue) {
      console.log("[useRedirectIfAuthenticated] User authenticated, redirecting to home");
      router.replace("/(tabs)");
    }
  }, [isAuthenticatedValue]);

  return !isAuthenticatedValue;
};
