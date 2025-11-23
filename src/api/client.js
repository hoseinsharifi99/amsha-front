import axios from "axios";
import { notification } from "antd";
import i18n from "../i18n/config";

// Determine if we're in Persian mode (for local dev)
const isPersianMode = () => {
  const hostname = window.location.hostname;
  const domain = localStorage.getItem("domain");

  // If hostname is replio.ir, definitely Persian
  if (hostname.includes("replio.ir")) {
    return true;
  }

  // If domain is explicitly set in localStorage, use that
  if (domain) {
    return domain === "replio.ir";
  }

  // For localhost/local development, default to Persian mode
  // (change this to false if you want English as default)
  if (hostname === "localhost" || hostname === "127.0.0.1") {
    return true; // Default to Persian for local dev
  }

  return false;
};

// Extract root domain from hostname (removes www. and subdomains)
const getRootDomain = (hostname) => {
  // Remove port if present
  const host = hostname.split(":")[0];

  // Remove www. prefix if present
  const withoutWww = host.replace(/^www\./, "");

  // Extract root domain (last two parts: domain.tld)
  // Handles cases like: example.com, example.co.uk, etc.
  const parts = withoutWww.split(".");
  if (parts.length >= 2) {
    // Take last two parts for most cases (e.g., example.com)
    // For cases like example.co.uk, this will still work correctly
    return parts.slice(-2).join(".");
  }

  return withoutWww;
};

// Get API base URL - dynamically generate based on current domain
const getApiBaseUrl = () => {
  if (import.meta.env.VITE_API_BASE_URL) {
    return import.meta.env.VITE_API_BASE_URL;
  }

  // Production API endpoint - dynamically generate services URL from current domain
  if (
    window.location.hostname !== "localhost" &&
    window.location.hostname !== "127.0.0.1"
  ) {
    const rootDomain = getRootDomain(window.location.hostname);
    return `https://services.${rootDomain}/api/v1`;
  }

  // Development - same backend port for both languages
  return "http://localhost:8000/api/v1";
};

// Create axios instance
const client = axios.create({
  baseURL: getApiBaseUrl(),
  headers: {
    "Content-Type": "application/json",
  },
});

// Get domain from current window location
const getCurrentDomain = () => {
  const hostname = window.location.hostname;

  // Check hostname first
  if (hostname.includes("replio.ir")) {
    return "replio.ir";
  } else if (hostname.includes("socialconverse.com")) {
    return "socialconverse.com";
  }

  // Check localStorage for explicit domain setting
  const storedDomain = localStorage.getItem("domain");
  if (storedDomain) {
    return storedDomain;
  }

  // For localhost, default based on Persian mode detection
  // This ensures consistency with isPersianMode()
  return isPersianMode() ? "replio.ir" : "socialconverse.com";
};

// Request interceptor - add JWT token, domain header, and language header
client.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("access_token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    // Add domain header - backend uses this to determine language
    const domain = getCurrentDomain();
    config.headers["X-Domain"] = domain;

    // Add language header for services.socialconverse.com API
    const isPersian = isPersianMode();
    config.headers["X-Language"] = isPersian ? "fa" : "en";

    // If data is FormData, don't set Content-Type - let browser set it with boundary
    if (config.data instanceof FormData) {
      delete config.headers["Content-Type"];
    }

    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor - handle token refresh and show error notifications
client.interceptors.response.use(
  (response) => {
    return response;
  },
  async (error) => {
    const originalRequest = error.config;

    // If 401 and not already retrying, try to refresh tokenonFinish
    if (error.response?.status === 401 && !originalRequest._retry ) {
      originalRequest._retry = true;

      try {
        const refreshToken = localStorage.getItem("refresh_token");
        if (!refreshToken) {
          // No refresh token, redirect to login
          localStorage.removeItem("access_token");
          localStorage.removeItem("refresh_token");
          if(window.location.pathname !== "/login") {
          window.location.href = "/login";
          }
          return Promise.reject(error);
        }

        // Try to refresh token
        const response = await axios.post(
          `${getApiBaseUrl()}/auth/token/refresh/`,
          {
            refresh: refreshToken,
          }
        );

        const { access, refresh } = response.data;
        localStorage.setItem("access_token", access);
        if (refresh) {
          localStorage.setItem("refresh_token", refresh);
        }

        // Retry original request with new token
        originalRequest.headers.Authorization = `Bearer ${access}`;
        return client(originalRequest);
      } catch (refreshError) {
        // Refresh failed, redirect to login
        localStorage.removeItem("access_token");
        localStorage.removeItem("refresh_token");
        window.location.href = "/login";
        return Promise.reject(refreshError);
      }
    }

    // Show error notification for backend errors (except 401 which is handled above)
    if (error.response && error.response.status !== 401) {
      const errorMessage =
        error.response?.data?.error ||
        error.response?.data?.message ||
        error.response?.data?.detail ||
        (typeof error.response?.data === "string"
          ? error.response.data
          : null) ||
        `Error ${error.response.status}: ${error.response.statusText}`;

      notification.error({
        message: i18n.t("messages.error.somethingWentWrong"),
        description: errorMessage,
        placement: "topRight",
        duration: 0, // Don't auto-close, user must click X
        closable: true,
      });
    } else if (!error.response) {
      // Network error or no response
      notification.error({
        message: i18n.t("messages.error.networkError"),
        description: i18n.t("messages.error.networkError"),
        placement: "topRight",
        duration: 0,
        closable: true,
      });
    }

    return Promise.reject(error);
  }
);

export default client;
