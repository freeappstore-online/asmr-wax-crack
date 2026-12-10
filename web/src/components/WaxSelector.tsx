import { type WaxColor } from "../data/colors";

interface Props {
  colors: WaxColor[];
  selected: WaxColor;
  onSelect: (c: WaxColor) => void;
}

export function WaxSelector({ colors, selected, onSelect }: Props) {
  return (
    <div>
      <p className="text-sm font-bold mb-3 uppercase tracking-wide" style={{ color: "var(--muted)" }}>
        Choose Wax
      </p>
      <div className="grid grid-cols-6 gap-2">
        {colors.map((c) => (
          <button
            key={c.id}
            onClick={() => onSelect(c)}
            aria-label={`${c.name} wax`}
            aria-pressed={selected.id === c.id}
            className="flex flex-col items-center gap-1 group"
          >
            <div
              className="w-11 h-11 rounded-2xl shadow-md transition-all group-active:scale-90 relative overflow-hidden"
              style={{
                background: `linear-gradient(135deg, ${c.light}, ${c.dark})`,
                outline: selected.id === c.id ? `3px solid ${c.dark}` : "3px solid transparent",
                outlineOffset: 2,
                transform: selected.id === c.id ? "scale(1.12)" : "scale(1)",
              }}
            >
              {/* Shine */}
              <div
                className="absolute inset-0 rounded-2xl"
                style={{
                  background: "linear-gradient(135deg, #ffffff44 0%, transparent 60%)",
                }}
              />
              {/* Crack preview */}
              <div
                className="absolute bottom-1 left-2 right-2 h-px opacity-60"
                style={{ background: c.crack }}
              />
            </div>
            <span className="text-xs font-medium" style={{ color: "var(--muted)" }}>{c.name}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
