import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import { ArrowRight, Heart, Sparkles } from 'lucide-react';

function getTimeLeft(targetISO) {
  const target = new Date(targetISO).getTime();
  const now = Date.now();
  const diff = target - now;

  if (diff <= 0) {
    return { done: true, hours: 0, minutes: 0, seconds: 0, days: 0 };
  }
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);
  return { done: false, days, hours, minutes, seconds };
}

function pad(n) {
  return String(n).padStart(2, '0');
}

export default function SceneCountdown({
  config,
  morphShape,
  onChangeMorph,
  forceUnlocked = false,
  onNext,
}) {
  const [timeLeft, setTimeLeft] = useState(() => getTimeLeft(config.targetDateISO));
  const [forceCelebrate, setForceCelebrate] = useState(forceUnlocked);

  const isCelebrating = timeLeft.done || forceCelebrate || forceUnlocked;

  useEffect(() => {
    const id = window.setInterval(() => {
      const next = getTimeLeft(config.targetDateISO);
      setTimeLeft((prev) => {
        if (!prev.done && next.done) {
          // Automatic midnight celebration!
          onChangeMorph('2027');
          confetti({
            particleCount: 140,
            spread: 110,
            origin: { y: 0.5 },
            colors: ['#f4c97a', '#ff6b8b', '#ffe6b3', '#a68aff', '#ffffff'],
          });
        }
        return next;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [config.targetDateISO, onChangeMorph]);

  const handleCelebrateNow = () => {
    setForceCelebrate(true);
    onChangeMorph('2027');
    confetti({
      particleCount: 120,
      spread: 100,
      origin: { y: 0.55 },
      colors: ['#f4c97a', '#ff6b8b', '#ffe6b3', '#a68aff', '#ffffff'],
    });
  };

  const units = [
    ...(timeLeft.days > 0 ? [{ label: 'Days', value: pad(timeLeft.days) }] : []),
    { label: 'Hours', value: pad(timeLeft.hours) },
    { label: 'Minutes', value: pad(timeLeft.minutes) },
    { label: 'Seconds', value: pad(timeLeft.seconds) },
  ];

  return (
    <motion.section
      key="scene-countdown"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -24 }}
      transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
      className="relative z-10 min-h-[100dvh] w-full flex flex-col items-center justify-between px-4 sm:px-5 pt-20 pb-24 sm:pt-24 sm:pb-12 text-center overflow-x-hidden"
    >
      {/* Top headline area — leaves center open so the 3D particle heart shines! */}
      <div className="max-w-2xl mx-auto">
        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-[10px] sm:text-xs uppercase tracking-[0.22em] sm:tracking-[0.26em] text-[#f4c97a]"
        >
          {isCelebrating
            ? config.countdownScene.celebrationEyebrow
            : config.countdownScene.preMidnightEyebrow}
        </motion.p>

        <motion.h2
          key={isCelebrating ? 'celeb' : 'pre'}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="mt-2 font-display text-[34px] sm:text-6xl font-semibold tracking-tight leading-[1.06] text-gold-gradient"
        >
          {isCelebrating
            ? config.countdownScene.celebrationTitle
            : config.countdownScene.preMidnightTitle}
        </motion.h2>
      </div>

      {/* Transparent spacer showcasing the beating 3D Heart / "2027" sculpture */}
      <div className="flex-1 min-h-[175px] sm:min-h-[250px] max-h-[320px] w-full pointer-events-none flex items-end justify-center py-3">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
          className="pointer-events-auto inline-flex items-center gap-1 sm:gap-1.5 glass-panel rounded-full p-1"
        >
          <button
            type="button"
            onClick={() => onChangeMorph('heart')}
            className={`px-3 sm:px-3.5 py-1.5 rounded-full text-[11px] sm:text-xs font-medium flex items-center gap-1.5 transition cursor-pointer whitespace-nowrap ${
              morphShape === 'heart'
                ? 'bg-gradient-to-r from-[#ff6b8b] to-[#f4c97a] text-[#160d1f]'
                : 'text-[#d8d1e8] hover:text-white'
            }`}
          >
            <Heart className="w-3.5 h-3.5" />
            <span>Heart</span>
          </button>
          <button
            type="button"
            onClick={() => onChangeMorph('2027')}
            className={`px-3 sm:px-3.5 py-1.5 rounded-full text-[11px] sm:text-xs font-medium flex items-center gap-1.5 transition cursor-pointer whitespace-nowrap ${
              morphShape === '2027'
                ? 'bg-gradient-to-r from-[#f4c97a] to-[#a68aff] text-[#160d1f]'
                : 'text-[#d8d1e8] hover:text-white'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>2027</span>
          </button>
          <button
            type="button"
            onClick={() => onChangeMorph('dhruv')}
            className={`px-3 sm:px-3.5 py-1.5 rounded-full text-[11px] sm:text-xs font-medium flex items-center gap-1.5 transition cursor-pointer whitespace-nowrap ${
              morphShape === 'dhruv'
                ? 'bg-gradient-to-r from-[#ff9eb5] to-[#ffe6b3] text-[#160d1f]'
                : 'text-[#d8d1e8] hover:text-white'
            }`}
          >
            <span>DHRUV</span>
          </button>
        </motion.div>
      </div>

      {/* Bottom countdown + controls card */}
      <div className="w-full max-w-2xl mx-auto">
        {!isCelebrating ? (
          <div className="glass-panel-warm rounded-3xl px-5 py-5 sm:px-8 sm:py-6">
            <div className="flex items-center justify-center gap-2.5 sm:gap-5">
              {units.map((u, idx) => (
                <div key={u.label} className="flex items-center gap-2.5 sm:gap-5">
                  <div className="min-w-[64px] sm:min-w-[82px]">
                    <div className="font-display text-4xl sm:text-5xl font-semibold text-[#fff5df] tabular-nums leading-none">
                      {u.value}
                    </div>
                    <div className="mt-1.5 text-[10px] sm:text-[11px] uppercase tracking-[0.2em] text-[#cfc6df]">
                      {u.label}
                    </div>
                  </div>
                  {idx < units.length - 1 && (
                    <span className="font-display text-3xl text-[#f4c97a]/70 -mt-4">:</span>
                  )}
                </div>
              ))}
            </div>
            <p className="mt-4 text-xs sm:text-sm text-[#d9d1e6]">
              {config.countdownScene.preMidnightSubtext}
            </p>
          </div>
        ) : (
          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            className="glass-panel-warm rounded-3xl px-6 py-5 sm:px-8 sm:py-6"
          >
            <p className="font-script text-2xl sm:text-3xl text-[#ffe4ab]">
              2026 → 2027 • Together Forever
            </p>
            <p className="mt-2 text-sm sm:text-base text-[#e4dced] leading-relaxed">
              {config.countdownScene.celebrationSubtext}
            </p>
          </motion.div>
        )}

        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          {!isCelebrating && (
            <button
              type="button"
              onClick={handleCelebrateNow}
              className="glass-panel rounded-full px-5 py-3 text-xs sm:text-sm font-medium text-[#ffe6b3] border border-[#f4c97a]/40 hover:bg-[#f4c97a]/12 transition cursor-pointer"
            >
              {config.countdownScene.skipButton}
            </button>
          )}
          <button
            type="button"
            onClick={onNext}
            className="btn-luxury rounded-full px-7 py-3 text-xs sm:text-sm font-semibold flex items-center gap-2 cursor-pointer"
          >
            <span>{config.countdownScene.nextButton}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </motion.section>
  );
}
