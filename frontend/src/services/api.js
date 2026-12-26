import axios from "axios";
import { API_BASE_URL } from "../constants/apiConfig";
import { clearSession, getToken } from "./session";

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

api.interceptors.request.use((config) => {
  const token = getToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Every rejected call has a readable error.message, error.status and
// error.signInRequired. A token the API no longer accepts ends the session.
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const apiMessage = error.response?.data?.error;

    // A 403 can also mean "not your review", which must not end the session.
    error.signInRequired =
      status === 401 || (status === 403 && apiMessage === "Please sign in");

    if (error.signInRequired) {
      const sentToken = error.config?.headers?.Authorization;
      if (sentToken && sentToken === `Bearer ${getToken()}`) {
        clearSession();
      }
    }

    error.status = status;
    error.message = error.response
      ? apiMessage || "Something went wrong. Please try again."
      : "Could not reach the server. Check your connection and try again.";
    return Promise.reject(error);
  }
);

export default api;
