import { type SlimeColor } from "../data/colors";

interface Props {
  colors: SlimeColor[];
  selected: SlimeColor;
  onSelect: (c: SlimeColor) => void;
}

export function SlimeSelector({ colors, selected, onSelect }: Props) {
  return (
    <div>
      <p className="text-sm font-bold mb-3 uppercase tracking-wide" style={{ color: "var(--muted)" }}>
        Choose Slime
      </p>
      <div className="grid grid-cols-6 gap-2">
        {colors.map((c) => (
          <button
            key={c.id}
            onClick={() => onSelect(c)}
            aria-label={`${c.name} slime`}
            aria-pressed={selected.id === c.id}
            className="flex flex-col items-center gap-1 group"
          >
            <div
              className="w-11 h-11 rounded-2xl shadow-md transition-all group-active:scale-90"
              style={{
                background: `radial-gradient(circle at 35% 35%, ${c.highlight}, ${c.base} 60%, ${c.shadow})`,
                outline: selected.id === c.id ? `3px solid ${c.base}` : "3px solid transparent",
                outlineOffset: 2,
                transform: selected.id === c.id ? "scale(1.12)" : "scale(1)",
              }}
            />
            <span className="text-xs font-medium" style={{ color: "var(--muted)" }}>{c.name}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
