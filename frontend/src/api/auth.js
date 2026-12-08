import { apiRequest } from "./client.js";

export const register = (data) =>
  apiRequest("/auth/register", { method: "POST", body: data });

export const login = (data) =>
  apiRequest("/auth/login", { method: "POST", body: data });

export const getMe = signal => apiRequest("/auth/me", { signal });

export const logout = () => apiRequest("/auth/logout", { method: "POST" });
