import axios from "axios";

const api = axios.create({
  baseURL: "/api",
  timeout: 10000,
  headers: { "Content-Type": "application/json" },
});

// ── Exams ─────────────────────────────────────────────────────────────────
export const fetchExams = () => api.get("/exams").then((r) => r.data);

// ── Questions ─────────────────────────────────────────────────────────────
export const fetchQuestions = (params = {}) =>
  api.get("/questions", { params }).then((r) => r.data);

export const fetchQuestion = (id) =>
  api.get(`/questions/${id}`).then((r) => r.data);

export const importQuestions = (questions) =>
  api.post("/import", { questions }).then((r) => r.data);

// ── Attempts ─────────────────────────────────────────────────────────────
export const createAttempt = (payload) =>
  api.post("/attempts", payload).then((r) => r.data);

export const submitAttempt = (attemptId, payload) =>
  api.post(`/attempts/${attemptId}/submit`, payload).then((r) => r.data);

export const fetchAttempt = (attemptId) =>
  api.get(`/attempts/${attemptId}`).then((r) => r.data);

// ── Results ───────────────────────────────────────────────────────────────
export const fetchResults = () => api.get("/results").then((r) => r.data);

export default api;
