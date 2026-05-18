import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { fetchExams, fetchQuestions, createAttempt } from "../utils/api";
import { useExamStore } from "../store/examStore";
import clsx from "clsx";

const EXAM_ICONS = { CSA: "🎯", CAD: "🛠️", CIS_ITSM: "🔧", CIS_HR: "👥" };
const EXAM_COLORS = {
  CSA: "from-sn-accent/20 to-blue-500/10 border-sn-accent/30",
  CAD: "from-sn-green/20 to-emerald-500/10 border-sn-green/30",
  CIS_ITSM: "from-sn-orange/20 to-orange-500/10 border-sn-orange/30",
  CIS_HR: "from-sn-purple/20 to-purple-500/10 border-sn-purple/30",
};

export default function HomePage() {
  const navigate = useNavigate();
  const startExam = useExamStore((s) => s.startExam);
  const [exams, setExams] = useState([]);
  const [selected, setSelected] = useState(null);
  const [questionCount, setQuestionCount] = useState(15);
  const [shuffle, setShuffle] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchExams()
      .then((d) => {
        setExams(d.exams || []);
        if (d.exams?.length) setSelected(d.exams[0].code);
      })
      .catch(() => setError("Could not connect to backend. Make sure it's running on port 3001."));
  }, []);

  const handleStart = async () => {
    if (!selected) return;
    setLoading(true);
    setError(null);
    try {
      const { questions } = await fetchQuestions({
        exam: selected,
        shuffle: String(shuffle),
        limit: questionCount,
      });
      const { attemptId, examName, timeLimit } = await createAttempt({
        examCode: selected,
        questionIds: questions.map((q) => q.id),
      });
      startExam({ questions, attemptId, examCode: selected, examName, timeLimit });
      navigate("/exam");
    } catch (e) {
      setError(e?.response?.data?.error || "Failed to start exam.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen grid-dots bg-noise">
      {/* Header */}
      <header className="border-b border-sn-border bg-sn-dark/80 backdrop-blur-sm sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-sn-accent to-sn-green flex items-center justify-center text-sn-navy font-bold text-sm">
              SN
            </div>
            <span className="font-display font-semibold text-sn-text">Exam Simulator</span>
          </div>
          <button
            onClick={() => navigate("/history")}
            className="btn-ghost text-xs"
          >
            📊 History
          </button>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-6 py-16">
        {/* Hero */}
        <div className="text-center mb-14 animate-fade-in">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-sn-accent/10 border border-sn-accent/20 text-sn-accent text-xs font-mono font-medium mb-6">
            ● ServiceNow University · Local Simulator
          </div>
          <h1 className="font-display text-5xl font-bold text-white leading-tight mb-4">
            Master Your
            <span className="text-gradient"> Certification</span>
          </h1>
          <p className="text-sn-muted text-lg max-w-lg mx-auto">
            Practice with real exam-style questions. Track your progress. Ace the certification.
          </p>
        </div>

        {error && (
          <div className="mb-8 p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-sm animate-fade-in">
            ⚠️ {error}
          </div>
        )}

        {/* Exam selection */}
        <div className="mb-8 animate-slide-up">
          <h2 className="font-display font-semibold text-white mb-4 text-sm uppercase tracking-widest text-sn-muted">
            Select Exam
          </h2>
          {exams.length === 0 && !error ? (
            <div className="text-sn-muted text-center py-10">Loading exams…</div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {exams.map((exam) => (
                <button
                  key={exam.code}
                  onClick={() => setSelected(exam.code)}
                  className={clsx(
                    "relative p-5 rounded-xl border bg-gradient-to-br text-left transition-all duration-200",
                    EXAM_COLORS[exam.code] || "from-sn-surface to-sn-surface border-sn-border",
                    selected === exam.code
                      ? "ring-2 ring-sn-accent scale-[1.02] shadow-sn-glow"
                      : "hover:scale-[1.01] opacity-80 hover:opacity-100"
                  )}
                >
                  <div className="text-2xl mb-2">{EXAM_ICONS[exam.code] || "📋"}</div>
                  <div className="font-display font-bold text-white text-lg">{exam.code}</div>
                  <div className="text-sn-muted text-xs mt-1 leading-snug">{exam.name}</div>
                  <div className="mt-3 flex items-center gap-3 text-xs text-sn-muted">
                    <span className="badge bg-sn-border text-sn-text">{exam.question_count} Q</span>
                    <span>{exam.time_limit}min</span>
                    <span>Pass: {exam.pass_score}%</span>
                  </div>
                  {selected === exam.code && (
                    <div className="absolute top-3 right-3 w-5 h-5 rounded-full bg-sn-accent flex items-center justify-center text-sn-navy text-xs">
                      ✓
                    </div>
                  )}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Config */}
        <div className="card p-6 mb-8 animate-slide-up" style={{ animationDelay: "0.1s" }}>
          <h2 className="font-display font-semibold text-white mb-5 text-sm uppercase tracking-widest text-sn-muted">
            Exam Settings
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {/* Questions */}
            <div>
              <label className="block text-sn-muted text-xs font-medium mb-2">
                Number of Questions
              </label>
              <div className="flex gap-2 flex-wrap">
                {[5, 10, 15, 20, 30, "All"].map((n) => (
                  <button
                    key={n}
                    onClick={() => setQuestionCount(n === "All" ? 9999 : n)}
                    className={clsx(
                      "px-3 py-1.5 rounded-lg text-sm font-mono font-medium transition-all",
                      questionCount === (n === "All" ? 9999 : n)
                        ? "bg-sn-accent text-sn-navy"
                        : "bg-sn-border text-sn-muted hover:text-sn-text"
                    )}
                  >
                    {n}
                  </button>
                ))}
              </div>
            </div>
            {/* Shuffle */}
            <div>
              <label className="block text-sn-muted text-xs font-medium mb-2">
                Question Order
              </label>
              <div className="flex gap-2">
                <button
                  onClick={() => setShuffle(true)}
                  className={clsx(
                    "px-3 py-1.5 rounded-lg text-sm font-medium transition-all",
                    shuffle ? "bg-sn-accent text-sn-navy" : "bg-sn-border text-sn-muted hover:text-sn-text"
                  )}
                >
                  🔀 Shuffle
                </button>
                <button
                  onClick={() => setShuffle(false)}
                  className={clsx(
                    "px-3 py-1.5 rounded-lg text-sm font-medium transition-all",
                    !shuffle ? "bg-sn-accent text-sn-navy" : "bg-sn-border text-sn-muted hover:text-sn-text"
                  )}
                >
                  📋 Sequential
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* CTA */}
        <div className="text-center animate-slide-up" style={{ animationDelay: "0.2s" }}>
          <button
            onClick={handleStart}
            disabled={loading || !selected}
            className="btn-primary text-base px-10 py-4 rounded-xl shadow-sn-glow"
          >
            {loading ? (
              <span className="inline-flex items-center gap-2">
                <span className="w-4 h-4 border-2 border-sn-navy/30 border-t-sn-navy rounded-full animate-spin" />
                Preparing exam…
              </span>
            ) : (
              "▶  Start Exam"
            )}
          </button>
          <p className="text-sn-muted text-xs mt-3">
            Questions are drawn from the local database • Results saved automatically
          </p>
        </div>
      </main>
    </div>
  );
}
