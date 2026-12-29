import api from "./api";

export const dashboardService = {
  getOverview: async () => {
    const response = await api.get("/api/dashboard/overview");
    return response.data;
  },

  getStats: async () => {
    const response = await api.get("/api/dashboard/stats");
    return response.data;
  },

  getActivity: async () => {
    const response = await api.get("/api/dashboard/activity");
    return response.data;
  },

  getRecommendations: async () => {
    const response = await api.get("/api/dashboard/recommendations");
    return response.data;
  }
};
