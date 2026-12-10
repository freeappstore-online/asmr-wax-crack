import { type GamePhase } from "../screens/GameScreen";

interface Props {
  score: number;
  combo: number;
  cracks: number;
  phase: GamePhase;
}

const TOTAL_CRACKS = 12;

export function ScoreBar({ score, combo, cracks, phase }: Props) {
  const showCracks = phase === "crack" || phase === "done";
  const showCombo = combo >= 2 && (phase === "crack" || phase === "done");

  return (
    <div
      className="mx-4 rounded-2xl px-4 py-3 flex items-center justify-between gap-3"
      style={{ background: "var(--panel)", border: "1.5px solid var(--line)" }}
    >
      <div className="flex flex-col">
        <span className="text-xs font-semibold uppercase tracking-wide" style={{ color: "var(--muted)" }}>Score</span>
        <span className="text-2xl font-bold tabular-nums" style={{ color: "var(--accent)" }}>
          {score.toLocaleString()}
        </span>
      </div>

      {showCracks && (
        <div className="flex flex-col items-center flex-1">
          <span className="text-xs font-semibold uppercase tracking-wide mb-1" style={{ color: "var(--muted)" }}>
            Cracks
          </span>
          <div className="flex gap-1 flex-wrap justify-center">
            {Array.from({ length: TOTAL_CRACKS }).map((_, i) => (
              <div
                key={i}
                className="w-3 h-3 rounded-sm transition-all"
                style={{
                  background: i < cracks ? "var(--accent)" : "var(--line)",
                  transform: i < cracks ? "scale(1.1)" : "scale(1)",
                }}
              />
            ))}
          </div>
        </div>
      )}

      {showCombo ? (
        <div className="flex flex-col items-end">
          <span className="text-xs font-semibold uppercase tracking-wide" style={{ color: "var(--muted)" }}>Combo</span>
          <span
            className="text-2xl font-bold tabular-nums"
            style={{ color: combo >= 5 ? "#f59e0b" : combo >= 3 ? "#10b981" : "var(--ink)" }}
          >
            ×{combo}
          </span>
        </div>
      ) : (
        <div className="flex flex-col items-end">
          <span className="text-xs font-semibold uppercase tracking-wide" style={{ color: "var(--muted)" }}>Phase</span>
          <span className="text-sm font-bold capitalize" style={{ color: "var(--ink)" }}>
            {phase === "select" ? "🎨 Setup" :
             phase === "pour"   ? "🕯️ Pouring" :
             phase === "harden" ? "❄️ Hardening" :
             phase === "crack"  ? "💥 Crack it!" :
             "✅ Done"}
          </span>
        </div>
      )}
    </div>
  );
}
