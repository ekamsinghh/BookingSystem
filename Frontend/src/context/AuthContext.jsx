
import {
  useCallback,
  useEffect,
  useState,
} from "react";
import AuthContext from "./auth-context";
import api from "../lib/axios";

function getPayload(response) {
  return response?.data?.data ?? response?.data ?? {};
}

function getToken(payload) {
  return (
    payload?.token ||
    payload?.accessToken ||
    payload?.jwt ||
    null
  );
}

function getUser(payload) {
  return payload?.user || payload?.currentUser || null;
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const logout = useCallback(() => {
    localStorage.removeItem("pulse_token");
    setUser(null);
  }, []);

  const restoreSession = useCallback(async (signal) => {
    const token = localStorage.getItem("pulse_token");

    if (!token) {
      setUser(null);
      setLoading(false);
      return;
    }

    try {
      const response = await api.get("/auth/me", { signal });
      const payload = getPayload(response);
      const currentUser = getUser(payload) || payload;

      setUser(currentUser);
    } catch {
      if (signal?.aborted) return;

      localStorage.removeItem("pulse_token");
      setUser(null);
    } finally {
      if (!signal?.aborted) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    Promise.resolve().then(() => {
      if (!controller.signal.aborted) {
        restoreSession(controller.signal);
      }
    });

    return () => {
      controller.abort();
    };
  }, [restoreSession]);

  const login = async (credentials) => {
    const response = await api.post("/auth/login", credentials);
    const payload = getPayload(response);

    const token = getToken(payload);
    let authenticatedUser = getUser(payload);

    if (!token) {
      throw new Error("The server did not return an authentication token.");
    }

    localStorage.setItem("pulse_token", token);

    if (!authenticatedUser) {
      try {
        const userResponse = await api.get("/auth/me");
        const userPayload = getPayload(userResponse);
        authenticatedUser = getUser(userPayload) || userPayload;
      } catch (error) {
        localStorage.removeItem("pulse_token");
        throw error;
      }
    }

    setUser(authenticatedUser);
    return authenticatedUser;
  };

  const register = async (details) => {
    const response = await api.post("/auth/register", details);
    const payload = getPayload(response);

    const token = getToken(payload);
    let registeredUser = getUser(payload);

    if (!token) {
      return login({
        email: details.email,
        password: details.password,
      });
    }

    localStorage.setItem("pulse_token", token);

    if (!registeredUser) {
      try {
        const userResponse = await api.get("/auth/me");
        const userPayload = getPayload(userResponse);
        registeredUser = getUser(userPayload) || userPayload;
      } catch (error) {
        localStorage.removeItem("pulse_token");
        throw error;
      }
    }

    setUser(registeredUser);
    return registeredUser;
  };

  const value = {
    user,
    loading,
    isAuthenticated: Boolean(user),
    login,
    register,
    logout,
    restoreSession,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}
