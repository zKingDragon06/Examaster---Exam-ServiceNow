import { useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { useExamStore } from "../store/examStore";
import { submitAttempt } from "../utils/api";
import { useTimer } from "../hooks/useTimer";
import ExamHeader from "../components/exam/ExamHeader";
import QuestionPanel from "../components/exam/QuestionPanel";
import Sidebar from "../components/exam/Sidebar";
import clsx from "clsx";

export default function ExamPage() {
  const navigate = useNavigate();
  const {
    questions, currentIndex, answers, flagged,
    attemptId, examCode, examName, timeLimit,
    startedAt, isSubmitted,
    next, prev, goTo, setAnswer, toggleFlag, setResults,
  } = useExamStore();

  // Redirect if no active exam
  useEffect(() => {
    if (!questions.length || isSubmitted) navigate("/");
  }, []);

  const handleExpire = useCallback(() => handleSubmit(true), [answers, flagged]);

  const timer = useTimer(timeLimit * 60, handleExpire);

  useEffect(() => {
    if (startedAt) timer.start();
  }, [startedAt]);

  const handleSubmit = async (autoSubmit = false) => {
    if (!autoSubmit) {
      const answeredCount = Object.keys(answers).length;
      if (answeredCount < questions.length) {
        const ok = window.confirm(
          `You have answered ${answeredCount}/${questions.length} questions. Submit anyway?`
        );
        if (!ok) return;
      }
    }

    timer.pause();

    const payload = {
      answers: questions.map((q) => ({
        questionId: q.id,
        selectedLetter: answers[q.id] ?? null,
        flagged: flagged.has(q.id),
      })),
      timeSpent: timer.elapsed,
    };

    try {
      const results = await submitAttempt(attemptId, payload);
      setResults(results);
      navigate("/results");
    } catch (e) {
      alert("Error submitting exam. Please try again.");
    }
  };

  if (!questions.length) return null;

  const question = questions[currentIndex];

  return (
    <div className="min-h-screen bg-sn-navy flex flex-col">
      <ExamHeader
        examCode={examCode}
        examName={examName}
        timer={timer}
        answered={Object.keys(answers).length}
        total={questions.length}
        onSubmit={() => handleSubmit(false)}
      />

      <div className="flex flex-1 overflow-hidden">
        {/* Main question area */}
        <main className="flex-1 overflow-y-auto">
          <div className="max-w-3xl mx-auto px-6 py-8 animate-fade-in">
            <QuestionPanel
              question={question}
              index={currentIndex}
              total={questions.length}
              selectedLetter={answers[question.id] ?? null}
              isFlagged={flagged.has(question.id)}
              onAnswer={(letter) => setAnswer(question.id, letter)}
              onFlag={() => toggleFlag(question.id)}
            />

            {/* Navigation */}
            <div className="flex items-center justify-between mt-8">
              <button
                onClick={prev}
                disabled={currentIndex === 0}
                className="btn-secondary"
              >
                ← Back
              </button>

              <span className="text-sn-muted text-sm font-mono">
                {currentIndex + 1} / {questions.length}
              </span>

              {currentIndex < questions.length - 1 ? (
                <button onClick={next} className="btn-primary">
                  Next →
                </button>
              ) : (
                <button
                  onClick={() => navigate("/review")}
                  className="btn-primary"
                >
                  Review & Submit →
                </button>
              )}
            </div>
          </div>
        </main>

        {/* Sidebar */}
        <Sidebar
          questions={questions}
          answers={answers}
          flagged={flagged}
          currentIndex={currentIndex}
          onNavigate={goTo}
        />
      </div>
    </div>
  );
}
