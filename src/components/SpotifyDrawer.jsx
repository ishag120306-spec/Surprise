import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ExternalLink, Music2, X } from 'lucide-react';

export default function SpotifyDrawer({
  playlist = [],
  sceneIndex,
  uiHidden,
  onMuteAmbient,
}) {
  const [open, setOpen] = useState(false);
  const [activeId, setActiveId] = useState(playlist[0]?.id || 'alfaaz');

  if (sceneIndex === 0 || uiHidden || !playlist.length) return null;

  const activeTrack = playlist.find((t) => t.id === activeId) || playlist[0];

  const handleOpen = () => {
    setOpen((prev) => !prev);
  };

  const handleSelectTrack = (id) => {
    setActiveId(id);
    onMuteAmbient?.();
  };

  return (
    <div className="fixed bottom-5 left-5 z-40">
      <AnimatePresence>
        {open && (
          <motion.div
            key="spotify-panel"
            initial={{ opacity: 0, y: 14, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 14, scale: 0.94 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="mb-3 w-[300px] sm:w-[340px] glass-panel-warm rounded-2xl p-3.5 shadow-[0_20px_50px_rgba(0,0,0,0.65)]"
          >
            {/* Header */}
            <div className="flex items-center justify-between gap-2 mb-2.5">
              <div className="flex items-center gap-2 text-xs font-medium text-[#ffe6b3]">
                <Music2 className="w-3.5 h-3.5 text-[#1DB954]" />
                <span>Our Soundtrack (Spotify)</span>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="text-[#c4bdd6] hover:text-white p-1 transition cursor-pointer"
                aria-label="Close Spotify player"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Track Switcher Tabs */}
            <div className="flex gap-1.5 mb-2.5">
              {playlist.map((track) => {
                const isActive = track.id === activeTrack.id;
                return (
                  <button
                    key={track.id}
                    type="button"
                    onClick={() => handleSelectTrack(track.id)}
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

            {/* Official Spotify Embed or Direct Open Card */}
            {activeTrack.spotifyTrackId ? (
              <div className="rounded-xl overflow-hidden bg-black/40 border border-white/10">
                <iframe
                  title={`${activeTrack.title} on Spotify`}
                  src={`https://open.spotify.com/embed/track/${activeTrack.spotifyTrackId}?utm_source=generator&theme=0`}
                  width="100%"
                  height="80"
                  frameBorder="0"
                  allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                  loading="lazy"
                />
              </div>
            ) : (
              <div className="rounded-xl border border-[#f4c97a]/25 bg-black/30 p-3.5 text-center">
                <p className="font-display text-xl text-[#fff5df] leading-none">
                  {activeTrack.title}
                </p>
                <p className="mt-1 text-[11px] text-[#cfc6df]">{activeTrack.artist}</p>
                <a
                  href={activeTrack.spotifyUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-[#1DB954] hover:bg-[#22d060] text-[#07150c] px-4 py-1.5 text-xs font-semibold transition"
                >
                  <span>Open on Spotify</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            )}

            <p className="mt-2 text-[10px] text-[#cfc6df]/75 text-center">
              Play on Spotify — top-right icon se ambient music mute kar sakte ho ✨
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Compact floating pill button */}
      <button
        type="button"
        onClick={handleOpen}
        className="glass-panel rounded-full px-3.5 py-2 flex items-center gap-2 text-xs font-medium text-[#ffe8c2] hover:border-[#1DB954]/60 transition cursor-pointer shadow-[0_10px_30px_rgba(0,0,0,0.4)]"
        aria-label="Toggle Spotify music player"
      >
        <span className="w-2 h-2 rounded-full bg-[#1DB954] shadow-[0_0_8px_#1DB954]" />
        <Music2 className="w-3.5 h-3.5 text-[#1DB954]" />
        <span>Spotify</span>
      </button>
    </div>
  );
}
