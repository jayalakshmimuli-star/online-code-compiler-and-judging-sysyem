import api from "./api";

export const aiService = {
  explainCode: async ({ problem_id, language, source_code }) => {
    const response = await api.post("/api/ai/explain", {
      problem_id,
      language,
      source_code
    });
    return response.data;
  },

  debugCode: async ({ problem_id, language, source_code, error_message, failed_input, expected_output, actual_output }) => {
    const response = await api.post("/api/ai/debug", {
      problem_id,
      language,
      source_code,
      error_message,
      failed_input,
      expected_output,
      actual_output
    });
    return response.data;
  },

  optimizeCode: async ({ problem_id, language, source_code }) => {
    const response = await api.post("/api/ai/optimize", {
      problem_id,
      language,
      source_code
    });
    return response.data;
  },

  getHint: async ({ problem_id, hint_level = 1, current_code = "" }) => {
    const response = await api.post("/api/ai/hint", {
      problem_id,
      hint_level,
      current_code
    });
    return response.data;
  },

  analyzeComplexity: async ({ language, source_code }) => {
    const response = await api.post("/api/ai/complexity", {
      language,
      source_code
    });
    return response.data;
  }
};
