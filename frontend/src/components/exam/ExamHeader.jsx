import clsx from "clsx";

export default function ExamHeader({
  examCode, examName, timer, answered, total, onSubmit,
}) {
  const pct = Math.round((answered / total) * 100);

  return (
    <header className="bg-sn-dark border-b border-sn-border sticky top-0 z-20 shadow-sn-card">
      <div className="px-6 h-14 flex items-center gap-4">
        {/* Logo + Exam */}
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-7 h-7 rounded-md bg-gradient-to-br from-sn-accent to-sn-green flex items-center justify-center text-sn-navy font-bold text-xs shrink-0">
            SN
          </div>
          <div className="min-w-0">
            <div className="font-display font-semibold text-white text-sm leading-none">
              {examCode}
            </div>
            <div className="text-sn-muted text-xs truncate max-w-[180px]">{examName}</div>
          </div>
        </div>

        {/* Progress bar */}
        <div className="flex-1 min-w-0 mx-4">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-sn-muted text-xs font-mono">{answered}/{total} answered</span>
          </div>
          <div className="h-1.5 bg-sn-border rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-sn-accent to-sn-green rounded-full transition-all duration-500"
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>

        {/* Timer */}
        <div
          className={clsx(
            "flex items-center gap-2 px-3 py-1.5 rounded-lg font-mono font-semibold text-sm transition-all",
            timer.isDanger
              ? "bg-red-500/20 text-red-400 border border-red-500/40 animate-pulse"
              : timer.isWarning
              ? "bg-yellow-500/20 text-yellow-400 border border-yellow-500/40"
              : "bg-sn-surface text-sn-text border border-sn-border"
          )}
        >
          <span className="text-base leading-none">
            {timer.isDanger ? "🔴" : timer.isWarning ? "⚠️" : "⏱"}
          </span>
          {timer.formatted}
        </div>

        {/* Submit */}
        <button onClick={onSubmit} className="btn-primary text-xs px-4 py-2 shrink-0">
          Submit Exam
        </button>
      </div>
    </header>
  );
}
