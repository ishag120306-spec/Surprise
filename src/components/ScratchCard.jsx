import { useEffect, useRef, useState } from 'react';
import confetti from 'canvas-confetti';
import { Gift, CheckCircle2, RotateCcw } from 'lucide-react';

export default function ScratchCard({ coupon, onRevealed }) {
  const canvasRef = useRef(null);
  const containerRef = useRef(null);
  const isDrawingRef = useRef(false);
  const lastPosRef = useRef(null);
  const checkCounterRef = useRef(0);
  const [revealed, setRevealed] = useState(false);

  const paintFoil = () => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const rect = container.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(240, Math.floor(rect.width * dpr));
    canvas.height = Math.max(150, Math.floor(rect.height * dpr));
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const w = rect.width;
    const h = rect.height;

    // Rose-gold metallic foil gradient
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, '#c89b54');
    grad.addColorStop(0.28, '#f6d89c');
    grad.addColorStop(0.55, '#e89cb0');
    grad.addColorStop(0.82, '#f0c477');
    grad.addColorStop(1, '#b57b5b');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Subtle shimmer lines
    ctx.strokeStyle = 'rgba(255,255,255,0.22)';
    ctx.lineWidth = 1;
    for (let i = -h; i < w + h; i += 14) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i + h, h);
      ctx.stroke();
    }

    // Center prompt on foil
    ctx.fillStyle = 'rgba(34, 18, 28, 0.85)';
    ctx.font = '600 13px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(coupon.foilLabel || 'Scratch here ✨', w / 2, h / 2 - 8);

    ctx.fillStyle = 'rgba(34, 18, 28, 0.6)';
    ctx.font = '500 11px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Drag finger / mouse', w / 2, h / 2 + 12);

    ctx.globalCompositeOperation = 'source-over';
  };

  useEffect(() => {
    const raf = window.requestAnimationFrame(() => paintFoil());
    const onResize = () => {
      if (!revealed) paintFoil();
    };
    window.addEventListener('resize', onResize);
    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener('resize', onResize);
    };
  }, [coupon.foilLabel, revealed]);

  const checkProgress = () => {
    const canvas = canvasRef.current;
    if (!canvas || revealed) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const { width, height } = canvas;
    const pixels = ctx.getImageData(0, 0, width, height).data;
    let transparent = 0;
    let total = 0;
    // Sample every 16th pixel for instant speed
    for (let i = 3; i < pixels.length; i += 64) {
      total += 1;
      if (pixels[i] < 40) transparent += 1;
    }

    if (total > 0 && transparent / total > 0.42) {
      setRevealed(true);
      onRevealed?.(coupon.id);
      const rect = canvas.getBoundingClientRect();
      confetti({
        particleCount: 45,
        spread: 60,
        origin: {
          x: (rect.left + rect.width / 2) / window.innerWidth,
          y: (rect.top + rect.height / 2) / window.innerHeight,
        },
        colors: ['#f4c97a', '#ff6b8b', '#ffe6b3', '#ffffff'],
      });
    }
  };

  const getLocalPos = (e) => {
    const rect = canvasRef.current.getBoundingClientRect();
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    };
  };

  const scratchAt = (pos) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.globalCompositeOperation = 'destination-out';
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.lineWidth = 34;

    ctx.beginPath();
    if (lastPosRef.current) {
      ctx.moveTo(lastPosRef.current.x, lastPosRef.current.y);
    } else {
      ctx.moveTo(pos.x, pos.y);
    }
    ctx.lineTo(pos.x, pos.y);
    ctx.stroke();

    lastPosRef.current = pos;
    checkCounterRef.current += 1;
    if (checkCounterRef.current % 6 === 0) {
      checkProgress();
    }
  };

  const handleReset = () => {
    setRevealed(false);
    lastPosRef.current = null;
    window.requestAnimationFrame(() => paintFoil());
  };

  return (
    <div
      ref={containerRef}
      className="relative min-h-[172px] h-44 rounded-2xl overflow-hidden border border-[#f4c97a]/30 bg-gradient-to-br from-[#231838] via-[#141126] to-[#261428] shadow-[0_14px_35px_rgba(0,0,0,0.4)] select-none"
    >
      {/* Revealed reward layer */}
      <div className="absolute inset-0 p-5 flex flex-col justify-between">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-[10px] font-semibold tracking-[0.2em] uppercase text-[#f4c97a]">
            <Gift className="w-3.5 h-3.5" />
            {coupon.badge}
          </span>
          {revealed && (
            <button
              type="button"
              onClick={handleReset}
              className="text-[#c4bdd6]/70 hover:text-[#ffe6b3] transition p-1 cursor-pointer"
              title="Scratch again"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <div>
          <h4 className="font-display text-2xl font-semibold text-[#fff6e6] leading-tight">
            {coupon.title}
          </h4>
          <p className="mt-1.5 text-xs text-[#cfc6df] leading-relaxed">{coupon.desc}</p>
        </div>

        <div className="flex items-center justify-between pt-1 border-t border-white/10">
          <span className="font-mono text-[10px] tracking-widest text-[#ff9eb5]">
            CODE: {coupon.code}
          </span>
          <span className="inline-flex items-center gap-1 text-[11px] text-[#7de2d1]">
            <CheckCircle2 className="w-3.5 h-3.5" /> Unlocked
          </span>
        </div>
      </div>

      {/* Scratch foil overlay canvas */}
      <canvas
        ref={canvasRef}
        onPointerDown={(e) => {
          if (revealed) return;
          isDrawingRef.current = true;
          e.currentTarget.setPointerCapture?.(e.pointerId);
          lastPosRef.current = null;
          scratchAt(getLocalPos(e));
        }}
        onPointerMove={(e) => {
          if (!isDrawingRef.current || revealed) return;
          scratchAt(getLocalPos(e));
        }}
        onPointerUp={() => {
          isDrawingRef.current = false;
          lastPosRef.current = null;
          checkProgress();
        }}
        onPointerCancel={() => {
          isDrawingRef.current = false;
          lastPosRef.current = null;
        }}
        className={`absolute inset-0 w-full h-full touch-none transition-opacity duration-700 cursor-crosshair ${
          revealed ? 'opacity-0 pointer-events-none' : 'opacity-100'
        }`}
      />
    </div>
  );
}
