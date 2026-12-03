import config from "@/config/config";
import { AUTH_EVENTS, broadcastAuthEvent } from "@/helpers/authChannel";
import { useAuthStore } from "@/stores/authStore";
import axios from "axios";

const api = axios.create({ baseURL: config.apiUrl });
const refreshApi = axios.create({ baseURL: config.apiUrl });

const REFRESH_BUFFER_SECONDS = 60;

let pendingRefresh = null;

const isCurrentSession = (request) => {
  const state = useAuthStore.getState();

  return (
    (!state.isLoggingOut || request._logout) &&
    request._authSession === state.sessionId
  );
};

const clearRejectedSession = (request) => {
  if (!request._authSession || !isCurrentSession(request)) return;

  useAuthStore.getState().clearAuth();
  broadcastAuthEvent(AUTH_EVENTS.LOGOUT);
};

const isTokenExpiringSoon = (token) => {
  try {
    const payload = token.split(".")[1];

    if (!payload) return false;

    const normalized = payload.replace(/-/g, "+").replace(/_/g, "/");

    const decoded = JSON.parse(atob(normalized));

    if (!decoded.exp) return false;

    return decoded.exp * 1000 <= Date.now() + REFRESH_BUFFER_SECONDS * 1000;
  } catch {
    return false;
  }
};

const refreshAccessToken = async (request) => {
  const state = useAuthStore.getState();

  const sessionId = request._authSession;
  const refreshToken = state.refreshToken;

  if (!refreshToken || !isCurrentSession(request)) {
    throw new axios.CanceledError("Authentication session changed.");
  }

  if (
    !pendingRefresh ||
    pendingRefresh.sessionId !== sessionId ||
    pendingRefresh.token !== refreshToken
  ) {
    const attempt = {
      sessionId,
      token: refreshToken,
    };

    attempt.promise = (async () => {
      try {
        const { data } = await refreshApi.post("/api/v1/auth/token/refresh/", {
          refresh: refreshToken,
        });

        const currentState = useAuthStore.getState();

        if (
          !isCurrentSession(request) ||
          currentState.refreshToken !== refreshToken
        ) {
          throw new axios.CanceledError("Authentication session changed.");
        }

        if (!data.access) {
          throw new Error("Refresh response did not contain an access token.");
        }

        useAuthStore.getState().updateTokens({
          access: data.access,
          refresh: data.refresh,
        });

        return data.access;
      } catch (error) {
        if ([400, 401, 403].includes(error.response?.status)) {
          clearRejectedSession(request);
        }

        throw error;
      } finally {
        if (pendingRefresh === attempt) {
          pendingRefresh = null;
        }
      }
    })();

    pendingRefresh = attempt;
  }

  return pendingRefresh.promise;
};

api.interceptors.request.use(async (request) => {
  const state = useAuthStore.getState();

  if (request._retry && !isCurrentSession(request)) {
    throw new axios.CanceledError("Authentication session changed.");
  }

  request._authSession = state.sessionId;
  request._accessToken = state.accessToken;

  if (request._logout) {
    request.data = {
      refresh: state.refreshToken,
    };
  }

  if (
    state.accessToken &&
    state.refreshToken &&
    !request._logout &&
    isTokenExpiringSoon(state.accessToken)
  ) {
    await refreshAccessToken(request);
  }

  if (!isCurrentSession(request)) {
    throw new axios.CanceledError("Authentication session changed.");
  }

  const latestState = useAuthStore.getState();

  request.headers = request.headers || {};

  if (latestState.accessToken) {
    request.headers.Authorization = `Bearer ${latestState.accessToken}`;
  } else {
    delete request.headers.Authorization;
  }

  return request;
});

api.interceptors.response.use(
  (response) => response,

  async (error) => {
    const request = error.config;

    if (
      error.response?.status !== 401 ||
      !request ||
      !isCurrentSession(request)
    ) {
      throw error;
    }

    const state = useAuthStore.getState();

    if (request._retry || !state.refreshToken) {
      clearRejectedSession(request);
      throw error;
    }

    request._retry = true;

    if (state.accessToken && state.accessToken !== request._accessToken) {
      return api(request);
    }

    try {
      await refreshAccessToken(request);
    } catch (refreshError) {
      throw refreshError;
    }

    if (!isCurrentSession(request)) {
      throw new axios.CanceledError("Authentication session changed.");
    }

    return api(request);
  },
);

export default api;
