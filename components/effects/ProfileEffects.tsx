import { useEffect, useRef } from "react";

export type ProfileEffectType = "rain" | "snow" | "confetti" | "matrix" | "stars" | "leaves";

/**
 * Full-page animated background effect layer for public profiles (Pro feature).
 * Pure canvas, pointer-events disabled so it never blocks clicks/links.
 */
export function ProfileEffects({ effect }: { effect: ProfileEffectType | null | undefined }) {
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

    const handleResize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width;
      canvas.height = height;
    };
    window.addEventListener("resize", handleResize);

    let rafId = 0;

    if (effect === "rain") {
      const drops = Array.from({ length: 150 }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        len: Math.random() * 16 + 10,
        speed: Math.random() * 6 + 8,
      }));
      const tick = () => {
        ctx.clearRect(0, 0, width, height);
        ctx.strokeStyle = "rgba(174, 213, 255, 0.5)";
        ctx.lineWidth = 1;
        for (const d of drops) {
          ctx.beginPath();
          ctx.moveTo(d.x, d.y);
          ctx.lineTo(d.x, d.y + d.len);
          ctx.stroke();
          d.y += d.speed;
          if (d.y > height) { d.y = -d.len; d.x = Math.random() * width; }
        }
        rafId = requestAnimationFrame(tick);
      };
      rafId = requestAnimationFrame(tick);
    }

    else if (effect === "snow") {
      const flakes = Array.from({ length: 100 }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        r: Math.random() * 3 + 1.5,
        speed: Math.random() * 1 + 0.5,
        drift: Math.random() * 1 - 0.5,
      }));
      const tick = () => {
        ctx.clearRect(0, 0, width, height);
        ctx.fillStyle = "rgba(255,255,255,0.85)";
        for (const f of flakes) {
          ctx.beginPath();
          ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
          ctx.fill();
          f.y += f.speed;
          f.x += f.drift;
          if (f.y > height) { f.y = -5; f.x = Math.random() * width; }
        }
        rafId = requestAnimationFrame(tick);
      };
      rafId = requestAnimationFrame(tick);
    }

    else if (effect === "confetti") {
      const colors = ["#ff8c00", "#e52e71", "#4facfe", "#43e97b", "#fbbf24", "#f47fff"];
      const pieces = Array.from({ length: 90 }, () => ({
        x: Math.random() * width,
        y: Math.random() * height - height,
        w: Math.random() * 6 + 4,
        h: Math.random() * 10 + 6,
        speed: Math.random() * 2 + 1.5,
        rot: Math.random() * 360,
        rotSpeed: (Math.random() - 0.5) * 8,
        color: colors[Math.floor(Math.random() * colors.length)],
        drift: Math.random() * 2 - 1,
      }));
      const tick = () => {
        ctx.clearRect(0, 0, width, height);
        for (const p of pieces) {
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate((p.rot * Math.PI) / 180);
          ctx.fillStyle = p.color;
          ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
          ctx.restore();
          p.y += p.speed;
          p.x += p.drift;
          p.rot += p.rotSpeed;
          if (p.y > height) { p.y = -10; p.x = Math.random() * width; }
        }
        rafId = requestAnimationFrame(tick);
      };
      rafId = requestAnimationFrame(tick);
    }

    else if (effect === "matrix") {
      const fontSize = 15;
      const columns = Math.floor(width / fontSize);
      const drops = new Array(columns).fill(0).map(() => Math.random() * -50);
      const chars = "アイウエオカキクケコサシスセソ0123456789ABCDEFGHIJ";
      const tick = () => {
        ctx.fillStyle = "rgba(0,0,0,0.08)";
        ctx.fillRect(0, 0, width, height);
        ctx.fillStyle = "#22c55e";
        ctx.font = `${fontSize}px monospace`;
        for (let i = 0; i < drops.length; i++) {
          const char = chars[Math.floor(Math.random() * chars.length)];
          ctx.fillText(char, i * fontSize, drops[i] * fontSize);
          if (drops[i] * fontSize > height && Math.random() > 0.975) drops[i] = 0;
          drops[i]++;
        }
        rafId = requestAnimationFrame(tick);
      };
      rafId = requestAnimationFrame(tick);
    }

    else if (effect === "stars") {
      const stars = Array.from({ length: 120 }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        r: Math.random() * 1.6 + 0.4,
        phase: Math.random() * Math.PI * 2,
      }));
      let t = 0;
      const tick = () => {
        t += 0.03;
        ctx.clearRect(0, 0, width, height);
        ctx.fillStyle = "#ffffff";
        for (const s of stars) {
          const alpha = 0.4 + 0.6 * Math.abs(Math.sin(t + s.phase));
          ctx.save();
          ctx.globalAlpha = alpha;
          ctx.beginPath();
          ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
        rafId = requestAnimationFrame(tick);
      };
      rafId = requestAnimationFrame(tick);
    }

    else if (effect === "leaves") {
      const leafColors = ["#8a5a2b", "#b8763c", "#6e4423", "#c98f4f", "#4a3018"];
      const leaves = Array.from({ length: 45 }, () => ({
        x: Math.random() * width,
        y: Math.random() * height - height,
        size: Math.random() * 10 + 8,
        speed: Math.random() * 1.1 + 0.5,
        drift: Math.random() * 1.4 - 0.7,
        rot: Math.random() * 360,
        rotSpeed: (Math.random() - 0.5) * 3,
        sway: Math.random() * Math.PI * 2,
        swaySpeed: Math.random() * 0.02 + 0.01,
        color: leafColors[Math.floor(Math.random() * leafColors.length)],
      }));
      // Soft glowing dust motes drifting slowly, like light catching floating debris
      const motes = Array.from({ length: 60 }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        r: Math.random() * 1.4 + 0.4,
        speed: Math.random() * 0.4 + 0.1,
        drift: Math.random() * 0.6 - 0.3,
        phase: Math.random() * Math.PI * 2,
      }));
      let t = 0;
      const drawLeaf = (size: number) => {
        ctx.beginPath();
        ctx.moveTo(0, -size);
        ctx.bezierCurveTo(size * 0.8, -size * 0.6, size * 0.8, size * 0.6, 0, size);
        ctx.bezierCurveTo(-size * 0.8, size * 0.6, -size * 0.8, -size * 0.6, 0, -size);
        ctx.closePath();
      };
      const tick = () => {
        t += 0.02;
        ctx.clearRect(0, 0, width, height);

        for (const m of motes) {
          const alpha = 0.25 + 0.35 * Math.abs(Math.sin(t * 1.5 + m.phase));
          ctx.save();
          ctx.globalAlpha = alpha;
          ctx.fillStyle = "#fff6e8";
          ctx.shadowBlur = 4;
          ctx.shadowColor = "#fff6e8";
          ctx.beginPath();
          ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
          m.y -= m.speed;
          m.x += m.drift + Math.sin(t + m.phase) * 0.2;
          if (m.y < -5) { m.y = height + 5; m.x = Math.random() * width; }
          if (m.x < -5) m.x = width + 5;
          if (m.x > width + 5) m.x = -5;
        }

        for (const l of leaves) {
          ctx.save();
          ctx.translate(l.x, l.y);
          ctx.rotate((l.rot * Math.PI) / 180);
          ctx.globalAlpha = 0.85;
          ctx.fillStyle = l.color;
          drawLeaf(l.size);
          ctx.fill();
          ctx.restore();
          l.y += l.speed;
          l.sway += l.swaySpeed;
          l.x += l.drift + Math.sin(l.sway) * 0.6;
          l.rot += l.rotSpeed;
          if (l.y > height + 20) { l.y = -20; l.x = Math.random() * width; }
          if (l.x < -20) l.x = width + 20;
          if (l.x > width + 20) l.x = -20;
        }

        rafId = requestAnimationFrame(tick);
      };
      rafId = requestAnimationFrame(tick);
    }

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", handleResize);
    };
  }, [effect]);

  if (!effect) return null;

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none z-[5]"
      aria-hidden="true"
    />
  );
}
