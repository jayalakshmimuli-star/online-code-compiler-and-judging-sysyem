import api from "./api";

export const contestsService = {
  getAll: async () => {
    const response = await api.get("/api/contests");
    return response;
  },

  getById: async (contestId) => {
    const response = await api.get(`/api/contests/${contestId}`);
    return response;
  },

  register: async (contestId) => {
    const response = await api.post(`/api/contests/${contestId}/register`);
    return response;
  },

  getLeaderboard: async (contestId) => {
    const response = await api.get(`/api/contests/${contestId}/leaderboard`);
    return response;
  }
};
