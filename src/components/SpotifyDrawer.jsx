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

  // Auto-open Spotify player the first time Dhruv enters the surprise (after midnight / envelope)
  useEffect(() => {
    if (sceneIndex >= 1 && !hasAutoOpenedRef.current) {
      hasAutoOpenedRef.current = true;
      setOpen(true);
    }
  }, [sceneIndex]);

  if (!playlist.length) return null;

  const activeTrack = playlist.find((t) => t.id === activeId) || playlist[0];
  const hiddenCompletely = sceneIndex === 0;
  const showPanel = !hiddenCompletely && !uiHidden && open;

  return (
    <div
      className={`fixed bottom-5 left-5 z-40 transition-opacity duration-300 ${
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
        transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
        className={`mb-3 w-[300px] sm:w-[340px] glass-panel-warm rounded-2xl p-3.5 shadow-[0_20px_50px_rgba(0,0,0,0.65)] ${
          showPanel ? 'pointer-events-auto' : 'pointer-events-none absolute bottom-12 left-0'
        }`}
        aria-hidden={!showPanel}
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-2 mb-2.5">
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
                    : 'bg-white/8 text-[#e4dced] hover:bg-white/14'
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

        <p className="mt-2 text-[10px] text-[#cfc6df]/80 text-center">
          Minimize karne par bhi song continuous bajta rahega ✨
        </p>
      </motion.div>

      {/* Compact floating pill button */}
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="glass-panel rounded-full px-3.5 py-2 flex items-center gap-2 text-xs font-medium text-[#ffe8c2] hover:border-[#1DB954]/60 transition cursor-pointer shadow-[0_10px_30px_rgba(0,0,0,0.4)]"
        aria-label="Toggle Spotify music player"
      >
        <span className="w-2 h-2 rounded-full bg-[#1DB954] shadow-[0_0_8px_#1DB954]" />
        <Music2 className="w-3.5 h-3.5 text-[#1DB954]" />
        <span>{open ? 'Hide Player' : 'Play Spotify'}</span>
      </button>
    </div>
  );
}
