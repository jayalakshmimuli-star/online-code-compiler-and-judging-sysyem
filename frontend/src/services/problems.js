import api from "./api";

export const problemsService = {
  getProblems: async (params = {}) => {
    const response = await api.get("/api/problems", { params });
    return response.data;
  },

  getProblemDetail: async (problemId) => {
    const response = await api.get(`/api/problems/${problemId}`);
    return response.data;
  },

  getDailyChallenge: async () => {
    const response = await api.get("/api/problems/daily");
    return response.data;
  },

  getTopics: async () => {
    const response = await api.get("/api/problems/topics");
    return response.data;
  }
};
