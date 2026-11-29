import config from "@/config/config";
import { AUTH_EVENTS, broadcastAuthEvent } from "@/helpers/authChannel";
import { useAuthStore } from "@/stores/authStore";
import axios from "axios";

const api = axios.create({ baseURL: config.apiUrl });
const refreshApi = axios.create({ baseURL: config.apiUrl });
let pendingRefresh = null;

const isCurrentSession = (request) => {
  const state = useAuthStore.getState();
  return (!state.isLoggingOut || request._logout) && request._authSession === state.sessionId;
};

const clearRejectedSession = (request) => {
  if (!isCurrentSession(request)) return;
  useAuthStore.getState().clearAuth();
  broadcastAuthEvent(AUTH_EVENTS.LOGOUT);
};

api.interceptors.request.use((request) => {
  const state = useAuthStore.getState();
  // Preserve the originating session when retrying a request.
  if (request._retry && !isCurrentSession(request)) {
    throw new axios.CanceledError("Authentication session changed.");
  }
  request._authSession = state.sessionId;
  request._accessToken = state.accessToken;
  if (request._logout) {
    // A retry must revoke the latest refresh token after rotation.
    request.data = JSON.stringify({ refresh: state.refreshToken });
  }
  if (state.accessToken) {
    request.headers.Authorization = `Bearer ${state.accessToken}`;
  } else {
    delete request.headers.Authorization;
  }
  return request;
});

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const request = error.config;
    if (error.response?.status !== 401 || !request || !isCurrentSession(request)) {
      throw error;
    }

    const state = useAuthStore.getState();
    if (request._retry || !state.refreshToken) {
      clearRejectedSession(request);
      throw error;
    }
    request._retry = true;

    // A different request may already have refreshed this access token.
    if (state.accessToken && state.accessToken !== request._accessToken) {
      return api(request);
    }

    const refreshToken = state.refreshToken;
    const sessionId = state.sessionId;
    if (!pendingRefresh || pendingRefresh.sessionId !== sessionId || pendingRefresh.token !== refreshToken) {
      const attempt = { sessionId, token: refreshToken };
      attempt.promise = (async () => {
        try {
          const { data } = await refreshApi.post("/api/v1/auth/token/refresh/", { refresh: refreshToken });
          if (!isCurrentSession(request) || useAuthStore.getState().refreshToken !== refreshToken) {
            throw new axios.CanceledError("Authentication session changed.");
          }
          if (!data.access) throw new Error("Refresh response did not contain an access token.");
          useAuthStore.setState({
            accessToken: data.access,
            ...(data.refresh ? { refreshToken: data.refresh } : {}),
          });
        } catch (refreshError) {
          // Network errors and server outages must not destroy a valid session.
          if ([400, 401, 403].includes(refreshError.response?.status)) {
            clearRejectedSession(request);
          }
          throw refreshError;
        } finally {
          if (pendingRefresh === attempt) pendingRefresh = null;
        }
      })();
      pendingRefresh = attempt;
    }

    await pendingRefresh.promise;
    if (!isCurrentSession(request)) {
      throw new axios.CanceledError("Authentication session changed.");
    }
    return api(request);
  },
);

export default api;
