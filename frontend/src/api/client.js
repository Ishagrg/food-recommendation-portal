import axios from "axios";

const TOKEN_KEY = "token";

export const getToken = () => localStorage.getItem(TOKEN_KEY);
export const saveToken = (token) => localStorage.setItem(TOKEN_KEY, token);
export const removeToken = () => localStorage.removeItem(TOKEN_KEY);

const api = axios.create({ baseURL: import.meta.env.VITE_API_URL ?? "http://localhost:4100/api" });

// Send the login token with every request.
api.interceptors.request.use((config) => {
  const token = getToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// If the backend no longer accepts the token, go back to the login page.
api.interceptors.response.use(null, (error) => {
  if (error.response?.status === 401 && getToken()) {
    removeToken();
    window.location.assign("/login");
  }
  return Promise.reject(error);
});

export function errorText(error) {
  return error.response?.data?.message ?? "We could not reach the server. Check your connection and try again.";
}

export default api;
