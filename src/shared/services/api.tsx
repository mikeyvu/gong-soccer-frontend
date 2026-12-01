import axios from "axios";

let _getToken: (() => string | null) | null = null;
let _onUnauthorized: (() => void) | null = null;

export function setTokenGetter(fn: () => string | null): void {
  _getToken = fn;
}

/** Called when a signed-in request gets 401 (expired or invalid token). */
export function setUnauthorizedHandler(fn: () => void): void {
  _onUnauthorized = fn;
}

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
});

api.interceptors.request.use((config) => {
  const token = _getToken?.();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  // Let axios/the browser set multipart/form-data + boundary automatically;
  // only force JSON when the body isn't FormData.
  if (!(config.data instanceof FormData)) {
    config.headers["Content-Type"] = "application/json";
  }
  return config;
});

// An expired or invalid token gets 401. Sign the user out so they log in again, except on
// /auth/* calls (a wrong password is not an expired session) and requests sent without a token.
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const config = error?.config;
    const isAuthCall = typeof config?.url === "string" && config.url.startsWith("/auth/");
    if (error?.response?.status === 401 && !isAuthCall && config?.headers?.Authorization) {
      _onUnauthorized?.();
    }
    return Promise.reject(error);
  }
);

export default api;
