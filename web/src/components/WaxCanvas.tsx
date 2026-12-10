import {
  useCallback, useEffect, useRef, useState, type PointerEvent,
} from "react";
import { type GamePhase } from "../screens/GameScreen";
import { type SlimeColor, type WaxColor } from "../data/colors";

interface Props {
  phase: GamePhase;
  slimeColor: SlimeColor;
  waxColor: WaxColor;
  hardenProgress: number;
  cracks: number;
  showParticles: boolean;
  onPourComplete: () => void;
  onCrack: (x: number, y: number) => void;
  onComboReset: () => void;
}

interface CrackLine {
  x: number; y: number;
  angle: number;
  length: number;
  width: number;
  branches: { angle: number; length: number }[];
}

interface Particle {
  x: number; y: number;
  vx: number; vy: number;
  life: number;
  maxLife: number;
  color: string;
  size: number;
}

export function WaxCanvas({
  phase, slimeColor, waxColor, hardenProgress, cracks, showParticles,
  onPourComplete, onCrack, onComboReset,
}: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pourRef = useRef(0); // 0–1 pour progress
  const animRef = useRef<number>(0);
  const crackLinesRef = useRef<CrackLine[]>([]);
  const particlesRef = useRef<Particle[]>([]);
  const lastPointerRef = useRef<{ x: number; y: number } | null>(null);
  const [pourProgress, setPourProgress] = useState(0);
  const pourCompleteCalledRef = useRef(false);

  // Reset crack lines when phase changes to crack
  useEffect(() => {
    if (phase === "crack") {
      crackLinesRef.current = [];
      pourCompleteCalledRef.current = false;
    }
    if (phase === "pour") {
      pourRef.current = 0;
      setPourProgress(0);
      pourCompleteCalledRef.current = false;
    }
  }, [phase]);

  const getCanvas = () => canvasRef.current;

  const drawSlime = useCallback((ctx: CanvasRenderingContext2D, w: number, h: number) => {
    // Slime base
    const grad = ctx.createRadialGradient(w * 0.5, h * 0.6, w * 0.05, w * 0.5, h * 0.55, w * 0.55);
    grad.addColorStop(0, slimeColor.highlight);
    grad.addColorStop(0.5, slimeColor.base);
    grad.addColorStop(1, slimeColor.shadow);
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.ellipse(w * 0.5, h * 0.62, w * 0.44, h * 0.28, 0, 0, Math.PI * 2);
    ctx.fill();

    // Slime shine
    ctx.fillStyle = slimeColor.highlight + "88";
    ctx.beginPath();
    ctx.ellipse(w * 0.38, h * 0.52, w * 0.1, h * 0.05, -0.4, 0, Math.PI * 2);
    ctx.fill();

    // Slime drips
    for (let i = 0; i < 4; i++) {
      const dx = w * (0.25 + i * 0.17);
      const dy = h * 0.72 + Math.sin(i * 1.5) * h * 0.04;
      ctx.fillStyle = slimeColor.base;
      ctx.beginPath();
      ctx.ellipse(dx, dy, w * 0.025, h * 0.04, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }, [slimeColor]);

  const drawWaxLayer = useCallback((
    ctx: CanvasRenderingContext2D, w: number, h: number,
    progress: number, harden: number,
  ) => {
    if (progress <= 0) return;

    const waxH = h * 0.32 * progress;
    const topY = h * 0.42 - waxH * 0.3;

    // Wax body
    const grad = ctx.createLinearGradient(0, topY, w, topY + waxH);
    grad.addColorStop(0, waxColor.light);
    grad.addColorStop(0.4, waxColor.light + "dd");
    grad.addColorStop(1, waxColor.dark);
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(w * 0.08, topY + waxH * 0.3);
    ctx.quadraticCurveTo(w * 0.5, topY, w * 0.92, topY + waxH * 0.3);
    ctx.quadraticCurveTo(w * 0.95, topY + waxH, w * 0.5, topY + waxH * 1.1);
    ctx.quadraticCurveTo(w * 0.05, topY + waxH, w * 0.08, topY + waxH * 0.3);
    ctx.closePath();
    ctx.fill();

    // Hardening overlay (opacity increases with harden)
    if (harden > 0) {
      const hardenGrad = ctx.createLinearGradient(0, topY, 0, topY + waxH);
      hardenGrad.addColorStop(0, waxColor.light + Math.round(harden * 0x44).toString(16).padStart(2, "0"));
      hardenGrad.addColorStop(1, waxColor.dark + Math.round(harden * 0x22).toString(16).padStart(2, "0"));
      ctx.fillStyle = hardenGrad;
      ctx.beginPath();
      ctx.moveTo(w * 0.08, topY + waxH * 0.3);
      ctx.quadraticCurveTo(w * 0.5, topY, w * 0.92, topY + waxH * 0.3);
      ctx.quadraticCurveTo(w * 0.95, topY + waxH, w * 0.5, topY + waxH * 1.1);
      ctx.quadraticCurveTo(w * 0.05, topY + waxH, w * 0.08, topY + waxH * 0.3);
      ctx.closePath();
      ctx.fill();
    }

    // Wax shine
    ctx.fillStyle = "#ffffff33";
    ctx.beginPath();
    ctx.ellipse(w * 0.35, topY + waxH * 0.25, w * 0.14, waxH * 0.1, -0.3, 0, Math.PI * 2);
    ctx.fill();

    // Wax drips on edges
    if (progress > 0.3) {
      const dripPositions = [0.18, 0.72, 0.85];
      dripPositions.forEach((dx, i) => {
        const dripLen = waxH * (0.15 + i * 0.08) * Math.min(progress, 1);
        const dripGrad = ctx.createLinearGradient(0, topY + waxH, 0, topY + waxH + dripLen);
        dripGrad.addColorStop(0, waxColor.dark);
        dripGrad.addColorStop(1, waxColor.dark + "00");
        ctx.fillStyle = dripGrad;
        ctx.beginPath();
        ctx.ellipse(w * dx, topY + waxH + dripLen * 0.5, w * 0.018, dripLen * 0.6, 0, 0, Math.PI * 2);
        ctx.fill();
      });
    }
  }, [waxColor]);

  const drawCracks = useCallback((ctx: CanvasRenderingContext2D, w: number, h: number) => {
    crackLinesRef.current.forEach(crack => {
      const startX = crack.x;
      const startY = crack.y;

      ctx.strokeStyle = waxColor.crack;
      ctx.lineWidth = crack.width;
      ctx.lineCap = "round";

      // Main crack line
      ctx.beginPath();
      ctx.moveTo(startX, startY);
      const endX = startX + Math.cos(crack.angle) * crack.length;
      const endY = startY + Math.sin(crack.angle) * crack.length;
      // Jagged crack
      const mid1X = (startX + endX) / 2 + (Math.random() - 0.5) * 20;
      const mid1Y = (startY + endY) / 2 + (Math.random() - 0.5) * 20;
      ctx.quadraticCurveTo(mid1X, mid1Y, endX, endY);
      ctx.stroke();

      // Branches
      crack.branches.forEach(branch => {
        const bStartX = startX + Math.cos(crack.angle) * crack.length * 0.4;
        const bStartY = startY + Math.sin(crack.angle) * crack.length * 0.4;
        ctx.lineWidth = crack.width * 0.5;
        ctx.beginPath();
        ctx.moveTo(bStartX, bStartY);
        ctx.lineTo(
          bStartX + Math.cos(branch.angle) * branch.length,
          bStartY + Math.sin(branch.angle) * branch.length,
        );
        ctx.stroke();
      });

      // Shadow under crack
      ctx.strokeStyle = "#00000033";
      ctx.lineWidth = crack.width * 1.5;
      ctx.beginPath();
      ctx.moveTo(startX + 1, startY + 1);
      ctx.quadraticCurveTo(mid1X + 1, mid1Y + 1, endX + 1, endY + 1);
      ctx.stroke();
    });
  }, [waxColor]);

  const drawParticles = useCallback((ctx: CanvasRenderingContext2D) => {
    particlesRef.current = particlesRef.current.filter(p => p.life > 0);
    particlesRef.current.forEach(p => {
      const alpha = p.life / p.maxLife;
      ctx.globalAlpha = alpha;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size * alpha, 0, Math.PI * 2);
      ctx.fill();
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.15; // gravity
      p.life--;
    });
    ctx.globalAlpha = 1;
  }, []);

  const drawPourStream = useCallback((ctx: CanvasRenderingContext2D, w: number, h: number, progress: number) => {
    if (progress >= 1) return;
    // Animated wax stream from top
    const streamX = w * 0.5 + Math.sin(progress * 15) * w * 0.03;
    const streamY = h * 0.05;
    const streamEndY = h * 0.42 + (h * 0.1 * progress);

    const streamGrad = ctx.createLinearGradient(0, streamY, 0, streamEndY);
    streamGrad.addColorStop(0, waxColor.light);
    streamGrad.addColorStop(1, waxColor.dark);
    ctx.fillStyle = streamGrad;
    ctx.beginPath();
    ctx.moveTo(streamX - w * 0.015, streamY);
    ctx.quadraticCurveTo(streamX - w * 0.02, streamEndY * 0.5, streamX - w * 0.03, streamEndY);
    ctx.quadraticCurveTo(streamX, streamEndY + 5, streamX + w * 0.03, streamEndY);
    ctx.quadraticCurveTo(streamX + w * 0.02, streamEndY * 0.5, streamX + w * 0.015, streamY);
    ctx.closePath();
    ctx.fill();

    // Candle at top
    ctx.fillStyle = waxColor.light;
    ctx.fillRect(streamX - w * 0.06, streamY - h * 0.08, w * 0.12, h * 0.08);
    ctx.fillStyle = waxColor.dark;
    ctx.fillRect(streamX - w * 0.045, streamY - h * 0.085, w * 0.09, h * 0.015);

    // Flame
    const flameY = streamY - h * 0.13;
    const flameGrad = ctx.createRadialGradient(streamX, flameY + 8, 2, streamX, flameY, 14);
    flameGrad.addColorStop(0, "#fff7ed");
    flameGrad.addColorStop(0.3, "#fbbf24");
    flameGrad.addColorStop(0.7, "#f97316");
    flameGrad.addColorStop(1, "#f9731600");
    ctx.fillStyle = flameGrad;
    ctx.beginPath();
    ctx.moveTo(streamX, flameY - 14);
    ctx.quadraticCurveTo(streamX + 8, flameY, streamX, flameY + 10);
    ctx.quadraticCurveTo(streamX - 8, flameY, streamX, flameY - 14);
    ctx.fill();
  }, [waxColor]);

  const draw = useCallback(() => {
    const canvas = getCanvas();
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const { width: w, height: h } = canvas;

    ctx.clearRect(0, 0, w, h);

    // Background
    const bgGrad = ctx.createLinearGradient(0, 0, 0, h);
    bgGrad.addColorStop(0, "#fafaf9");
    bgGrad.addColorStop(1, "#f5f5f4");
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, w, h);

    // Surface
    ctx.fillStyle = "#e7e5e4";
    ctx.beginPath();
    ctx.roundRect(w * 0.04, h * 0.55, w * 0.92, h * 0.38, 20);
    ctx.fill();

    drawSlime(ctx, w, h);

    if (phase === "pour") {
      // Animate pour
      pourRef.current = Math.min(pourRef.current + 0.012, 1);
      setPourProgress(pourRef.current);
      drawWaxLayer(ctx, w, h, pourRef.current, 0);
      drawPourStream(ctx, w, h, pourRef.current);
      if (pourRef.current >= 1 && !pourCompleteCalledRef.current) {
        pourCompleteCalledRef.current = true;
        setTimeout(onPourComplete, 100);
      }
    }

    if (phase === "harden") {
      drawWaxLayer(ctx, w, h, 1, hardenProgress);
      // Hardening ripple effect
      if (hardenProgress < 1) {
        const rippleR = hardenProgress * w * 0.5;
        ctx.strokeStyle = waxColor.light + "66";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(w * 0.5, h * 0.52, rippleR, 0, Math.PI * 2);
        ctx.stroke();
      }
    }

    if (phase === "crack" || phase === "done") {
      drawWaxLayer(ctx, w, h, 1, 1);
      drawCracks(ctx, w, h);
      if (showParticles) drawParticles(ctx);

      // Crack prompt
      if (phase === "crack" && cracks < 12) {
        ctx.fillStyle = "#00000022";
        ctx.font = `bold ${w * 0.045}px Manrope, sans-serif`;
        ctx.textAlign = "center";
        ctx.fillText("Tap to crack!", w * 0.5, h * 0.9);
      }
    }

    animRef.current = requestAnimationFrame(draw);
  }, [phase, hardenProgress, cracks, showParticles, drawSlime, drawWaxLayer, drawPourStream, drawCracks, drawParticles, onPourComplete, waxColor]);

  useEffect(() => {
    animRef.current = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(animRef.current);
  }, [draw]);

  const handlePointer = useCallback((e: PointerEvent<HTMLCanvasElement>) => {
    if (phase !== "crack") return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const x = (e.clientX - rect.left) * scaleX;
    const y = (e.clientY - rect.top) * scaleY;
    const w = canvas.width;
    const h = canvas.height;

    // Only crack in the wax zone
    if (y < h * 0.3 || y > h * 0.75) {
      onComboReset();
      return;
    }

    // Add crack line
    const angle = Math.random() * Math.PI * 2;
    const length = 30 + Math.random() * 50;
    const branches = Array.from({ length: 2 + Math.floor(Math.random() * 3) }, () => ({
      angle: angle + (Math.random() - 0.5) * 1.5,
      length: 10 + Math.random() * 25,
    }));
    crackLinesRef.current.push({ x, y, angle, length, width: 1.5 + Math.random() * 1.5, branches });

    // Particles
    if (showParticles) {
      for (let i = 0; i < 8; i++) {
        const pAngle = Math.random() * Math.PI * 2;
        const speed = 1 + Math.random() * 3;
        particlesRef.current.push({
          x, y,
          vx: Math.cos(pAngle) * speed,
          vy: Math.sin(pAngle) * speed - 2,
          life: 20 + Math.random() * 20,
          maxLife: 40,
          color: [waxColor.light, waxColor.dark, waxColor.crack][Math.floor(Math.random() * 3)],
          size: 2 + Math.random() * 3,
        });
      }
    }

    lastPointerRef.current = { x, y };
    onCrack(x, y);
  }, [phase, onCrack, onComboReset, showParticles, waxColor]);

  return (
    <div className="flex flex-col gap-3">
      <canvas
        ref={canvasRef}
        width={420}
        height={380}
        className="w-full rounded-2xl shadow-xl cursor-pointer select-none touch-none"
        style={{
          border: "2px solid var(--line)",
          maxHeight: "55vw",
          objectFit: "contain",
          cursor: phase === "crack" ? "crosshair" : "default",
        }}
        onPointerDown={handlePointer}
        aria-label={
          phase === "crack"
            ? "Wax slab — tap or click to crack it"
            : phase === "pour"
            ? "Pouring wax over slime"
            : phase === "harden"
            ? "Wax is hardening"
            : "Wax cracking canvas"
        }
        role="img"
      />
      {phase === "harden" && (
        <div className="flex flex-col gap-1">
          <div className="flex justify-between text-xs font-semibold" style={{ color: "var(--muted)" }}>
            <span>Hardening…</span>
            <span>{Math.round(hardenProgress * 100)}%</span>
          </div>
          <div className="h-3 rounded-full overflow-hidden" style={{ background: "var(--line)" }}>
            <div
              className="h-full rounded-full transition-all"
              style={{
                width: `${hardenProgress * 100}%`,
                background: `linear-gradient(90deg, ${waxColor.light}, ${waxColor.dark})`,
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
