import api from "./api";

export const authService = {
  register: async (userData) => {
    const response = await api.post("/api/auth/register", userData);
    return response.data;
  },

  login: async (credentials) => {
    const response = await api.post("/api/auth/login", credentials);
    return response.data;
  },

  getMe: async () => {
    const response = await api.get("/api/auth/me");
    return response.data;
  },

  logout: async () => {
    try {
      await api.post("/api/auth/logout");
    } catch (e) {
      // Ignore network errors on logout
    }
    localStorage.removeItem("codearena_token");
    localStorage.removeItem("codearena_user");
  }
};
