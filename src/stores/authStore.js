import { logout as logoutAPI } from "@/api/auth";
import { AUTH_EVENTS, broadcastAuthEvent } from "@/helpers/authChannel";
import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

export const AUTH_STATES = {
  GUEST: "guest",
  SIGNUP_PENDING: "signup_pending",
  OTP_VERIFIED: "otp_verified",
  AUTHENTICATED: "authenticated",
};

const getAuthState = (state) => {
  if (state.accessToken && state.profileCompleted) {
    return AUTH_STATES.AUTHENTICATED;
  }

  if (state.signupToken && state.otpVerified) {
    return AUTH_STATES.OTP_VERIFIED;
  }

  if (state.signupToken) {
    return AUTH_STATES.SIGNUP_PENDING;
  }

  return AUTH_STATES.GUEST;
};

export const useAuthStore = create(
  persist(
    (set, get) => ({
      signupToken: null,
      otpVerified: false,

      accessToken: null,
      refreshToken: null,
      sessionId: null,

      user: null,
      profileCompleted: false,

      authState: AUTH_STATES.GUEST,
      hasHydrated: false,
      isLoggingOut: false,

      setHasHydrated: (value) => {
        set({ hasHydrated: value });
      },

      setSignupData: ({ signupToken, user = null }) => {
        if (!signupToken) {
          throw new Error("Signup token is required.");
        }

        set((state) => {
          const newState = {
            ...state,
            signupToken,
            otpVerified: false,
            accessToken: null,
            refreshToken: null,
            sessionId: null,
            user,
            profileCompleted: false,
            isLoggingOut: false,
          };

          return {
            ...newState,
            authState: getAuthState(newState),
          };
        });
      },

      setSignupToken: (signupToken) => {
        set((state) => {
          const newState = {
            ...state,
            signupToken: signupToken || null,
          };

          return {
            ...newState,
            authState: getAuthState(newState),
          };
        });
      },

      verifyOTP: (signupToken = null) => {
        set((state) => {
          const newState = {
            ...state,
            signupToken: signupToken || state.signupToken,
            otpVerified: true,
          };

          return {
            ...newState,
            authState: getAuthState(newState),
          };
        });
      },

      setUser: (user) => {
        set((state) => {
          const newState = {
            ...state,
            user,
          };

          return {
            ...newState,
            authState: getAuthState(newState),
          };
        });
      },

      setAuthenticated: (data) => {
        const accessToken = data.access || data.accessToken;
        const refreshToken = data.refresh || data.refreshToken;

        if (!accessToken || !refreshToken || !data.user) {
          throw new Error(
            "Invalid authentication response. Please try logging in again.",
          );
        }

        set((state) => {
          const newState = {
            ...state,
            accessToken,
            refreshToken,
            sessionId: crypto.randomUUID(),
            user: data.user,
            profileCompleted: true,
            signupToken: null,
            otpVerified: false,
            isLoggingOut: false,
          };

          return {
            ...newState,
            authState: getAuthState(newState),
          };
        });

        broadcastAuthEvent(AUTH_EVENTS.LOGIN);
      },

      updateTokens: ({ access, refresh }) => {
        set((state) => {
          const newState = {
            ...state,
            accessToken: access || state.accessToken,
            refreshToken: refresh || state.refreshToken,
          };

          return {
            ...newState,
            authState: getAuthState(newState),
          };
        });
      },

      clearAuth: () => {
        set({
          signupToken: null,
          otpVerified: false,
          accessToken: null,
          refreshToken: null,
          sessionId: null,
          user: null,
          profileCompleted: false,
          isLoggingOut: false,
          authState: AUTH_STATES.GUEST,
        });
      },

      logout: async () => {
        const { refreshToken, sessionId } = get();

        if (!sessionId) {
          get().clearAuth();
          return "Logged out successfully.";
        }

        set({ isLoggingOut: true });

        let message = "Logged out successfully.";

        try {
          const response = await logoutAPI(refreshToken);
          message = response?.data?.message || message;
        } catch (error) {
          console.error("Failed to notify server during logout:", error);
          message = null;
        } finally {
          if (get().sessionId === sessionId) {
            get().clearAuth();
            broadcastAuthEvent(AUTH_EVENTS.LOGOUT);
          }
        }

        return message;
      },
    }),

    {
      name: "auth-storage",

      storage: createJSONStorage(() => localStorage),

      partialize: (state) => ({
        signupToken: state.signupToken,
        otpVerified: state.otpVerified,
        accessToken: state.accessToken,
        refreshToken: state.refreshToken,
        sessionId: state.sessionId,
        user: state.user,
        profileCompleted: state.profileCompleted,
        authState: state.authState,
      }),

      onRehydrateStorage: () => (state, error) => {
        if (error) {
          console.error("Authentication hydration failed:", error);
        }

        if (state) {
          state.authState = getAuthState(state);
        }

        state?.setHasHydrated(true);
      },
    },
  ),
);
