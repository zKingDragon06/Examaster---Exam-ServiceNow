import { create } from "zustand";
import { persist } from "zustand/middleware";

export const useExamStore = create(
  persist(
    (set, get) => ({
      // ── Exam Session ─────────────────────────────────────────────
      questions: [],
      currentIndex: 0,
      answers: {}, // { [questionId]: selectedLetter }
      flagged: new Set(),
      attemptId: null,
      examCode: null,
      examName: null,
      timeLimit: 90, // minutes
      startedAt: null,
      isSubmitted: false,
      results: null,

      // ── Actions ──────────────────────────────────────────────────
      startExam: ({ questions, attemptId, examCode, examName, timeLimit }) =>
        set({
          questions,
          attemptId,
          examCode,
          examName,
          timeLimit,
          currentIndex: 0,
          answers: {},
          flagged: new Set(),
          startedAt: Date.now(),
          isSubmitted: false,
          results: null,
        }),

      setAnswer: (questionId, letter) =>
        set((s) => ({
          answers: { ...s.answers, [questionId]: letter },
        })),

      toggleFlag: (questionId) =>
        set((s) => {
          const f = new Set(s.flagged);
          f.has(questionId) ? f.delete(questionId) : f.add(questionId);
          return { flagged: f };
        }),

      goTo: (index) =>
        set((s) => ({
          currentIndex: Math.max(0, Math.min(index, s.questions.length - 1)),
        })),

      next: () =>
        set((s) => ({
          currentIndex: Math.min(s.currentIndex + 1, s.questions.length - 1),
        })),

      prev: () =>
        set((s) => ({
          currentIndex: Math.max(s.currentIndex - 1, 0),
        })),

      setResults: (results) => set({ results, isSubmitted: true }),

      reset: () =>
        set({
          questions: [],
          currentIndex: 0,
          answers: {},
          flagged: new Set(),
          attemptId: null,
          examCode: null,
          examName: null,
          startedAt: null,
          isSubmitted: false,
          results: null,
        }),

      // ── Computed helpers ─────────────────────────────────────────
      getAnsweredCount: () => Object.keys(get().answers).length,
      getFlaggedCount: () => get().flagged.size,

      getQuestionStatus: (questionId) => {
        const { answers, flagged } = get();
        return {
          answered: !!answers[questionId],
          flagged: flagged.has(questionId),
          selectedLetter: answers[questionId] ?? null,
        };
      },
    }),
    {
      name: "sn-exam-session",
      // Don't persist flagged Set (not serializable)
      partialize: (s) => ({
        answers: s.answers,
        currentIndex: s.currentIndex,
        attemptId: s.attemptId,
        examCode: s.examCode,
        startedAt: s.startedAt,
      }),
    }
  )
);
