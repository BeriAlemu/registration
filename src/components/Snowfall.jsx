import { useEffect, useRef } from 'react';
import { prefersReducedMotion } from '../hooks';

/** One flake with its soft shadow, drawn once and stamped: blurring every flake on every frame is slow. */
function drawFlake() {
  const c = document.createElement('canvas');
  c.width = c.height = 32;
  const g = c.getContext('2d');
  g.shadowColor = 'rgba(70, 110, 160, .45)';
  g.shadowBlur = 6;
  g.fillStyle = '#ffffff';
  g.beginPath();
  g.arc(16, 16, 8, 0, Math.PI * 2);
  g.fill();
  return c;
}

/** Light snowfall over the whole page. Off for people who prefer reduced motion. */
export default function Snowfall() {
  const canvasRef = useRef(null);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const flake = drawFlake();
    let w = 0;
    let h = 0;
    let flakes = [];
    let raf = 0;
    let last = performance.now();

    const make = (fromTop) => ({
      x: Math.random() * w,
      y: fromTop ? -10 : Math.random() * h,
      r: 1 + Math.random() * 2.6,
      speed: 18 + Math.random() * 38, // px per second
      drift: 8 + Math.random() * 18,
      phase: Math.random() * Math.PI * 2,
      alpha: 0.55 + Math.random() * 0.45,
    });

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.round(Math.min(130, Math.max(45, w / 11)));
      flakes = Array.from({ length: count }, () => make(false));
    };

    const tick = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      ctx.clearRect(0, 0, w, h);
      for (const f of flakes) {
        f.phase += dt * 0.9;
        f.y += f.speed * dt;
        f.x += Math.sin(f.phase) * f.drift * dt;
        if (f.y > h + 10) Object.assign(f, make(true));
        ctx.globalAlpha = f.alpha;
        const d = f.r * 4;
        ctx.drawImage(flake, f.x - d / 2, f.y - d / 2, d, d);
      }
      raf = requestAnimationFrame(tick);
    };

    const onVisibility = () => {
      cancelAnimationFrame(raf);
      if (!document.hidden) {
        last = performance.now();
        raf = requestAnimationFrame(tick);
      }
    };

    resize();
    raf = requestAnimationFrame(tick);
    window.addEventListener('resize', resize);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  return <canvas className="snowfall" ref={canvasRef} aria-hidden="true" />;
}
