import clsx from "clsx";

const LETTER_COLORS = {
  A: "from-blue-500/20 to-blue-500/5 text-blue-400 border-blue-500/30",
  B: "from-purple-500/20 to-purple-500/5 text-purple-400 border-purple-500/30",
  C: "from-orange-500/20 to-orange-500/5 text-orange-400 border-orange-500/30",
  D: "from-pink-500/20 to-pink-500/5 text-pink-400 border-pink-500/30",
  E: "from-teal-500/20 to-teal-500/5 text-teal-400 border-teal-500/30",
};

export default function QuestionPanel({
  question,
  index,
  total,
  selectedLetter,
  isFlagged,
  onAnswer,
  onFlag,
  // Review mode props (optional)
  reviewMode = false,
  correctLetter = null,
  explanation = null,
}) {
  return (
    <div className="animate-slide-up">
      {/* Question header */}
      <div className="flex items-start justify-between gap-4 mb-6">
        <div className="flex items-center gap-3">
          <span className="badge bg-sn-blue text-sn-accent font-mono text-xs border border-sn-accent/20">
            Q{index + 1}
          </span>
          <span className="text-sn-muted text-xs font-mono">of {total}</span>
        </div>
        <button
          onClick={onFlag}
          className={clsx(
            "flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all",
            isFlagged
              ? "bg-yellow-500/20 text-yellow-400 border border-yellow-500/30"
              : "bg-sn-surface text-sn-muted border border-sn-border hover:text-yellow-400 hover:border-yellow-500/30"
          )}
          title="Flag for Review"
        >
          {isFlagged ? "🚩 Flagged" : "⚑ Flag"}
        </button>
      </div>

      {/* Question text */}
      <div className="card p-6 mb-6">
        <p className="font-display text-white text-lg leading-relaxed font-medium">
          {question.question_text}
        </p>
      </div>

      {/* Options */}
      <div className="space-y-3">
        {question.options?.map((opt) => {
          const isSelected = selectedLetter === opt.letter;
          const isCorrect = reviewMode && opt.is_correct;
          const isWrong = reviewMode && isSelected && !opt.is_correct;
          const isRevealCorrect = reviewMode && opt.is_correct && !isSelected;

          return (
            <button
              key={opt.letter}
              onClick={() => !reviewMode && onAnswer(opt.letter)}
              disabled={reviewMode}
              className={clsx(
                "option-btn group",
                !reviewMode && isSelected && "selected",
                reviewMode && isWrong && "incorrect",
                reviewMode && isCorrect && "correct",
                reviewMode && isRevealCorrect && "reveal-correct",
                reviewMode && "cursor-default"
              )}
            >
              {/* Letter badge */}
              <div
                className={clsx(
                  "shrink-0 w-8 h-8 rounded-lg border bg-gradient-to-br flex items-center justify-center font-mono font-bold text-sm",
                  reviewMode && isCorrect
                    ? "bg-sn-green/20 text-sn-green border-sn-green/40"
                    : reviewMode && isWrong
                    ? "bg-red-500/20 text-red-400 border-red-500/40"
                    : isSelected
                    ? "bg-sn-accent/20 text-sn-accent border-sn-accent/40"
                    : LETTER_COLORS[opt.letter] || LETTER_COLORS.A
                )}
              >
                {reviewMode && isCorrect ? "✓" : reviewMode && isWrong ? "✗" : opt.letter}
              </div>

              {/* Option text */}
              <span
                className={clsx(
                  "flex-1 text-sm leading-snug font-body",
                  isSelected && !reviewMode && "text-sn-accent",
                  reviewMode && isCorrect && "text-sn-green font-medium",
                  reviewMode && isWrong && "text-red-400",
                  !isSelected && !isCorrect && "text-sn-text group-hover:text-white"
                )}
              >
                {opt.text}
              </span>

              {/* Review indicator */}
              {reviewMode && isCorrect && (
                <span className="shrink-0 text-sn-green text-xs font-medium">Correct ✓</span>
              )}
              {reviewMode && isWrong && (
                <span className="shrink-0 text-red-400 text-xs font-medium">Your Answer</span>
              )}
            </button>
          );
        })}
      </div>

      {/* Explanation — only shown in review mode when available */}
      {reviewMode && explanation && (
        <div className="mt-5 p-4 rounded-xl border border-sn-accent/20 bg-sn-accent/5 animate-fade-in">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-sn-accent text-sm">💡</span>
            <span className="text-sn-accent text-xs font-display font-semibold uppercase tracking-wider">
              Explanation
            </span>
          </div>
          <p className="text-sn-text text-sm leading-relaxed">{explanation}</p>
        </div>
      )}
    </div>
  );
}
