import { motion } from 'framer-motion';
import { Volume2, VolumeX, Sparkles, SkipForward } from 'lucide-react';

const SCENE_LABELS = ['Entry', '2027', 'Memories', 'Wishes', 'Finale'];

export default function FloatingHud({
  sceneIndex,
  onSelectScene,
  isAudioPlaying,
  isMuted,
  trackTitle,
  shortTrackTitle,
  hasMultipleTracks,
  onToggleAudio,
  onNextTrack,
  uiHidden,
}) {
  if (sceneIndex === 0 || uiHidden) return null;

  return (
    <motion.header
      initial={{ opacity: 0, y: -18 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -18 }}
      transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
      className="fixed top-0 inset-x-0 z-40 px-4 pt-4 sm:px-6 sm:pt-5 pointer-events-none"
    >
      <div className="mx-auto max-w-6xl flex items-center justify-between gap-2 sm:gap-3">
        {/* Brand chip */}
        <button
          type="button"
          onClick={() => onSelectScene(0)}
          className="pointer-events-auto glass-panel rounded-full px-3 sm:px-3.5 py-2 flex items-center gap-2 text-xs sm:text-sm tracking-wide text-[#ffe8c2] hover:border-[#f4c97a]/45 transition cursor-pointer shrink-0"
          aria-label="Back to opening"
        >
          <Sparkles className="w-3.5 h-3.5 text-[#f4c97a]" />
          <span className="font-display italic text-base leading-none">2027</span>
        </button>

        {/* Chapter navigation dots/pills */}
        <nav
          aria-label="Surprise chapters"
          className="pointer-events-auto glass-panel rounded-full px-1.5 sm:px-2 py-1.5 flex items-center gap-0.5 sm:gap-1"
        >
          {SCENE_LABELS.slice(1).map((label, idx) => {
            const target = idx + 1;
            const active = sceneIndex === target;
            return (
              <button
                key={label}
                type="button"
                onClick={() => onSelectScene(target)}
                className={`relative px-2 sm:px-3.5 py-1.5 rounded-full text-[11px] sm:text-xs font-medium transition cursor-pointer ${
                  active ? 'text-[#160d1f]' : 'text-[#d8d1e8]/80 hover:text-white'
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

        {/* Spinning vinyl audio toggle + optional Next Track */}
        <div className="pointer-events-auto glass-panel rounded-full pl-1.5 pr-2 sm:pr-2.5 py-1.5 flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={onToggleAudio}
            className="flex items-center gap-2 hover:opacity-90 transition cursor-pointer"
            aria-label={isMuted ? 'Unmute music' : 'Mute music'}
            title={trackTitle}
          >
            <span
              className={`relative w-6 h-6 rounded-full bg-gradient-to-tr from-[#19152b] via-[#34264f] to-[#f4c97a]/60 border border-[#f4c97a]/40 flex items-center justify-center ${
                isAudioPlaying && !isMuted ? 'animate-spin-slow' : ''
              }`}
            >
              <span className="w-1.5 h-1.5 rounded-full bg-[#ffe6b3]" />
            </span>

            {shortTrackTitle && (
              <span className="hidden md:inline max-w-[95px] truncate text-[11px] text-[#ffe8c2]/90 font-medium">
                {shortTrackTitle}
              </span>
            )}

            {isAudioPlaying && !isMuted ? (
              <div className="flex items-end gap-[2px] h-3" aria-hidden="true">
                <span className="w-[2px] h-full rounded-full bg-[#f4c97a] origin-bottom eq-bar-1" />
                <span className="w-[2px] h-full rounded-full bg-[#ff9eb5] origin-bottom eq-bar-2" />
                <span className="w-[2px] h-full rounded-full bg-[#f4c97a] origin-bottom eq-bar-3" />
              </div>
            ) : isMuted ? (
              <VolumeX className="w-3.5 h-3.5 text-[#c4bdd6]" />
            ) : (
              <Volume2 className="w-3.5 h-3.5 text-[#f4c97a]" />
            )}
          </button>

          {hasMultipleTracks && (
            <button
              type="button"
              onClick={onNextTrack}
              className="pl-1.5 border-l border-white/15 text-[#ffe6b3] hover:text-white transition cursor-pointer"
              aria-label="Play next song"
              title="Next Song"
            >
              <SkipForward className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>
    </motion.header>
  );
}
