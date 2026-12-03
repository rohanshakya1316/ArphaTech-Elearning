import { logout as logoutAPI } from "@/api/auth";
import { AUTH_EVENTS, broadcastAuthEvent } from "@/helpers/authChannel";
import { create } from "zustand";
import { getCookie } from "@/helpers/cookie";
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
      // Authentication data
      signupToken: null,
      otpVerified: false,

      accessToken: null,
      refreshToken: null,
      sessionId: null,
      isLoggingOut: false,

      user: null,
      profileCompleted: false,

      // Current authentication state
      authState: AUTH_STATES.GUEST,

      // For handling zustand hydration
      hasHydrated: false,

      setHasHydrated: (value) =>
        set({
          hasHydrated: value,
        }),

      // Set signup information
      setSignupData: ({ signupToken, user }) =>
        set((state) => {
          const newState = {
            ...state,
            signupToken,
            sessionId: null,
            otpVerified: false,
            user,
            accessToken: null,
            refreshToken: null,
            profileCompleted: false,
          };

          return {
            ...newState,
            authState: getAuthState(newState),
          };
        }),

      // Mark OTP as verified
      verifyOTP: () =>
        set((state) => {
          const newState = {
            ...state,
            otpVerified: true,
          };

          return {
            ...newState,
            authState: getAuthState(newState),
          };
        }),

      // Update existing user information
      setUser: (user) =>
        set((state) => {
          const newState = {
            ...state,
            user,
            profileCompleted:
              typeof user?.profile_completed === "boolean"
                ? user.profile_completed
                : state.profileCompleted,
          };

          return {
            ...newState,
            authState: getAuthState(newState),
          };
        }),

      // Complete registration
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
            sessionId: crypto.randomUUID(),
            isLoggingOut: false,
            refreshToken,
            user: data.user,
            profileCompleted: true,
            signupToken: null,
            otpVerified: false,
          };

          return {
            ...newState,
            authState: getAuthState(newState),
          };
        });

        // Notify other tabs about successful login
        broadcastAuthEvent(AUTH_EVENTS.LOGIN);
      },

      // Clear local authentication state only
      clearAuth: () =>
        set({
          signupToken: null,
          otpVerified: false,
          accessToken: null,
          refreshToken: null,
          sessionId: null,
          isLoggingOut: false,
          user: null,
          profileCompleted: false,
          authState: AUTH_STATES.GUEST,
        }),

      logout: async () => {
        const { refreshToken, sessionId } = get();
        set({ isLoggingOut: true });

        let message = "Logged out successfully.";

        try {
          const response = await logoutAPI(refreshToken);

          message = response?.data?.message || message;
        } catch (error) {
          // * The local session must always be cleared, even when the server
          // * call fails (offline, expired token, ...), so no success toast
          // * should be shown in that case.
          console.error("Failed to notify server during logout:", error);

          message = null;
        } finally {
          // Clear current tab
          if (get().sessionId === sessionId) {
            get().clearAuth();
            // Notify other tabs
            broadcastAuthEvent(AUTH_EVENTS.LOGOUT);
          }
        }

        return message;
      },
    }),

    {
      name: "auth-storage",

      storage: createJSONStorage(() => localStorage),

      // Persist only the required state
      partialize: (state) => ({
        // signupToken: state.signupToken,
        otpVerified: state.otpVerified,

        accessToken: state.accessToken,
        refreshToken: state.refreshToken,
        sessionId: state.sessionId,

        user: state.user,
        profileCompleted: state.profileCompleted,

        authState: state.authState,
      }),

      onRehydrateStorage: () => (state) => {
        if (state) {
          state.signupToken =
            typeof document !== "undefined" ? getCookie("signUpToken") : null;
          state.authState = getAuthState(state);
        }
        state?.setHasHydrated(true);
      },
    },
  ),
);
