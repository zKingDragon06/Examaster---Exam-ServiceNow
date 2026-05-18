import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { fetchResults } from "../utils/api";
import clsx from "clsx";

export default function HistoryPage() {
  const navigate = useNavigate();
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchResults()
      .then((d) => setResults(d.results || []))
      .finally(() => setLoading(false));
  }, []);

  const avg = results.length
    ? Math.round(results.reduce((a, r) => a + r.score_pct, 0) / results.length)
    : 0;
  const passRate = results.length
    ? Math.round((results.filter((r) => r.passed).length / results.length) * 100)
    : 0;

  return (
    <div className="min-h-screen bg-sn-navy">
      <header className="bg-sn-dark border-b border-sn-border px-6 h-14 flex items-center gap-4">
        <button onClick={() => navigate("/")} className="btn-ghost text-xs">
          ← Home
        </button>
        <span className="font-display font-semibold text-white">Exam History</span>
      </header>

      <main className="max-w-3xl mx-auto px-6 py-10 animate-fade-in">
        {/* Summary */}
        {results.length > 0 && (
          <div className="grid grid-cols-3 gap-4 mb-8">
            <div className="card p-5 text-center">
              <div className="text-3xl font-display font-bold text-sn-accent">{results.length}</div>
              <div className="text-sn-muted text-xs mt-1">Exams Taken</div>
            </div>
            <div className="card p-5 text-center">
              <div className="text-3xl font-display font-bold text-sn-green">{avg}%</div>
              <div className="text-sn-muted text-xs mt-1">Avg Score</div>
            </div>
            <div className="card p-5 text-center">
              <div className="text-3xl font-display font-bold text-yellow-400">{passRate}%</div>
              <div className="text-sn-muted text-xs mt-1">Pass Rate</div>
            </div>
          </div>
        )}

        {/* Results list */}
        {loading ? (
          <div className="text-center py-16 text-sn-muted">Loading history…</div>
        ) : results.length === 0 ? (
          <div className="text-center py-16">
            <div className="text-4xl mb-4">📋</div>
            <p className="text-sn-muted">No exam results yet.</p>
            <button onClick={() => navigate("/")} className="btn-primary mt-4">
              Take Your First Exam
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {results.map((r) => {
              const date = new Date(r.finished_at).toLocaleDateString("en-US", {
                month: "short", day: "numeric", year: "numeric",
                hour: "2-digit", minute: "2-digit",
              });
              const mins = Math.floor((r.time_spent || 0) / 60);
              const secs = (r.time_spent || 0) % 60;

              return (
                <div
                  key={r.id}
                  className={clsx(
                    "card p-5 flex items-center gap-5 transition-all hover:scale-[1.005]",
                    r.passed ? "border-sn-green/20" : "border-red-500/20"
                  )}
                >
                  <div
                    className={clsx(
                      "w-12 h-12 rounded-full flex items-center justify-center text-lg shrink-0",
                      r.passed ? "bg-sn-green/15 text-sn-green" : "bg-red-500/15 text-red-400"
                    )}
                  >
                    {r.passed ? "🏆" : "📚"}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-display font-semibold text-white">{r.exam_code}</span>
                      <span
                        className={clsx(
                          "badge text-[10px] px-2 py-0.5",
                          r.passed
                            ? "bg-sn-green/10 text-sn-green border border-sn-green/20"
                            : "bg-red-500/10 text-red-400 border border-red-500/20"
                        )}
                      >
                        {r.passed ? "PASSED" : "FAILED"}
                      </span>
                    </div>
                    <div className="text-sn-muted text-xs">{date}</div>
                  </div>

                  <div className="text-right shrink-0">
                    <div
                      className={clsx(
                        "font-display text-2xl font-bold",
                        r.passed ? "text-sn-green" : "text-red-400"
                      )}
                    >
                      {Math.round(r.score_pct)}%
                    </div>
                    <div className="text-sn-muted text-xs font-mono mt-0.5">
                      {r.correct_q}/{r.total_q} · {mins}m{secs}s
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
