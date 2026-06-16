import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import axios from "axios";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;
const TOKEN_KEY = "aurora_token";

const AuthContext = createContext({
  user: null,
  status: "loading", // loading | authed | guest
  login: async () => {},
  register: async () => {},
  logout: () => {},
  refresh: async () => {},
});

export const useAuth = () => useContext(AuthContext);

export function formatApiError(err) {
  const detail = err?.response?.data?.detail;
  if (detail == null) return err?.message || "Something went wrong.";
  if (typeof detail === "string") return detail;
  if (Array.isArray(detail)) {
    return detail
      .map((e) => (e && typeof e.msg === "string" ? e.msg : JSON.stringify(e)))
      .filter(Boolean)
      .join(" · ");
  }
  if (detail && typeof detail.msg === "string") return detail.msg;
  return String(detail);
}

// Attach Authorization header on every axios request (any baseURL)
axios.interceptors.request.use((cfg) => {
  const t = localStorage.getItem(TOKEN_KEY);
  if (t && !cfg.headers?.Authorization) {
    cfg.headers = cfg.headers || {};
    cfg.headers.Authorization = `Bearer ${t}`;
  }
  return cfg;
});

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [status, setStatus] = useState("loading");

  const refresh = useCallback(() => {
    const t = localStorage.getItem(TOKEN_KEY);
    if (!t) {
      setUser(null);
      setStatus("guest");
      return Promise.resolve();
    }
    return axios.get(`${API}/auth/me`)
      .then(({ data }) => {
        setUser(data);
        setStatus("authed");
      })
      .catch(() => {
        localStorage.removeItem(TOKEN_KEY);
        setUser(null);
        setStatus("guest");
      });
  }, []);

  useEffect(() => { refresh(); }, [refresh]);

  function login(email, password) {
    return axios.post(`${API}/auth/login`, { email, password }).then(({ data }) => {
      localStorage.setItem(TOKEN_KEY, data.access_token);
      setUser(data.user);
      setStatus("authed");
      return data.user;
    });
  }

  function register(payload) {
    return axios.post(`${API}/auth/register`, payload).then(({ data }) => {
      localStorage.setItem(TOKEN_KEY, data.access_token);
      setUser(data.user);
      setStatus("authed");
      return data.user;
    });
  }

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    setUser(null);
    setStatus("guest");
  }, []);

  return (
    <AuthContext.Provider value={{ user, status, login, register, logout, refresh }}>
      {children}
    </AuthContext.Provider>
  );
}
