import { useEffect, useState } from "react";
import { PageHeader } from "@freeappstore/sdk/ui";
import { type CompletionEntry, loadCollection } from "../data/collection";
import { getPreference } from "@freeappstore/sdk/persist";

export function CollectionScreen() {
  const [entries, setEntries] = useState<CompletionEntry[]>([]);
  const [totalScore, setTotalScore] = useState(0);

  useEffect(() => {
    loadCollection().then(setEntries);
    getPreference<number>("totalScore").then((r) => {
      if (r.ok && r.value != null) setTotalScore(r.value);
    });
  }, []);

  return (
    <div className="flex flex-col gap-4 pb-8">
      <PageHeader title="My Collection" />

      <div className="px-4">
        <div
          className="rounded-2xl p-4 flex items-center justify-between mb-4"
          style={{ background: "var(--panel)", border: "1.5px solid var(--line)" }}
        >
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide" style={{ color: "var(--muted)" }}>Total Score</p>
            <p className="text-3xl font-bold" style={{ color: "var(--accent)" }}>{totalScore.toLocaleString()}</p>
          </div>
          <div className="text-right">
            <p className="text-xs font-semibold uppercase tracking-wide" style={{ color: "var(--muted)" }}>Completed</p>
            <p className="text-3xl font-bold" style={{ color: "var(--ink)" }}>{entries.length}</p>
          </div>
        </div>

        {entries.length === 0 ? (
          <div
            className="rounded-2xl p-10 text-center"
            style={{ background: "var(--panel)", border: "1.5px solid var(--line)" }}
          >
            <div className="text-5xl mb-3">🕯️</div>
            <p className="font-semibold text-lg" style={{ color: "var(--ink)" }}>No cracks yet!</p>
            <p className="text-sm mt-1" style={{ color: "var(--muted)" }}>
              Head to Play and crack your first wax slab.
            </p>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {[...entries].reverse().map((entry, i) => (
              <div
                key={i}
                className="rounded-2xl p-4 flex items-center gap-4"
                style={{ background: "var(--panel)", border: "1.5px solid var(--line)" }}
              >
                {/* Slime + Wax preview */}
                <div className="relative shrink-0" style={{ width: 56, height: 56 }}>
                  <div
                    className="absolute inset-0 rounded-xl"
                    style={{ background: entry.slime.base }}
                  />
                  <div
                    className="absolute inset-0 rounded-xl opacity-80"
                    style={{
                      background: `linear-gradient(160deg, ${entry.wax.light}cc, ${entry.wax.dark}cc)`,
                      clipPath: "polygon(0 40%, 100% 0%, 100% 100%, 0% 100%)",
                    }}
                  />
                  <div className="absolute inset-0 flex items-center justify-center text-xl">🕯️</div>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold truncate" style={{ color: "var(--ink)" }}>
                    {entry.wax.name} Wax · {entry.slime.name} Slime
                  </p>
                  <p className="text-xs" style={{ color: "var(--muted)" }}>
                    {new Date(entry.date).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" })}
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <p className="font-bold text-lg" style={{ color: "var(--accent)" }}>+{entry.score}</p>
                  <p className="text-xs" style={{ color: "var(--muted)" }}>pts</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
