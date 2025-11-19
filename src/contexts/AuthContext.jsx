import { createContext, useContext, useState, useEffect } from "react";
import { jwtDecode } from "jwt-decode";
import client from "../api/client";

const AuthContext = createContext(null);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [domain, setDomain] = useState(null);

  // Get domain from current location
  useEffect(() => {
    const hostname = window.location.hostname;
    let detectedDomain;
    
    if (hostname.includes("replio.ir")) {
      detectedDomain = "replio.ir";
    } else if (hostname.includes("socialconverse.com")) {
      detectedDomain = "socialconverse.com";
    } else {
      // For localhost or unknown domains, check localStorage or default based on context
      detectedDomain = localStorage.getItem("domain") || "socialconverse.com";
    }
    
    setDomain(detectedDomain);
    localStorage.setItem("domain", detectedDomain);
  }, []);

  // Check if user is authenticated on mount
  useEffect(() => {
    const checkAuth = async () => {
      const token = localStorage.getItem("access_token");
      if (token) {
        try {
          // Decode token to get user info
          const decoded = jwtDecode(token);

          // Fetch user profile
          const response = await client.get("/auth/profile/");
          setUser(response.data);
        } catch (error) {
          // Token invalid, clear it
          localStorage.removeItem("access_token");
          localStorage.removeItem("refresh_token");
          setUser(null);
        }
      }
      setLoading(false);
    };

    checkAuth();
  }, []);

  const login = async (email, password) => {
    try {
      const response = await client.post("/auth/login/", { email, password });
      const { access, refresh, login_domain } = response.data;

      localStorage.setItem("access_token", access);
      localStorage.setItem("refresh_token", refresh);

      if (login_domain) {
        setDomain(login_domain);
        localStorage.setItem("domain", login_domain);
      }

      // Fetch user profile
      const profileResponse = await client.get("/auth/profile/");
      setUser(profileResponse.data);

      return { success: true };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.detail || error.message || "Login failed",
      };
    }
  };

  const register = async (userData) => {
    try {
      const response = await client.post("/auth/register/", userData);
      const { tokens, login_domain } = response.data;

      localStorage.setItem("access_token", tokens.access);
      localStorage.setItem("refresh_token", tokens.refresh);

      if (login_domain) {
        setDomain(login_domain);
        localStorage.setItem("domain", login_domain);
      }

      setUser(response.data.user);

      return { success: true };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data || error.message || "Registration failed",
      };
    }
  };

  const logout = async () => {
    try {
      const refreshToken = localStorage.getItem("refresh_token");
      if (refreshToken) {
        await client.post("/auth/logout/", { refresh: refreshToken });
      }
    } catch (error) {
      console.error("Logout error:", error);
    } finally {
      localStorage.removeItem("access_token");
      localStorage.removeItem("refresh_token");
      setUser(null);
    }
  };

  const updateProfile = async (userData) => {
    try {
      const response = await client.patch("/auth/profile/", userData);
      setUser(response.data);
      return { success: true };
    } catch (error) {
      return {
        success: false,
        error: error.response?.data || error.message || "Update failed",
      };
    }
  };

  const value = {
    user,
    loading,
    domain,
    login,
    register,
    logout,
    updateProfile,
    isAuthenticated: !!user,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
