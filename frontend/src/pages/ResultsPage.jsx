import { useNavigate } from "react-router-dom";
import { useExamStore } from "../store/examStore";
import { useState } from "react";
import QuestionPanel from "../components/exam/QuestionPanel";
import clsx from "clsx";

export default function ResultsPage() {
  const navigate = useNavigate();
  const { results, examCode, examName, reset } = useExamStore();
  const [reviewIndex, setReviewIndex] = useState(null);
  const [filter, setFilter] = useState("all"); // all | wrong | flagged

  if (!results) {
    navigate("/");
    return null;
  }

  const { total, correct, scorePct, passed, passScore, timeSpent, detailed } = results;
  const wrong = total - correct;
  const minutes = Math.floor(timeSpent / 60);
  const seconds = timeSpent % 60;

  const filteredQ = detailed.filter((d) => {
    if (filter === "wrong") return !d.isCorrect;
    if (filter === "flagged") return d.flagged;
    return true;
  });

  const handleNewExam = () => {
    reset();
    navigate("/");
  };

  // Review a specific question
  if (reviewIndex !== null) {
    const d = filteredQ[reviewIndex];
    // Build a "question" object in the format QuestionPanel expects
    const qForPanel = {
      id: d.questionId,
      question_text: d.questionText,
      options: d.options.map((o) => ({
        letter: o.letter,
        text: o.text,
        is_correct: o.is_correct,
      })),
    };
    return (
      <div className="min-h-screen bg-sn-navy">
        <header className="bg-sn-dark border-b border-sn-border px-6 h-14 flex items-center gap-3">
          <button onClick={() => setReviewIndex(null)} className="btn-ghost text-xs">
            ← Back to Results
          </button>
          <span className="text-sn-muted text-sm">
            Reviewing {reviewIndex + 1} / {filteredQ.length}
          </span>
        </header>
        <main className="max-w-3xl mx-auto px-6 py-10 animate-fade-in">
          <QuestionPanel
            question={qForPanel}
            index={reviewIndex}
            total={filteredQ.length}
            selectedLetter={d.selectedLetter}
            isFlagged={d.flagged}
            onAnswer={() => {}}
            onFlag={() => {}}
            reviewMode
            correctLetter={d.correctLetter}
            explanation={d.explanation}
          />
          <div className="flex justify-between mt-8">
            <button
              onClick={() => setReviewIndex(Math.max(0, reviewIndex - 1))}
              disabled={reviewIndex === 0}
              className="btn-secondary"
            >
              ← Prev
            </button>
            <button
              onClick={() => setReviewIndex(Math.min(filteredQ.length - 1, reviewIndex + 1))}
              disabled={reviewIndex === filteredQ.length - 1}
              className="btn-primary"
            >
              Next →
            </button>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-sn-navy grid-dots">
      <main className="max-w-3xl mx-auto px-6 py-16 animate-fade-in">
        {/* Result hero */}
        <div className="text-center mb-12">
          <div className="text-6xl mb-4">{passed ? "🏆" : "📚"}</div>
          <h1 className="font-display text-4xl font-bold text-white mb-2">
            {passed ? "Congratulations!" : "Keep Practicing!"}
          </h1>
          <p className="text-sn-muted">{examName}</p>
        </div>

        {/* Score ring */}
        <div className="flex justify-center mb-10">
          <ScoreRing score={scorePct} passed={passed} passScore={passScore} />
        </div>

        {/* Stats grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-10">
          <StatCard label="Correct" value={correct} icon="✓" color="text-sn-green" />
          <StatCard label="Wrong" value={wrong} icon="✗" color="text-red-400" />
          <StatCard label="Score" value={`${scorePct}%`} icon="%" color={passed ? "text-sn-green" : "text-red-400"} />
          <StatCard label="Time" value={`${minutes}m ${seconds}s`} icon="⏱" color="text-sn-accent" />
        </div>

        {/* Passing bar */}
        <div className="card p-4 mb-8">
          <div className="flex justify-between text-xs text-sn-muted mb-2 font-mono">
            <span>Your Score: {scorePct}%</span>
            <span>Pass Mark: {passScore}%</span>
          </div>
          <div className="h-3 bg-sn-border rounded-full overflow-hidden relative">
            {/* Pass mark line */}
            <div
              className="absolute top-0 bottom-0 w-0.5 bg-white/30 z-10"
              style={{ left: `${passScore}%` }}
            />
            <div
              className={clsx(
                "h-full rounded-full transition-all duration-1000",
                passed
                  ? "bg-gradient-to-r from-sn-green to-sn-accent"
                  : "bg-gradient-to-r from-red-600 to-red-400"
              )}
              style={{ width: `${scorePct}%` }}
            />
          </div>
        </div>

        {/* Answer review */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display font-semibold text-white">Answer Review</h2>
            <div className="flex gap-2">
              {["all", "wrong", "flagged"].map((f) => (
                <button
                  key={f}
                  onClick={() => setFilter(f)}
                  className={clsx(
                    "px-3 py-1 rounded-lg text-xs font-medium capitalize transition-all",
                    filter === f
                      ? "bg-sn-accent text-sn-navy"
                      : "bg-sn-border text-sn-muted hover:text-sn-text"
                  )}
                >
                  {f} ({f === "all" ? total : f === "wrong" ? wrong : detailed.filter((d) => d.flagged).length})
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            {filteredQ.map((d, i) => (
              <button
                key={d.questionId}
                onClick={() => setReviewIndex(i)}
                className={clsx(
                  "w-full flex items-center gap-4 p-4 rounded-xl border text-left transition-all hover:scale-[1.01]",
                  d.isCorrect
                    ? "border-sn-green/20 bg-sn-green/5 hover:border-sn-green/40"
                    : "border-red-500/20 bg-red-500/5 hover:border-red-500/40"
                )}
              >
                <span
                  className={clsx(
                    "shrink-0 w-6 h-6 rounded-full flex items-center justify-center text-sm",
                    d.isCorrect ? "bg-sn-green/20 text-sn-green" : "bg-red-500/20 text-red-400"
                  )}
                >
                  {d.isCorrect ? "✓" : "✗"}
                </span>
                <span className="flex-1 text-sm text-sn-text truncate">{d.questionText}</span>
                {d.flagged && <span className="text-yellow-400 text-xs">🚩</span>}
                <span className="text-sn-muted text-xs shrink-0">→ Review</span>
              </button>
            ))}
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-3 justify-center">
          <button onClick={handleNewExam} className="btn-primary px-8 py-3">
            🔄 New Exam
          </button>
          <button onClick={() => navigate("/history")} className="btn-secondary px-8 py-3">
            📊 History
          </button>
        </div>
      </main>
    </div>
  );
}

// Circular score display
function ScoreRing({ score, passed, passScore }) {
  const r = 70;
  const circ = 2 * Math.PI * r;
  const dash = (score / 100) * circ;

  return (
    <div className="relative w-48 h-48 flex items-center justify-center">
      <svg className="absolute inset-0 -rotate-90" width="192" height="192" viewBox="0 0 192 192">
        <circle cx="96" cy="96" r={r} stroke="#1e3052" strokeWidth="12" fill="none" />
        <circle
          cx="96" cy="96" r={r}
          stroke={passed ? "#00b899" : "#ef4444"}
          strokeWidth="12"
          fill="none"
          strokeDasharray={`${dash} ${circ}`}
          strokeLinecap="round"
          style={{ transition: "stroke-dasharray 1.2s ease-out" }}
        />
      </svg>
      <div className="text-center">
        <div className={clsx("font-display text-4xl font-bold", passed ? "text-sn-green" : "text-red-400")}>
          {score}%
        </div>
        <div className={clsx("text-sm font-semibold mt-1", passed ? "text-sn-green" : "text-red-400")}>
          {passed ? "PASSED" : "FAILED"}
        </div>
        <div className="text-sn-muted text-xs mt-0.5 font-mono">min {passScore}%</div>
      </div>
    </div>
  );
}

function StatCard({ label, value, icon, color }) {
  return (
    <div className="card p-4 text-center">
      <div className="text-xl mb-1">{icon}</div>
      <div className={`text-2xl font-display font-bold ${color}`}>{value}</div>
      <div className="text-sn-muted text-xs mt-1">{label}</div>
    </div>
  );
}
