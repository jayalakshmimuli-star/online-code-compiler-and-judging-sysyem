import api from "./api";

export const submissionsService = {
  runCode: async ({ problem_id, language, source_code, custom_input }) => {
    const response = await api.post("/api/submissions/run", {
      problem_id,
      language,
      source_code,
      custom_input
    });
    return response.data;
  },

  submitCode: async ({ problem_id, language, source_code, contest_id }) => {
    const response = await api.post("/api/submissions/submit", {
      problem_id,
      language,
      source_code,
      contest_id
    });
    return response.data;
  },

  getSubmissions: async (params = {}) => {
    const response = await api.get("/api/submissions", { params });
    return response.data;
  },

  getSubmissionDetail: async (submissionId) => {
    const response = await api.get(`/api/submissions/${submissionId}`);
    return response.data;
  }
};
