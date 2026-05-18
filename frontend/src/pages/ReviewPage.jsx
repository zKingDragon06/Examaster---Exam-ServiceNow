import { useNavigate } from "react-router-dom";
import { useExamStore } from "../store/examStore";
import { submitAttempt } from "../utils/api";
import { useState } from "react";
import clsx from "clsx";

export default function ReviewPage() {
  const navigate = useNavigate();
  const {
    questions, answers, flagged,
    attemptId, examCode, setResults, goTo,
  } = useExamStore();
  const [submitting, setSubmitting] = useState(false);

  if (!questions.length) {
    navigate("/");
    return null;
  }

  const unanswered = questions.filter((q) => !answers[q.id]);
  const answered = questions.filter((q) => !!answers[q.id]);
  const flaggedQ = questions.filter((q) => flagged.has(q.id));

  const handleSubmit = async () => {
    setSubmitting(true);
    try {
      const payload = {
        answers: questions.map((q) => ({
          questionId: q.id,
          selectedLetter: answers[q.id] ?? null,
          flagged: flagged.has(q.id),
        })),
        timeSpent: Math.round((Date.now() - useExamStore.getState().startedAt) / 1000),
      };
      const results = await submitAttempt(attemptId, payload);
      setResults(results);
      navigate("/results");
    } catch (e) {
      alert("Failed to submit. Please retry.");
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-sn-navy">
      {/* Header */}
      <header className="bg-sn-dark border-b border-sn-border px-6 h-14 flex items-center gap-4">
        <button onClick={() => navigate("/exam")} className="btn-ghost text-xs">
          ← Back to Exam
        </button>
        <span className="font-display font-semibold text-white ml-2">Review Your Answers</span>
      </header>

      <main className="max-w-3xl mx-auto px-6 py-10 animate-fade-in">
        {/* Summary cards */}
        <div className="grid grid-cols-3 gap-4 mb-8">
          <SummaryCard label="Answered" value={answered.length} total={questions.length} color="sn-accent" />
          <SummaryCard label="Unanswered" value={unanswered.length} total={questions.length} color="red-400" />
          <SummaryCard label="Flagged" value={flaggedQ.length} total={questions.length} color="yellow-400" />
        </div>

        {/* Unanswered warning */}
        {unanswered.length > 0 && (
          <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm mb-6 flex items-start gap-3">
            <span className="text-lg shrink-0">⚠️</span>
            <div>
              <div className="font-semibold mb-1">
                {unanswered.length} question{unanswered.length > 1 ? "s" : ""} unanswered
              </div>
              <div className="text-red-400/80 text-xs">
                Unanswered questions will be marked as incorrect.
              </div>
            </div>
          </div>
        )}

        {/* Flagged for review */}
        {flaggedQ.length > 0 && (
          <div className="mb-6">
            <h3 className="text-sn-muted text-xs uppercase tracking-widest font-medium mb-3">
              🚩 Flagged for Review ({flaggedQ.length})
            </h3>
            <div className="flex flex-wrap gap-2">
              {flaggedQ.map((q, i) => (
                <button
                  key={q.id}
                  onClick={() => { goTo(questions.indexOf(q)); navigate("/exam"); }}
                  className="badge bg-yellow-500/10 text-yellow-400 border border-yellow-500/20 cursor-pointer hover:bg-yellow-500/20 transition-colors px-3 py-1 rounded-lg"
                >
                  Q{questions.indexOf(q) + 1}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* All questions grid */}
        <div className="card p-6 mb-8">
          <h3 className="text-sn-muted text-xs uppercase tracking-widest font-medium mb-4">
            All Questions
          </h3>
          <div className="grid grid-cols-6 sm:grid-cols-10 gap-2">
            {questions.map((q, i) => {
              const isAnswered = !!answers[q.id];
              const isFlagged = flagged.has(q.id);
              return (
                <button
                  key={q.id}
                  onClick={() => { goTo(i); navigate("/exam"); }}
                  className={clsx(
                    "aspect-square rounded-lg text-xs font-mono font-semibold flex items-center justify-center transition-all hover:scale-105",
                    isAnswered && isFlagged
                      ? "bg-yellow-500/30 text-yellow-300"
                      : isAnswered
                      ? "bg-sn-accent/20 text-sn-accent"
                      : isFlagged
                      ? "bg-yellow-500/10 text-yellow-400"
                      : "bg-sn-border text-sn-muted"
                  )}
                >
                  {i + 1}
                </button>
              );
            })}
          </div>
        </div>

        {/* Submit */}
        <div className="text-center">
          <button
            onClick={handleSubmit}
            disabled={submitting}
            className="btn-primary text-base px-12 py-4 rounded-xl shadow-sn-glow"
          >
            {submitting ? (
              <span className="inline-flex items-center gap-2">
                <span className="w-4 h-4 border-2 border-sn-navy/30 border-t-sn-navy rounded-full animate-spin" />
                Submitting…
              </span>
            ) : (
              "✓ Submit Exam"
            )}
          </button>
        </div>
      </main>
    </div>
  );
}

function SummaryCard({ label, value, total, color }) {
  return (
    <div className="card p-4 text-center">
      <div className={`text-3xl font-display font-bold text-${color}`}>{value}</div>
      <div className="text-sn-muted text-xs mt-1">{label}</div>
      <div className="text-sn-muted text-[10px] mt-0.5 font-mono">/ {total}</div>
    </div>
  );
}
