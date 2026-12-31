import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';
import { Heart, Sparkles } from 'lucide-react';

function getTimeLeft(targetISO) {
  const target = new Date(targetISO).getTime();
  const now = Date.now();
  const diff = target - now;

  if (diff <= 0) {
    return { done: true, days: 0, hours: 0, minutes: 0, seconds: 0 };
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

// Cute decorative blossom icon — visually indistinguishable from static art,
// secretly acts as the hidden countdown skip/unlock trigger.
function SecretFlowerIcon({ onActivate }) {
  return (
    <motion.button
      type="button"
      onClick={onActivate}
      aria-label="Decorative blossom"
      animate={{ rotate: [-5, 5, -5], scale: [1, 1.05, 1] }}
      transition={{ duration: 6.5, repeat: Infinity, ease: 'easeInOut' }}
      className="p-2 bg-transparent border-0 outline-none shadow-none cursor-default select-none focus:outline-none focus-visible:outline-none"
      style={{ WebkitTapHighlightColor: 'transparent' }}
    >
      <svg
        width="26"
        height="26"
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="drop-shadow-[0_0_8px_rgba(255,158,181,0.45)] opacity-85"
      >
        {/* 5 soft rose-blush petals */}
        <ellipse cx="32" cy="17" rx="9" ry="12" fill="#ffb3c6" />
        <ellipse cx="46" cy="27" rx="9" ry="12" transform="rotate(72 46 27)" fill="#ff9eb5" />
        <ellipse cx="40.5" cy="43.5" rx="9" ry="12" transform="rotate(144 40.5 43.5)" fill="#ffb3c6" />
        <ellipse cx="23.5" cy="43.5" rx="9" ry="12" transform="rotate(216 23.5 43.5)" fill="#ff9eb5" />
        <ellipse cx="18" cy="27" rx="9" ry="12" transform="rotate(288 18 27)" fill="#ffb3c6" />
        {/* Warm golden center */}
        <circle cx="32" cy="31" r="7.5" fill="#ffe09e" />
        <circle cx="32" cy="31" r="4" fill="#f4c97a" />
      </svg>
    </motion.button>
  );
}

export default function SceneEntry({
  config,
  forceUnlocked = false,
  onOpen,
  onUnlockMidnight,
  onStartAudio,
}) {
  const [timeLeft, setTimeLeft] = useState(() => getTimeLeft(config.targetDateISO));
  const [secretUnlocked, setSecretUnlocked] = useState(forceUnlocked);
  const [opening, setOpening] = useState(false);
  const hasCelebratedRef = useRef(forceUnlocked);

  const isUnlocked = timeLeft.done || secretUnlocked || forceUnlocked;

  const triggerMidnightCelebration = () => {
    if (hasCelebratedRef.current) return;
    hasCelebratedRef.current = true;

    // Festive double side cannons + center burst!
    const colors = ['#f4c97a', '#ff9eb5', '#ff6b8b', '#ffe8be', '#a68aff', '#ffffff'];
    confetti({ particleCount: 95, spread: 95, startVelocity: 42, origin: { x: 0.5, y: 0.45 }, colors });
    window.setTimeout(() => {
      confetti({ particleCount: 55, angle: 60, spread: 70, origin: { x: 0.05, y: 0.65 }, colors });
      confetti({ particleCount: 55, angle: 120, spread: 70, origin: { x: 0.95, y: 0.65 }, colors });
    }, 280);

    onUnlockMidnight?.();
  };

  // If Dhruv opens the link AFTER 12:00 AM, fire the celebration burst immediately on load!
  useEffect(() => {
    if (timeLeft.done && !hasCelebratedRef.current) {
      const t = window.setTimeout(() => {
        triggerMidnightCelebration();
      }, 350);
      return () => clearTimeout(t);
    }
    return undefined;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (isUnlocked) return undefined;

    const checkNow = () => {
      const next = getTimeLeft(config.targetDateISO);
      setTimeLeft(next);
      if (next.done) {
        triggerMidnightCelebration();
      }
    };

    const id = window.setInterval(checkNow, 500);
    // Also re-check instantly when phone screen wakes up or tab returns to focus
    document.addEventListener('visibilitychange', checkNow);
    window.addEventListener('focus', checkNow);

    return () => {
      clearInterval(id);
      document.removeEventListener('visibilitychange', checkNow);
      window.removeEventListener('focus', checkNow);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [config.targetDateISO, isUnlocked]);

  const handleSecretFlowerTap = () => {
    if (isUnlocked) return;
    setSecretUnlocked(true);
    triggerMidnightCelebration();
  };

  const handleOpen = () => {
    if (opening) return;
    setOpening(true);
    // Fire audio inside the direct click gesture for iPhone Safari & Chrome autoplay!
    onStartAudio?.();

    confetti({
      particleCount: 80,
      spread: 88,
      startVelocity: 38,
      origin: { x: 0.5, y: 0.55 },
      colors: ['#f4c97a', '#ff9eb5', '#ff6b8b', '#ffe8be', '#ffffff'],
    });

    window.setTimeout(() => {
      onOpen();
    }, 880);
  };

  const units = [
    ...(timeLeft.days > 0 ? [{ label: 'Days', value: pad(timeLeft.days) }] : []),
    { label: 'Hours', value: pad(timeLeft.hours) },
    { label: 'Minutes', value: pad(timeLeft.minutes) },
    { label: 'Seconds', value: pad(timeLeft.seconds) },
  ];

  return (
    <motion.section
      key="scene-entry"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.08, filter: 'blur(8px)' }}
      transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
      className="relative z-10 min-h-[100dvh] w-full flex flex-col items-center justify-center px-5 py-12 text-center"
    >
      <AnimatePresence mode="wait">
        {!isUnlocked ? (
          /* ================= BEFORE 12:00 AM — COUNTDOWN ONLY ================= */
          <motion.div
            key="countdown-locked"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, filter: 'blur(6px)' }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            className="w-full max-w-2xl mx-auto flex flex-col items-center"
          >
            {/* Eyebrow badge */}
            <div className="inline-flex items-center gap-2 rounded-full border border-[#f4c97a]/28 bg-[#f4c97a]/8 px-4 py-1.5 text-[11px] sm:text-xs uppercase tracking-[0.22em] text-[#ffe6b3] backdrop-blur-md">
              <Sparkles className="w-3.5 h-3.5 text-[#f4c97a]" />
              <span>{config.intro.lockedEyebrow}</span>
            </div>

            {/* Editorial headline */}
            <h1 className="mt-5 sm:mt-6 font-display text-[36px] sm:text-6xl lg:text-7xl font-medium tracking-tight leading-[1.06] text-gold-gradient">
              {config.intro.lockedHeadline}
            </h1>

            <p className="mt-3.5 sm:mt-4 max-w-md text-[13.5px] sm:text-base text-[#d5cde5] leading-relaxed px-1">
              {config.intro.lockedSubtext}
            </p>

            {/* Pure Live Countdown Glass Card */}
            <div className="mt-8 sm:mt-10 w-full max-w-xl glass-panel-warm rounded-3xl px-3.5 py-6 sm:px-9 sm:py-9 relative overflow-hidden">
              <div
                className="pointer-events-none absolute -top-20 left-1/2 -translate-x-1/2 w-72 h-40 rounded-full bg-[#f4c97a]/15 blur-3xl"
                aria-hidden="true"
              />
              <div className="relative flex items-center justify-center gap-1.5 sm:gap-5">
                {units.map((u, idx) => (
                  <div key={u.label} className="flex items-center gap-1.5 sm:gap-5">
                    <div className="min-w-[56px] sm:min-w-[92px]">
                      <div className="font-display text-[42px] sm:text-7xl font-semibold text-[#fff6e2] tabular-nums leading-none drop-shadow-[0_4px_20px_rgba(244,201,122,0.22)]">
                        {u.value}
                      </div>
                      <div className="mt-2 text-[9px] sm:text-xs uppercase tracking-[0.18em] sm:tracking-[0.22em] text-[#cfc6df]">
                        {u.label}
                      </div>
                    </div>
                    {idx < units.length - 1 && (
                      <span className="font-display text-2xl sm:text-5xl text-[#f4c97a]/70 -mt-4 sm:-mt-5">
                        :
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Subtle decorative divider with the secret flower icon */}
            <div className="mt-9 flex items-center justify-center gap-3 text-[#b9b0cb]/70">
              <span className="h-[1px] w-10 bg-gradient-to-r from-transparent to-[#f4c97a]/40" />
              <SecretFlowerIcon onActivate={handleSecretFlowerTap} />
              <span className="h-[1px] w-10 bg-gradient-to-l from-transparent to-[#f4c97a]/40" />
            </div>

            <p className="mt-1 text-[11px] sm:text-xs tracking-[0.18em] uppercase text-[#c4bdd6]/65">
              {config.intro.lockedFooter}
            </p>
          </motion.div>
        ) : (
          /* ================= AT 12:00 AM — ENVELOPE & BUTTON UNLOCKED ================= */
          <motion.div
            key="midnight-unlocked"
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
            className="w-full flex flex-col items-center"
          >
            {/* Festive Countdown Complete celebration ribbon */}
            <div className="inline-flex items-center gap-2 rounded-full border border-[#f4c97a]/45 bg-gradient-to-r from-[#f4c97a]/18 via-[#ff6b8b]/18 to-[#f4c97a]/18 px-4 py-1.5 text-[11px] sm:text-xs font-semibold uppercase tracking-[0.2em] text-[#ffe9be] backdrop-blur-md shadow-[0_0_25px_rgba(244,201,122,0.22)]">
              <Sparkles className="w-3.5 h-3.5 text-[#f4c97a]" />
              <span>00:00:00 • Countdown Complete!</span>
            </div>

            {/* Celebration mini badge */}
            <p className="mt-3 text-[11px] sm:text-xs uppercase tracking-[0.26em] text-[#ffafc5]">
              It&apos;s Officially 2027 • {config.intro.eyebrow}
            </p>

            {/* Editorial headline */}
            <h1 className="mt-3 sm:mt-4 font-display text-[36px] sm:text-6xl lg:text-7xl font-medium tracking-tight leading-[1.06] max-w-3xl text-gold-gradient">
              {config.intro.headline}
            </h1>

            <p className="mt-3 sm:mt-4 max-w-md text-[13.5px] sm:text-base text-[#cfc7df] leading-relaxed px-1">
              {config.intro.subtext}
            </p>

            {/* Interactive 3D Sealed Envelope */}
            <div className="mt-7 sm:mt-12 relative flex flex-col items-center">
              <div
                className="absolute -inset-6 rounded-full bg-gradient-to-tr from-[#f4c97a]/18 via-[#ff6b8b]/14 to-transparent blur-2xl pointer-events-none"
                aria-hidden="true"
              />

              <motion.button
                type="button"
                onClick={handleOpen}
                whileHover={{ y: -6, rotate: -0.6 }}
                whileTap={{ scale: 0.97 }}
                className="group relative w-[min(86vw,300px)] sm:w-[360px] h-[190px] sm:h-[225px] rounded-2xl perspective-1200 cursor-pointer focus:outline-none"
                aria-label="Open your New Year surprise envelope"
              >
                <div className="relative w-full h-full rounded-2xl overflow-hidden border border-[#f4c97a]/40 bg-gradient-to-br from-[#23193b] via-[#17122b] to-[#2c152d] shadow-[0_28px_70px_rgba(0,0,0,0.62),0_0_45px_rgba(244,201,122,0.14)]">
                  {/* Letter peeking out as it opens */}
                  <motion.div
                    animate={
                      opening
                        ? { y: -92, opacity: 1, scale: 1.02 }
                        : { y: 12, opacity: 0.9 }
                    }
                    transition={{ duration: 0.72, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
                    className="absolute inset-x-5 top-5 h-[145px] rounded-xl bg-gradient-to-b from-[#fffaf0] to-[#f4e5cc] text-[#2c1926] shadow-lg flex flex-col items-center justify-center px-4"
                  >
                    <span className="font-script text-2xl sm:text-3xl text-[#b65a73]">
                      {config.recipientName}
                    </span>
                    <span className="mt-1 text-[10px] uppercase tracking-[0.22em] text-[#7c6158]">
                      Happy New Year {config.yearTo}
                    </span>
                  </motion.div>

                  {/* Bottom diagonal fold lines */}
                  <svg
                    viewBox="0 0 360 225"
                    className="absolute inset-0 w-full h-full z-[15] pointer-events-none"
                    preserveAspectRatio="none"
                  >
                    <polygon
                      points="0,225 180,108 360,225"
                      fill="url(#envBottom)"
                      stroke="rgba(244,201,122,0.28)"
                      strokeWidth="1"
                    />
                    <polygon
                      points="0,0 180,126 0,225"
                      fill="rgba(28, 19, 46, 0.88)"
                      stroke="rgba(244,201,122,0.18)"
                      strokeWidth="1"
                    />
                    <polygon
                      points="360,0 180,126 360,225"
                      fill="rgba(28, 19, 46, 0.88)"
                      stroke="rgba(244,201,122,0.18)"
                      strokeWidth="1"
                    />
                    <defs>
                      <linearGradient id="envBottom" x1="0" y1="0" x2="1" y2="1">
                        <stop offset="0%" stopColor="#261a3d" />
                        <stop offset="100%" stopColor="#19132b" />
                      </linearGradient>
                    </defs>
                  </svg>

                  {/* Top flap rotating in 3D */}
                  <motion.div
                    animate={opening ? { rotateX: 165 } : { rotateX: 0 }}
                    transition={{ duration: 0.62, ease: [0.34, 1.36, 0.64, 1] }}
                    style={{ transformOrigin: 'top center' }}
                    className="absolute inset-x-0 top-0 h-[126px] z-20 preserve-3d pointer-events-none"
                  >
                    <svg viewBox="0 0 360 126" className="w-full h-full" preserveAspectRatio="none">
                      <polygon
                        points="0,0 360,0 180,126"
                        fill="url(#envFlap)"
                        stroke="rgba(244,201,122,0.45)"
                        strokeWidth="1.2"
                      />
                      <defs>
                        <linearGradient id="envFlap" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#32224f" />
                          <stop offset="100%" stopColor="#211635" />
                        </linearGradient>
                      </defs>
                    </svg>
                  </motion.div>

                  {/* Label on lower envelope */}
                  <div className="absolute bottom-5 inset-x-0 z-20 text-center pointer-events-none">
                    <p className="font-script text-xl sm:text-2xl text-[#ffe6b3] drop-shadow">
                      {config.intro.envelopeLabel}
                    </p>
                  </div>

                  {/* Glowing heart wax seal */}
                  <motion.div
                    animate={
                      opening
                        ? { scale: 0, opacity: 0, rotate: -35 }
                        : { scale: 1, opacity: 1, rotate: 0 }
                    }
                    transition={{ duration: 0.4 }}
                    className="absolute top-[102px] sm:top-[106px] left-1/2 -translate-x-1/2 -translate-y-1/2 z-30"
                  >
                    <span className="absolute inset-0 rounded-full bg-[#ff6b8b]/50 pulse-halo" />
                    <div className="relative w-14 h-14 rounded-full bg-gradient-to-br from-[#ff8ba7] via-[#e24f76] to-[#9b274b] border-2 border-[#ffe4ad]/70 shadow-[0_8px_28px_rgba(255,107,139,0.55),inset_0_2px_6px_rgba(255,255,255,0.4)] flex items-center justify-center group-hover:scale-110 transition-transform">
                      <Heart className="w-6 h-6 text-[#fff6df] fill-[#fff6df]" />
                    </div>
                  </motion.div>
                </div>
              </motion.button>

              {/* Primary glowing button — visible ONLY after midnight / secret flower */}
              <motion.button
                type="button"
                onClick={handleOpen}
                whileTap={{ scale: 0.96 }}
                className="mt-8 btn-luxury rounded-full px-8 py-3.5 text-sm sm:text-base font-semibold tracking-wide flex items-center gap-2.5 cursor-pointer"
              >
                <Sparkles className="w-4 h-4" />
                <span>{opening ? 'Opening your magic...' : config.intro.cta}</span>
              </motion.button>

              <p className="mt-4 text-[11px] text-[#b9b0cb]/70 tracking-wide">
                Inside: Spotify player with Alfaaz &amp; Tuu 🎧
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.section>
  );
}
