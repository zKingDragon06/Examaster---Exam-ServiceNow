import clsx from "clsx";

export default function Sidebar({ questions, answers, flagged, currentIndex, onNavigate }) {
  const total = questions.length;
  const answeredCount = Object.keys(answers).length;
  const flaggedCount = flagged.size;

  return (
    <aside className="w-64 shrink-0 bg-sn-dark border-l border-sn-border overflow-y-auto hidden lg:flex flex-col">
      {/* Stats */}
      <div className="p-4 border-b border-sn-border">
        <div className="grid grid-cols-3 gap-2 text-center">
          <Stat label="Total" value={total} color="text-sn-text" />
          <Stat label="Done" value={answeredCount} color="text-sn-accent" />
          <Stat label="Flagged" value={flaggedCount} color="text-yellow-400" />
        </div>
      </div>

      {/* Legend */}
      <div className="px-4 py-3 border-b border-sn-border flex flex-wrap gap-2">
        <Legend color="bg-sn-accent" label="Answered" />
        <Legend color="bg-yellow-500" label="Flagged" />
        <Legend color="bg-sn-border" label="Unanswered" />
      </div>

      {/* Question grid */}
      <div className="p-4 flex-1">
        <div className="grid grid-cols-5 gap-1.5">
          {questions.map((q, i) => {
            const isAnswered = !!answers[q.id];
            const isFlagged = flagged.has(q.id);
            const isCurrent = i === currentIndex;

            return (
              <button
                key={q.id}
                onClick={() => onNavigate(i)}
                title={`Question ${i + 1}${isFlagged ? " • Flagged" : ""}${isAnswered ? " • Answered" : ""}`}
                className={clsx(
                  "relative w-full aspect-square rounded-md text-xs font-mono font-semibold",
                  "flex items-center justify-center transition-all duration-150",
                  isCurrent
                    ? "ring-2 ring-sn-accent scale-110 z-10 bg-sn-accent text-sn-navy"
                    : isAnswered && isFlagged
                    ? "bg-yellow-500/30 text-yellow-300 border border-yellow-500/50"
                    : isAnswered
                    ? "bg-sn-accent/20 text-sn-accent border border-sn-accent/30"
                    : isFlagged
                    ? "bg-yellow-500/10 text-yellow-400 border border-yellow-500/20"
                    : "bg-sn-surface text-sn-muted border border-sn-border hover:border-sn-accent/30 hover:text-sn-text"
                )}
              >
                {i + 1}
                {isFlagged && (
                  <span className="absolute -top-1 -right-1 text-[8px] leading-none">🚩</span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </aside>
  );
}

function Stat({ label, value, color }) {
  return (
    <div>
      <div className={`text-lg font-display font-bold ${color}`}>{value}</div>
      <div className="text-sn-muted text-[10px] mt-0.5">{label}</div>
    </div>
  );
}

function Legend({ color, label }) {
  return (
    <div className="flex items-center gap-1.5">
      <div className={`w-2.5 h-2.5 rounded-sm ${color}`} />
      <span className="text-sn-muted text-[10px]">{label}</span>
    </div>
  );
}
