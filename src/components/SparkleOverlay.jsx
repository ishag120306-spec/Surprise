import { useEffect, useRef } from 'react';

// Subtle golden/rose sparkle particles trailing cursor clicks & mobile taps
export default function SparkleOverlay() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    let rafId = 0;
    const particles = [];
    const palette = ['#ffe6b3', '#f4c97a', '#ff9eb5', '#ff6b8b', '#ffffff'];

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();

    const spawn = (x, y, count = 8, speedBoost = 1) => {
      for (let i = 0; i < count; i += 1) {
        const angle = Math.random() * Math.PI * 2;
        const speed = (0.8 + Math.random() * 2.2) * speedBoost;
        particles.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 0.5,
          size: 1.5 + Math.random() * 2.8,
          life: 1,
          decay: 0.02 + Math.random() * 0.022,
          color: palette[Math.floor(Math.random() * palette.length)],
        });
      }
      if (particles.length > 180) {
        particles.splice(0, particles.length - 180);
      }
    };

    let lastMove = 0;
    const onMove = (e) => {
      const now = performance.now();
      if (now - lastMove < 55) return;
      lastMove = now;
      if (e.pointerType === 'touch') return;
      spawn(e.clientX, e.clientY, 1, 0.55);
    };

    const onDown = (e) => {
      spawn(e.clientX, e.clientY, 10, 1.35);
    };

    const render = () => {
      rafId = window.requestAnimationFrame(render);
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      for (let i = particles.length - 1; i >= 0; i -= 1) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.04;
        p.life -= p.decay;

        if (p.life <= 0) {
          particles.splice(i, 1);
          continue;
        }

        ctx.save();
        ctx.globalAlpha = p.life;
        ctx.fillStyle = p.color;
        ctx.shadowBlur = 10;
        ctx.shadowColor = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * p.life, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    };

    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', onDown, { passive: true });
    render();

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onDown);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 z-50 pointer-events-none"
      aria-hidden="true"
    />
  );
}
