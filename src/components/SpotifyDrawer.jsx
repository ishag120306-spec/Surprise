import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Music2, X } from 'lucide-react';

export default function SpotifyDrawer({
  playlist = [],
  sceneIndex,
  uiHidden,
}) {
  const [open, setOpen] = useState(false);
  const [activeId, setActiveId] = useState(playlist[0]?.id || 'alfaaz');
  const hasAutoOpenedRef = useRef(false);

  // Auto-open on larger screens only; on phones start collapsed as a clean pill
  // so nothing covers the countdown, polaroids, letter, or buttons!
  useEffect(() => {
    if (sceneIndex >= 1 && !hasAutoOpenedRef.current) {
      hasAutoOpenedRef.current = true;
      if (window.innerWidth >= 768) {
        setOpen(true);
      }
    }
  }, [sceneIndex]);

  if (!playlist.length) return null;

  const activeTrack = playlist.find((t) => t.id === activeId) || playlist[0];
  const hiddenCompletely = sceneIndex === 0;
  const showPanel = !hiddenCompletely && !uiHidden && open;

  return (
    <div
      className={`fixed safe-bottom left-3 sm:left-5 z-40 transition-opacity duration-300 ${
        hiddenCompletely || uiHidden ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      {/* Keep iframe mounted even when minimized so Spotify keeps playing non-stop! */}
      <motion.div
        initial={false}
        animate={
          showPanel
            ? { opacity: 1, y: 0, scale: 1 }
            : { opacity: 0, y: 16, scale: 0.94 }
        }
        transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
        className={`mb-2.5 w-[calc(100vw-24px)] max-w-[340px] glass-panel-warm rounded-2xl p-3 sm:p-3.5 shadow-[0_20px_50px_rgba(0,0,0,0.72)] ${
          showPanel ? 'pointer-events-auto relative' : 'pointer-events-none fixed -left-[9999px] bottom-0'
        }`}
        aria-hidden={!showPanel}
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-2 mb-2">
          <div className="flex items-center gap-2 text-xs font-medium text-[#ffe6b3]">
            <Music2 className="w-3.5 h-3.5 text-[#1DB954]" />
            <span>Our Songs on Spotify</span>
          </div>
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="text-[#c4bdd6] hover:text-white p-1 transition cursor-pointer"
            aria-label="Minimize Spotify player"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Track Switcher Tabs (Alfaaz / Tuu) */}
        <div className="flex gap-1.5 mb-2.5">
          {playlist.map((track) => {
            const isActive = track.id === activeTrack.id;
            return (
              <button
                key={track.id}
                type="button"
                onClick={() => setActiveId(track.id)}
                className={`flex-1 rounded-full px-3 py-1.5 text-[11px] font-medium truncate transition cursor-pointer ${
                  isActive
                    ? 'bg-[#1DB954] text-[#07150c] shadow-[0_0_16px_rgba(29,185,84,0.35)]'
                    : 'bg-white/10 text-[#e4dced] hover:bg-white/16'
                }`}
              >
                {track.title}
              </button>
            );
          })}
        </div>

        {/* Official Spotify Embed */}
        <div className="rounded-xl overflow-hidden bg-black/40 border border-white/10">
          <iframe
            key={activeTrack.spotifyTrackId}
            title={`${activeTrack.title} on Spotify`}
            src={`https://open.spotify.com/embed/track/${activeTrack.spotifyTrackId}?utm_source=generator&theme=0`}
            width="100%"
            height="80"
            frameBorder="0"
            allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
            loading="lazy"
          />
        </div>

        <p className="mt-2 text-[10px] text-[#cfc6df]/80 text-center leading-snug">
          Spotify login pe full song bajega • minimize pe bhi chalta rahega ✨
        </p>
      </motion.div>

      {/* Compact floating pill button */}
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="glass-panel rounded-full px-3 sm:px-3.5 py-2 flex items-center gap-1.5 sm:gap-2 text-[11px] sm:text-xs font-medium text-[#ffe8c2] hover:border-[#1DB954]/60 transition cursor-pointer shadow-[0_10px_30px_rgba(0,0,0,0.45)] whitespace-nowrap"
        aria-label="Toggle Spotify music player"
      >
        <span className="w-2 h-2 rounded-full bg-[#1DB954] shadow-[0_0_8px_#1DB954] shrink-0" />
        <Music2 className="w-3.5 h-3.5 text-[#1DB954] shrink-0" />
        <span>{open ? 'Hide' : 'Songs'}</span>
      </button>
    </div>
  );
}
