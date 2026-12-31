import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowRight,
  Feather,
  Flame,
  Gift,
  RotateCcw,
  Send,
  Sparkles,
} from 'lucide-react';
import ScratchCard from '../ScratchCard';
import BoardingPass from '../BoardingPass';

const WISH_STORAGE_KEY = 'ny2027_released_wishes';

export default function SceneWishes({
  config,
  onReleaseLantern,
  onSparkleSound,
  onNext,
}) {
  const [tab, setTab] = useState('letter'); // 'letter' | 'coupons' | 'lantern'
  const [visibleCount, setVisibleCount] = useState(0);
  const [wishText, setWishText] = useState('');
  const [justReleased, setJustReleased] = useState('');
  const [wishes, setWishes] = useState(() => {
    try {
      const saved = window.localStorage.getItem(WISH_STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Gentle paragraph-by-paragraph letter reveal
  useEffect(() => {
    if (tab !== 'letter') return undefined;
    if (visibleCount >= config.letter.paragraphs.length) return undefined;
    const t = window.setTimeout(
      () => setVisibleCount((c) => c + 1),
      visibleCount === 0 ? 350 : 950
    );
    return () => clearTimeout(t);
  }, [tab, visibleCount, config.letter.paragraphs.length]);

  const handleRelease = (textToSend) => {
    const clean = (textToSend ?? wishText).trim();
    if (!clean) return;
    const entry = {
      id: Date.now(),
      text: clean,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
    const updated = [entry, ...wishes].slice(0, 6);
    setWishes(updated);
    try {
      window.localStorage.setItem(WISH_STORAGE_KEY, JSON.stringify(updated));
    } catch {
      // ignore storage errors
    }
    setWishText('');
    setJustReleased(clean);
    onReleaseLantern(clean);
    onSparkleSound?.(true);
    window.setTimeout(() => setJustReleased(''), 3200);
  };

  const tabs = [
    { id: 'letter', label: 'Love Letter', shortLabel: 'Letter', icon: Feather },
    { id: 'coupons', label: '2027 Promises', shortLabel: 'Promises', icon: Gift },
    { id: 'lantern', label: 'Sky Lantern', shortLabel: 'Lantern', icon: Flame },
  ];

  return (
    <motion.section
      key="scene-wishes"
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -24 }}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      className="relative z-10 min-h-[100dvh] w-full overflow-x-hidden px-4 sm:px-5 pt-20 pb-28 sm:pt-24 sm:pb-20"
    >
      <div className="mx-auto max-w-4xl">
        {/* Heading */}
        <div className="text-center max-w-2xl mx-auto">
          <p className="text-[10px] sm:text-xs uppercase tracking-[0.24em] text-[#f4c97a]">
            From My Heart To Yours
          </p>
          <h2 className="mt-2 font-display text-[34px] sm:text-6xl font-semibold text-gold-gradient leading-tight">
            Words, Promises &amp; Sky Wishes
          </h2>
        </div>

        {/* Sanctuary Tabs — always one balanced row on mobile */}
        <div className="mt-7 sm:mt-8 flex justify-center">
          <div className="glass-panel rounded-full p-1 inline-flex items-center justify-center gap-0.5 sm:gap-1 max-w-full">
            {tabs.map((item) => {
              const Icon = item.icon;
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id)}
                  className={`relative px-3.5 sm:px-5 py-2 rounded-full text-[11px] sm:text-sm font-medium flex items-center gap-1.5 sm:gap-2 transition cursor-pointer whitespace-nowrap ${
                    active ? 'text-[#160d1f]' : 'text-[#d9d0e8] hover:text-white'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="wishesActiveTab"
                      transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                      className="absolute inset-0 rounded-full bg-gradient-to-r from-[#f4c97a] to-[#ff9eb5] shadow-[0_0_22px_rgba(244,201,122,0.4)]"
                    />
                  )}
                  <Icon className="w-3.5 h-3.5 sm:w-4 sm:h-4 relative z-10 shrink-0" />
                  <span className="relative z-10 sm:hidden">{item.shortLabel}</span>
                  <span className="relative z-10 hidden sm:inline">{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Active Tab Content */}
        <div className="mt-8 min-h-[340px]">
          <AnimatePresence mode="wait">
            {tab === 'letter' && (
              <motion.div
                key="tab-letter"
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.45 }}
                className="glass-panel-warm rounded-3xl p-5 sm:p-10 relative overflow-hidden"
              >
                <div className="flex items-center justify-between gap-2 pb-4 border-b border-[#f4c97a]/20">
                  <span className="font-script text-2xl sm:text-3xl text-[#ffe6b3]">
                    {config.letter.salutation}
                  </span>
                  <button
                    type="button"
                    onClick={() => setVisibleCount(0)}
                    className="text-xs text-[#cfc6df] hover:text-[#ffe6b3] inline-flex items-center gap-1 transition cursor-pointer"
                    title="Replay letter reveal"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Replay
                  </button>
                </div>

                <div className="mt-6 space-y-5 text-sm sm:text-[16.5px] leading-[1.85] text-[#f2ebf8]/92 font-light break-words">
                  {config.letter.paragraphs.map((p, idx) => (
                    <motion.p
                      key={idx}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{
                        opacity: idx < visibleCount ? 1 : 0.08,
                        y: idx < visibleCount ? 0 : 8,
                      }}
                      transition={{ duration: 0.7 }}
                    >
                      {p}
                    </motion.p>
                  ))}
                </div>

                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{
                    opacity: visibleCount >= config.letter.paragraphs.length ? 1 : 0.2,
                  }}
                  transition={{ duration: 0.7 }}
                  className="mt-8 pt-5 border-t border-[#f4c97a]/18 text-right"
                >
                  <p className="text-xs uppercase tracking-[0.2em] text-[#cfc6df]">
                    {config.letter.closing}
                  </p>
                  <p className="mt-1 font-script text-3xl sm:text-4xl text-champagne">
                    {config.letter.signature}
                  </p>
                </motion.div>
              </motion.div>
            )}

            {tab === 'coupons' && (
              <motion.div
                key="tab-coupons"
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.45 }}
                className="space-y-5"
              >
                <p className="text-center text-sm text-[#d9d0e8]">
                  Finger ya mouse se rose-gold foil scratch karo aur apne 2027 love coupons unlock karo 🎁
                </p>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
                  {config.coupons.map((coupon) => (
                    <ScratchCard
                      key={coupon.id}
                      coupon={coupon}
                      onRevealed={() => onSparkleSound?.(true)}
                    />
                  ))}
                </div>

                <BoardingPass config={config} />
              </motion.div>
            )}

            {tab === 'lantern' && (
              <motion.div
                key="tab-lantern"
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.45 }}
                className="glass-panel-warm rounded-3xl p-6 sm:p-8"
              >
                <div className="text-center max-w-xl mx-auto">
                  <div className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.22em] text-[#ffe2a3]">
                    <Flame className="w-4 h-4 text-[#ffb35c]" />
                    <span>Make a 2027 Wish</span>
                  </div>
                  <h3 className="mt-2 font-display text-3xl sm:text-4xl text-[#fff5df]">
                    Ek Lantern Aasmaan Mein Chhodo
                  </h3>
                  <p className="mt-2 text-sm text-[#d9d0e8]">
                    Apni koi bhi wish likho — button dabate hi ek real glowing golden 3D lantern tumhari wish leke sky mein upar jayega!
                  </p>
                </div>

                {/* Wish Input */}
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleRelease();
                  }}
                  className="mt-6 flex flex-col sm:flex-row gap-3 max-w-xl mx-auto"
                >
                  <input
                    type="text"
                    value={wishText}
                    maxLength={110}
                    onChange={(e) => setWishText(e.target.value)}
                    placeholder="Write your wish for us in 2027..."
                    className="flex-1 rounded-full bg-black/35 border border-[#f4c97a]/35 px-5 py-3 text-sm text-[#fff6e6] placeholder:text-[#bfb5d2]/60 focus:outline-none focus:border-[#f4c97a] transition"
                  />
                  <button
                    type="submit"
                    className="btn-luxury rounded-full px-6 py-3 text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer shrink-0"
                  >
                    <Send className="w-4 h-4" />
                    <span>Release</span>
                  </button>
                </form>

                {/* Preset quick wishes */}
                <div className="mt-4 flex flex-wrap justify-center gap-2">
                  {config.wishPresets.map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => handleRelease(preset)}
                      className="rounded-full border border-white/15 bg-white/5 hover:border-[#f4c97a]/45 hover:bg-[#f4c97a]/10 px-3.5 py-1.5 text-[11px] sm:text-xs text-[#e5dcf2] transition cursor-pointer"
                    >
                      {preset}
                    </button>
                  ))}
                </div>

                {/* Release confirmation toast */}
                <AnimatePresence>
                  {justReleased && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      className="mt-5 text-center text-xs sm:text-sm text-[#ffe6b3] flex items-center justify-center gap-2"
                    >
                      <Sparkles className="w-4 h-4 text-[#f4c97a]" />
                      <span>Your lantern is flying into the 2027 sky ✨</span>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Released wishes constellation */}
                {wishes.length > 0 && (
                  <div className="mt-7 pt-5 border-t border-white/10">
                    <p className="text-[10px] uppercase tracking-[0.22em] text-[#cfc6df] text-center">
                      Released Into The Sky ({wishes.length})
                    </p>
                    <div className="mt-3 flex flex-wrap justify-center gap-2">
                      {wishes.map((w) => (
                        <div
                          key={w.id}
                          className="rounded-2xl bg-[#ffb35c]/12 border border-[#f4c97a]/30 px-3.5 py-1.5 text-xs text-[#ffe8be] max-w-full break-words"
                        >
                          🏮 {w.text}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Next scene CTA */}
        <div className="mt-12 text-center">
          <button
            type="button"
            onClick={onNext}
            className="btn-luxury rounded-full px-8 py-3.5 text-sm sm:text-base font-semibold inline-flex items-center gap-2 cursor-pointer"
          >
            <span>Grand 2027 Fireworks Finale</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </motion.section>
  );
}
