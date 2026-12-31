import { motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';

const SCENE_LABELS = ['Entry', '2027', 'Memories', 'Wishes', 'Finale'];

export default function FloatingHud({
  sceneIndex,
  onSelectScene,
  uiHidden,
}) {
  if (sceneIndex === 0 || uiHidden) return null;

  return (
    <motion.header
      initial={{ opacity: 0, y: -18 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -18 }}
      transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
      className="fixed top-0 inset-x-0 z-40 px-2.5 pt-3 sm:px-6 sm:pt-5 pointer-events-none"
    >
      <div className="mx-auto max-w-6xl flex items-center justify-between gap-2">
        {/* Brand chip — icon-only on tiny phones for clean breathing room */}
        <button
          type="button"
          onClick={() => onSelectScene(0)}
          className="pointer-events-auto glass-panel rounded-full h-9 w-9 sm:w-auto sm:h-auto sm:px-3.5 sm:py-2 flex items-center justify-center gap-2 text-xs sm:text-sm tracking-wide text-[#ffe8c2] hover:border-[#f4c97a]/45 transition cursor-pointer shrink-0"
          aria-label="Back to opening"
        >
          <Sparkles className="w-3.5 h-3.5 text-[#f4c97a]" />
          <span className="hidden sm:inline font-display italic text-base leading-none">
            2027
          </span>
        </button>

        {/* Chapter navigation pills */}
        <nav
          aria-label="Surprise chapters"
          className="pointer-events-auto glass-panel rounded-full px-1 py-1 sm:px-2 sm:py-1.5 flex items-center gap-0.5 sm:gap-1 max-w-[calc(100vw-60px)] overflow-x-auto"
        >
          {SCENE_LABELS.slice(1).map((label, idx) => {
            const target = idx + 1;
            const active = sceneIndex === target;
            return (
              <button
                key={label}
                type="button"
                onClick={() => onSelectScene(target)}
                className={`relative px-2.5 sm:px-3.5 py-1.5 rounded-full text-[11px] sm:text-xs font-medium transition cursor-pointer whitespace-nowrap shrink-0 ${
                  active ? 'text-[#160d1f]' : 'text-[#d8d1e8]/85 hover:text-white'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="activeChapterPill"
                    transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                    className="absolute inset-0 rounded-full bg-gradient-to-r from-[#f4c97a] to-[#ff9eb5] shadow-[0_0_20px_rgba(244,201,122,0.45)]"
                  />
                )}
                <span className="relative z-10">{label}</span>
              </button>
            );
          })}
        </nav>

        {/* Invisible spacer to keep nav pills perfectly centered on desktop */}
        <div className="hidden sm:block w-[74px] shrink-0" aria-hidden="true" />
      </div>
    </motion.header>
  );
}
