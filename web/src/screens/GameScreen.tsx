import { useCallback, useEffect, useRef, useState } from "react";
import { PageHeader, useToast, useSetting } from "@freeappstore/sdk/ui";
import { getPreference, setPreference } from "@freeappstore/sdk/persist";
import { WaxCanvas } from "../components/WaxCanvas";
import { SlimeSelector } from "../components/SlimeSelector";
import { WaxSelector } from "../components/WaxSelector";
import { ScoreBar } from "../components/ScoreBar";
import { type SlimeColor, type WaxColor, SLIME_COLORS, WAX_COLORS } from "../data/colors";
import { playSound } from "../audio/sounds";
import { saveCompletion } from "../data/collection";

export type GamePhase = "select" | "pour" | "harden" | "crack" | "done";

export function GameScreen() {
  const toast = useToast();
  const haptics = useSetting<boolean>("haptics");
  const volume = useSetting<number>("soundVolume");
  const particles = useSetting<boolean>("particleEffects");

  const [phase, setPhase] = useState<GamePhase>("select");
  const [selectedSlime, setSelectedSlime] = useState<SlimeColor>(SLIME_COLORS[0]);
  const [selectedWax, setSelectedWax] = useState<WaxColor>(WAX_COLORS[0]);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [cracks, setCracks] = useState(0);
  const [totalCracks, setTotalCracks] = useState(0);
  const [hardenProgress, setHardenProgress] = useState(0);
  const hardenRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Load persisted score
  useEffect(() => {
    getPreference<number>("totalScore").then((r) => {
      if (r.ok && r.value != null) setScore(r.value);
    });
  }, []);

  const vibrate = useCallback((pattern: number | number[]) => {
    if (haptics && navigator.vibrate) navigator.vibrate(pattern);
  }, [haptics]);

  const vol = (volume ?? 80) / 100;

  const startPour = useCallback(() => {
    setPhase("pour");
    playSound("pour", vol);
    vibrate([20, 10, 20]);
  }, [vol, vibrate]);

  const onPourComplete = useCallback(() => {
    setPhase("harden");
    playSound("harden", vol);
    setHardenProgress(0);
    // Animate hardening over 3 seconds
    const start = Date.now();
    hardenRef.current = setInterval(() => {
      const elapsed = Date.now() - start;
      const progress = Math.min(elapsed / 3000, 1);
      setHardenProgress(progress);
      if (progress >= 1) {
        clearInterval(hardenRef.current!);
        setPhase("crack");
        playSound("ready", vol);
        vibrate([30, 20, 30, 20, 60]);
      }
    }, 50);
  }, [vol, vibrate]);

  useEffect(() => () => { if (hardenRef.current) clearInterval(hardenRef.current); }, []);

  const onCrack = useCallback((x: number, y: number) => {
    if (phase !== "crack") return;
    const newCracks = cracks + 1;
    setCracks(newCracks);
    const newCombo = combo + 1;
    setCombo(newCombo);

    playSound("crack", vol);
    vibrate(newCombo >= 5 ? [10, 5, 10, 5, 20] : [15]);

    const pts = 10 * (newCombo >= 5 ? 3 : newCombo >= 3 ? 2 : 1);
    const newScore = score + pts;
    setScore(newScore);
    setPreference("totalScore", newScore);

    if (newCracks >= 12) {
      // Done!
      setPhase("done");
      setTotalCracks(prev => prev + newCracks);
      playSound("done", vol);
      vibrate([50, 30, 100]);
      saveCompletion({ slime: selectedSlime, wax: selectedWax, score: pts * newCracks });
      toast.show(`+${pts * newCracks} pts — Perfectly cracked! 🎉`, { variant: "success" });
    }
  }, [phase, cracks, combo, score, vol, vibrate, selectedSlime, selectedWax, toast]);

  const reset = useCallback(() => {
    setCracks(0);
    setCombo(0);
    setHardenProgress(0);
    setPhase("select");
  }, []);

  const comboReset = useCallback(() => {
    setCombo(0);
  }, []);

  return (
    <div className="flex flex-col gap-4 pb-8">
      <PageHeader title="ASMR Wax Crack" />
      <ScoreBar score={score} combo={combo} cracks={cracks} phase={phase} />

      {phase === "select" && (
        <div className="flex flex-col gap-6 px-4">
          <SlimeSelector
            colors={SLIME_COLORS}
            selected={selectedSlime}
            onSelect={setSelectedSlime}
          />
          <WaxSelector
            colors={WAX_COLORS}
            selected={selectedWax}
            onSelect={setSelectedWax}
          />
          <button
            onClick={startPour}
            className="w-full py-4 rounded-2xl text-white font-bold text-lg shadow-lg active:scale-95 transition-transform"
            style={{ background: `linear-gradient(135deg, ${selectedWax.dark}, ${selectedWax.light})` }}
          >
            🕯️ Pour Wax
          </button>
        </div>
      )}

      {(phase === "pour" || phase === "harden" || phase === "crack" || phase === "done") && (
        <div className="px-4">
          <WaxCanvas
            phase={phase}
            slimeColor={selectedSlime}
            waxColor={selectedWax}
            hardenProgress={hardenProgress}
            cracks={cracks}
            showParticles={particles ?? true}
            onPourComplete={onPourComplete}
            onCrack={onCrack}
            onComboReset={comboReset}
          />
        </div>
      )}

      {phase === "done" && (
        <div className="px-4 flex flex-col gap-3">
          <div
            className="rounded-2xl p-5 text-center"
            style={{ background: "var(--panel)", border: "1.5px solid var(--line)" }}
          >
            <div className="text-4xl mb-2">✨</div>
            <p className="font-bold text-xl" style={{ color: "var(--ink)" }}>Perfectly cracked!</p>
            <p className="text-sm mt-1" style={{ color: "var(--muted)" }}>
              {cracks} cracks · Combo ×{combo}
            </p>
          </div>
          <button
            onClick={reset}
            className="w-full py-4 rounded-2xl font-bold text-lg text-white shadow-lg active:scale-95 transition-transform"
            style={{ background: "linear-gradient(135deg, #7c3aed, #c026d3)" }}
          >
            🔄 Play Again
          </button>
        </div>
      )}
    </div>
  );
}
