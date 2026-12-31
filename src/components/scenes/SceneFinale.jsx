import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';
import { Eye, EyeOff, Heart, RotateCcw, Shuffle, Sparkles } from 'lucide-react';

export default function SceneFinale({
  config,
  uiHidden,
  onToggleUiHidden,
  onLaunchFirework,
  onSparkleSound,
  onReplay,
}) {
  const [reasonIndex, setReasonIndex] = useState(0);
  const [hugCount, setHugCount] = useState(0);
  const [hugToast, setHugToast] = useState(false);

  const handleBackgroundTap = (e) => {
    // Don't fire if clicking directly on a button/card
    if (e.target.closest('button')) return;
    onLaunchFirework(
      e.clientX / window.innerWidth,
      e.clientY / window.innerHeight
    );
  };

  const handleNextReason = () => {
    setReasonIndex((i) => (i + 1) % config.reasons.length);
    onSparkleSound?.(false);
  };

  const handleVirtualHug = () => {
    setHugCount((c) => c + 1);
    setHugToast(true);
    onSparkleSound?.(true);

    try {
      navigator.vibrate?.([60, 40, 90]);
    } catch {
      // vibration optional
    }

    confetti({
      particleCount: 70,
      spread: 95,
      origin: { y: 0.68 },
      colors: ['#ff6b8b', '#ff9eb5', '#f4c97a', '#ffe6b3', '#ffffff'],
    });

    onLaunchFirework(0.32, 0.3);
    onLaunchFirework(0.68, 0.28);

    window.setTimeout(() => setHugToast(false), 3000);
  };

  return (
    <motion.section
      key="scene-finale"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.8 }}
      onClick={handleBackgroundTap}
      className="relative z-10 min-h-[100dvh] w-full flex flex-col items-center justify-between px-4 sm:px-5 pt-20 pb-24 sm:pt-24 sm:pb-12 text-center cursor-crosshair overflow-x-hidden"
    >
      {/* Toggle UI button so he can admire pure 3D fireworks */}
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onToggleUiHidden();
        }}
        className="fixed safe-bottom right-3 sm:right-5 z-40 glass-panel rounded-full px-3 sm:px-3.5 py-2 text-[11px] sm:text-xs text-[#ffe6b3] flex items-center gap-1.5 hover:border-[#f4c97a]/50 transition cursor-pointer whitespace-nowrap"
      >
        {uiHidden ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
        <span className="sm:hidden">{uiHidden ? 'Show UI' : 'Fireworks'}</span>
        <span className="hidden sm:inline">{uiHidden ? 'Show UI' : 'Fireworks Only'}</span>
      </button>

      <AnimatePresence>
        {!uiHidden && (
          <>
            {/* Top Grand Headline */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -16 }}
              className="max-w-3xl mx-auto pointer-events-none"
            >
              <p className="inline-flex items-center gap-2 text-[10px] sm:text-xs uppercase tracking-[0.24em] text-[#f4c97a]">
                <Sparkles className="w-3.5 h-3.5" />
                {config.finale.eyebrow}
              </p>
              <h2 className="mt-2 font-display text-[38px] sm:text-7xl font-semibold tracking-tight leading-[1.06] text-gold-gradient drop-shadow-[0_4px_30px_rgba(244,201,122,0.28)]">
                {config.finale.headline}
              </h2>
              <p className="mt-3 max-w-xl mx-auto text-[13.5px] sm:text-base text-[#e3dced] leading-relaxed">
                {config.finale.subtext}
              </p>
            </motion.div>

            {/* Interactive Reasons I Love You Deck */}
            <motion.div
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.92 }}
              className="my-6 sm:my-8 w-full max-w-md mx-auto"
            >
              <div className="glass-panel-warm rounded-3xl p-6 sm:p-7 relative">
                <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.22em] text-[#f4c97a]">
                  <span>Why I Love You</span>
                  <span>
                    {reasonIndex + 1} / {config.reasons.length}
                  </span>
                </div>

                <div className="mt-4 min-h-[82px] flex items-center justify-center">
                  <AnimatePresence mode="wait">
                    <motion.p
                      key={reasonIndex}
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -12 }}
                      transition={{ duration: 0.35 }}
                      className="font-display italic text-2xl sm:text-[26px] leading-snug text-[#fff6e6]"
                    >
                      “{config.reasons[reasonIndex]}”
                    </motion.p>
                  </AnimatePresence>
                </div>

                <button
                  type="button"
                  onClick={handleNextReason}
                  className="mt-5 rounded-full border border-[#f4c97a]/35 bg-white/5 hover:bg-[#f4c97a]/15 px-4 py-2 text-xs font-medium text-[#ffe6b3] inline-flex items-center gap-2 transition cursor-pointer"
                >
                  <Shuffle className="w-3.5 h-3.5" />
                  <span>Next Reason</span>
                </button>
              </div>
            </motion.div>

            {/* Bottom Action Bar */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 16 }}
              className="flex flex-col items-center gap-3"
            >
              <div className="flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={handleVirtualHug}
                  className="btn-luxury rounded-full px-7 py-3.5 text-sm sm:text-base font-semibold inline-flex items-center gap-2.5 cursor-pointer"
                >
                  <Heart className="w-4 h-4 fill-current" />
                  <span>
                    Send Virtual Hug{hugCount > 0 ? ` (${hugCount})` : ''}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={onReplay}
                  className="glass-panel rounded-full px-5 py-3.5 text-xs sm:text-sm font-medium text-[#e5dcf2] hover:border-[#f4c97a]/45 inline-flex items-center gap-2 transition cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Replay Surprise</span>
                </button>
              </div>

              <AnimatePresence>
                {hugToast && (
                  <motion.p
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="font-script text-2xl sm:text-3xl text-[#ffd0dc]"
                  >
                    {config.finale.hugMessage}
                  </motion.p>
                )}
              </AnimatePresence>

              <p className="text-[11px] text-[#c4bdd6]/70 tracking-wide">
                Made with all my heart for {config.recipientName} • Happy New Year{' '}
                {config.yearTo}
              </p>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </motion.section>
  );
}
