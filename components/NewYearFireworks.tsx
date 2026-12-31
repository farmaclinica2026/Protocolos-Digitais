import React, { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { Sparkles } from 'lucide-react';

interface NewYearFireworksProps {
  onComplete?: () => void;
}

interface TrailPoint {
  x: number;
  y: number;
}

interface Rocket {
  x: number;
  y: number;
  vx: number;
  vy: number;
  targetY: number;
  color: string;
  trail: TrailPoint[];
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  alpha: number;
  decay: number;
  size: number;
  twinkle: boolean;
  trail: TrailPoint[];
}

const PALETTES: string[][] = [
  ['#FFD166', '#FDE68A', '#FFFBEB', '#F59E0B'], // Dourado / champanhe
  ['#38BDF8', '#BAE6FD', '#FFFFFF', '#60A5FA'], // Azul celeste / branco
  ['#5EEAD4', '#CCFBF1', '#FFD166', '#FFFFFF'], // Turquesa / dourado
  ['#FBBF24', '#FFFFFF', '#93C5FD', '#FDE68A'], // Dourado / azul claro
];

const LAUNCH_SCHEDULE_MS = [120, 480, 920, 1450, 1950, 2500, 3100, 3700];
const TOTAL_DURATION_MS = 6200;

const NewYearFireworks: React.FC<NewYearFireworksProps> = ({ onComplete }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const shouldReduceMotion = useReducedMotion();
  const [fadingOut, setFadingOut] = useState(false);

  useEffect(() => {
    const fadeTimer = window.setTimeout(() => setFadingOut(true), TOTAL_DURATION_MS - 900);
    const doneTimer = window.setTimeout(() => {
      onComplete?.();
    }, TOTAL_DURATION_MS);

    return () => {
      window.clearTimeout(fadeTimer);
      window.clearTimeout(doneTimer);
    };
  }, [onComplete]);

  useEffect(() => {
    if (shouldReduceMotion) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let width = window.innerWidth;
    let height = window.innerHeight;

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const rockets: Rocket[] = [];
    const particles: Particle[] = [];

    const spawnBurst = (cx: number, cy: number, palette: string[], count = 46) => {
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.16;
        const speed = 1.6 + Math.random() * 4.4;
        particles.push({
          x: cx,
          y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          color: palette[Math.floor(Math.random() * palette.length)],
          alpha: 1,
          decay: 0.011 + Math.random() * 0.012,
          size: 1.6 + Math.random() * 2.1,
          twinkle: Math.random() > 0.45,
          trail: [],
        });
      }

      // Anel interno delicado para dar volume aos fogos
      const innerCount = 16;
      const accent = palette[0];
      for (let i = 0; i < innerCount; i++) {
        const angle = (Math.PI * 2 * i) / innerCount;
        const speed = 0.8 + Math.random() * 1.1;
        particles.push({
          x: cx,
          y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          color: accent,
          alpha: 0.95,
          decay: 0.016 + Math.random() * 0.01,
          size: 1.4 + Math.random() * 1.1,
          twinkle: true,
          trail: [],
        });
      }
    };

    const launchRocket = (index: number) => {
      const sideMargin = Math.max(48, width * 0.14);
      const startX = sideMargin + Math.random() * Math.max(60, width - sideMargin * 2);
      const targetY = height * (0.14 + Math.random() * 0.28);
      const palette = PALETTES[index % PALETTES.length];
      rockets.push({
        x: startX,
        y: height * 0.78 + Math.random() * (height * 0.18),
        vx: (Math.random() - 0.5) * 1.6,
        vy: -(8.2 + Math.random() * 2.6),
        targetY,
        color: palette[0],
        trail: [],
      });
    };

    const timers: number[] = [];
    LAUNCH_SCHEDULE_MS.forEach((delay, idx) => {
      timers.push(
        window.setTimeout(() => {
          launchRocket(idx);
          if (idx === 1 || idx === 4 || idx === 7) {
            timers.push(window.setTimeout(() => launchRocket(idx + 2), 160));
          }
        }, delay)
      );
    });

    let animId = 0;
    let lastTime = performance.now();

    const frame = (now: number) => {
      const dt = Math.min((now - lastTime) / 16.6667, 2.2);
      lastTime = now;

      ctx.clearRect(0, 0, width, height);

      // Atualiza foguetes subindo
      for (let i = rockets.length - 1; i >= 0; i--) {
        const r = rockets[i];
        r.trail.push({ x: r.x, y: r.y });
        if (r.trail.length > 7) r.trail.shift();

        r.x += r.vx * dt;
        r.y += r.vy * dt;
        r.vy += 0.08 * dt;

        // Desenha rastro
        for (let t = 0; t < r.trail.length; t++) {
          const pt = r.trail[t];
          const progress = (t + 1) / r.trail.length;
          ctx.globalAlpha = progress * 0.65;
          ctx.fillStyle = r.color;
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, 1.8 * progress, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.globalAlpha = 1;
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(r.x, r.y, 2.4, 0, Math.PI * 2);
        ctx.fill();

        if (r.y <= r.targetY || r.vy >= -0.8) {
          const palette = PALETTES[Math.floor(Math.random() * PALETTES.length)];
          const isMobile = width < 640;
          spawnBurst(r.x, r.y, palette, isMobile ? 36 : 52);
          rockets.splice(i, 1);
        }
      }

      // Atualiza faíscas das explosões
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.trail.push({ x: p.x, y: p.y });
        if (p.trail.length > 5) p.trail.shift();

        p.vx *= Math.pow(0.965, dt);
        p.vy *= Math.pow(0.965, dt);
        p.vy += 0.065 * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.alpha -= p.decay * dt;

        if (p.alpha <= 0.02) {
          particles.splice(i, 1);
          continue;
        }

        const flicker = p.twinkle ? 0.72 + Math.random() * 0.28 : 1;

        for (let t = 0; t < p.trail.length; t++) {
          const pt = p.trail[t];
          const progress = (t + 1) / p.trail.length;
          ctx.globalAlpha = Math.max(0, p.alpha * progress * 0.35 * flicker);
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, p.size * 0.75 * progress, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.globalAlpha = Math.max(0, p.alpha * flicker);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.globalAlpha = 1;
      animId = window.requestAnimationFrame(frame);
    };

    animId = window.requestAnimationFrame(frame);

    return () => {
      window.removeEventListener('resize', resize);
      timers.forEach((id) => window.clearTimeout(id));
      window.cancelAnimationFrame(animId);
    };
  }, [shouldReduceMotion]);

  return (
    <motion.div
      aria-hidden="true"
      initial={{ opacity: 0 }}
      animate={{ opacity: fadingOut ? 0 : 1 }}
      transition={{ duration: fadingOut ? 0.85 : 0.25, ease: 'easeInOut' }}
      className="fixed inset-0 z-50 pointer-events-none overflow-hidden"
    >
      {!shouldReduceMotion && (
        <canvas ref={canvasRef} className="w-full h-full block" />
      )}

      <motion.div
        initial={{ opacity: 0, y: -14, scale: 0.94 }}
        animate={{ opacity: fadingOut ? 0 : 1, y: fadingOut ? -8 : 0, scale: 1 }}
        transition={{ duration: 0.45, ease: 'easeOut' }}
        className="absolute top-4 sm:top-5 left-1/2 -translate-x-1/2 px-4 py-2 rounded-2xl bg-[#0B2D66]/90 border border-[#FCD34D]/60 shadow-[0_10px_28px_rgba(7,35,93,0.35)] backdrop-blur-sm flex items-center gap-2 whitespace-nowrap"
      >
        <Sparkles className="w-4 h-4 text-[#FCD34D] flex-shrink-0" />
        <span className="text-xs sm:text-sm font-bold text-white tracking-wide">
          Feliz Ano Novo <span className="text-[#FDE68A]">2027</span>!
        </span>
        <Sparkles className="w-4 h-4 text-[#FCD34D] flex-shrink-0" />
      </motion.div>
    </motion.div>
  );
};

export default NewYearFireworks;
