import { Router } from "express";
import {
  listExams,
  listQuestions,
  getQuestion,
  importQuestions,
} from "../controllers/questionsController.js";
import {
  createAttempt,
  submitAttempt,
  getAttempt,
  listResults,
} from "../controllers/attemptsController.js";

const router = Router();

// ── Exams
router.get("/exams", listExams);

// ── Questions
router.get("/questions", listQuestions);
router.get("/questions/:id", getQuestion);
router.post("/import", importQuestions);

// ── Attempts / Exam Sessions
router.post("/attempts", createAttempt);
router.post("/attempts/:id/submit", submitAttempt);
router.get("/attempts/:id", getAttempt);

// ── Results History
router.get("/results", listResults);

export default router;
