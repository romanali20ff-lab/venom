import { useEffect, useRef } from "react";

export type CursorEffectType = "sparkle" | "fire" | "glow" | "bubbles";

const EFFECT_COLORS: Record<CursorEffectType, string[]> = {
  sparkle: ["#ff8c00", "#ffd700", "#ffffff"],
  fire: ["#ff4500", "#ff8c00", "#ffd700"],
  glow: ["#c850ff", "#f47fff", "#ffffff"],
  bubbles: ["#4facfe", "#00f2fe", "#ffffff"],
};

/**
 * Renders an animated particle trail that follows the visitor's cursor.
 * Pure canvas overlay — doesn't interfere with page interaction.
 */
export function CursorTrail({ effect }: { effect: CursorEffectType | null | undefined }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!effect) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    canvas.width = width;
    canvas.height = height;

    const colors = EFFECT_COLORS[effect] || EFFECT_COLORS.sparkle;

    type Particle = {
      x: number; y: number; vx: number; vy: number;
      life: number; maxLife: number; size: number; color: string;
    };
    let particles: Particle[] = [];
    let mouseX = width / 2;
    let mouseY = height / 2;
    let rafId = 0;
    let lastSpawn = 0;

    const handleResize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width;
      canvas.height = height;
    };

    const handleMove = (e: MouseEvent) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
    };
    const handleTouch = (e: TouchEvent) => {
      const t = e.touches[0];
      if (t) { mouseX = t.clientX; mouseY = t.clientY; }
    };

    window.addEventListener("resize", handleResize);
    window.addEventListener("mousemove", handleMove);
    window.addEventListener("touchmove", handleTouch);

    const spawn = () => {
      const color = colors[Math.floor(Math.random() * colors.length)];
      if (effect === "bubbles") {
        particles.push({
          x: mouseX + (Math.random() - 0.5) * 10,
          y: mouseY,
          vx: (Math.random() - 0.5) * 0.6,
          vy: -Math.random() * 1.5 - 0.5,
          life: 0, maxLife: 60 + Math.random() * 30,
          size: Math.random() * 5 + 3, color,
        });
      } else if (effect === "fire") {
        particles.push({
          x: mouseX + (Math.random() - 0.5) * 6,
          y: mouseY + (Math.random() - 0.5) * 6,
          vx: (Math.random() - 0.5) * 0.8,
          vy: -Math.random() * 1.8 - 0.3,
          life: 0, maxLife: 30 + Math.random() * 15,
          size: Math.random() * 4 + 2, color,
        });
      } else {
        // sparkle / glow
        particles.push({
          x: mouseX, y: mouseY,
          vx: (Math.random() - 0.5) * 2,
          vy: (Math.random() - 0.5) * 2,
          life: 0, maxLife: 35 + Math.random() * 20,
          size: Math.random() * 3 + 1.5, color,
        });
      }
    };

    const tick = (t: number) => {
      if (t - lastSpawn > 20) {
        spawn();
        lastSpawn = t;
      }
      ctx.clearRect(0, 0, width, height);
      particles = particles.filter((p) => p.life < p.maxLife);
      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        p.life += 1;
        const alpha = 1 - p.life / p.maxLife;
        ctx.save();
        ctx.globalAlpha = Math.max(alpha, 0);
        ctx.fillStyle = p.color;
        if (effect === "glow") {
          ctx.shadowBlur = 12;
          ctx.shadowColor = p.color;
        }
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * alpha + 0.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("mousemove", handleMove);
      window.removeEventListener("touchmove", handleTouch);
    };
  }, [effect]);

  if (!effect) return null;

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none z-[999]"
      aria-hidden="true"
    />
  );
}
