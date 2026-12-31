import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Music2, Pause, Play, SkipForward, X } from 'lucide-react';

// Hybrid Music Player:
// - If local MP3 files exist in public/audio/ (alfaaz.mp3, tuu.mp3):
//   Auto-plays immediately on "Open My Surprise" and loops infinitely
//   (Alfaaz -> Tuu -> Alfaaz -> Tuu...) including automatic skip on end/error!
// - Otherwise cleanly falls back to the official Spotify Embed player.
const SpotifyDrawer = forwardRef(function SpotifyDrawer(
  { playlist = [], sceneIndex, uiHidden },
  ref
) {
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [availableMp3s, setAvailableMp3s] = useState([]); // array of track objects
  const [mp3Checked, setMp3Checked] = useState(false);
  const [isPlayingMp3, setIsPlayingMp3] = useState(false);
  const audioRef = useRef(null);
  const hasAutoOpenedRef = useRef(false);
  const pendingAutoStartRef = useRef(false);

  // Detect which MP3 files exist in public/audio/ (ignoring Vite SPA HTML fallback)
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const found = [];
      for (const track of playlist) {
        if (!track.src) continue;
        try {
          const res = await fetch(track.src, { method: 'HEAD' });
          const ct = res.headers.get('content-type') || '';
          if (res.ok && ct.startsWith('audio/')) {
            found.push(track);
          }
        } catch {
          // Track not uploaded yet
        }
      }
      if (!cancelled) {
        setAvailableMp3s(found);
        setMp3Checked(true);
        if (found.length > 0 && audioRef.current) {
          audioRef.current.src = found[0].src;
          audioRef.current.dataset.trackId = found[0].id;
          audioRef.current.load();
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [playlist]);

  const hasMp3Mode = availableMp3s.length > 0;
  const activeList = hasMp3Mode ? availableMp3s : playlist;
  const safeIndex = activeList.length ? activeIndex % activeList.length : 0;
  const activeTrack = activeList[safeIndex] || playlist[0];

  const playMp3AtIndex = (index) => {
    if (!availableMp3s.length || !audioRef.current) return;
    const nextIdx = ((index % availableMp3s.length) + availableMp3s.length) % availableMp3s.length;
    const nextTrack = availableMp3s[nextIdx];
    setActiveIndex(nextIdx);
    const audio = audioRef.current;
    if (audio.dataset.trackId !== nextTrack.id) {
      audio.src = nextTrack.src;
      audio.dataset.trackId = nextTrack.id;
    }
    audio.volume = 0.78;
    audio
      .play()
      .then(() => setIsPlayingMp3(true))
      .catch(() => setIsPlayingMp3(false));
  };

  // Expose startAutoPlay() so SceneEntry's "Open My Surprise" click starts audio immediately
  useImperativeHandle(ref, () => ({
    startAutoPlay() {
      if (availableMp3s.length > 0) {
        playMp3AtIndex(0);
      } else {
        pendingAutoStartRef.current = true;
      }
    },
  }));

  // If MP3 check finished just after user clicked Open, start right away
  useEffect(() => {
    if (mp3Checked && pendingAutoStartRef.current) {
      pendingAutoStartRef.current = false;
      if (availableMp3s.length > 0) {
        playMp3AtIndex(0);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mp3Checked, availableMp3s.length]);

  // Auto-open drawer on desktop when entering Scene 1 (only in Spotify fallback mode;
  // in MP3 mode keep it as a sleek compact mini-bar pill!)
  useEffect(() => {
    if (sceneIndex >= 1 && !hasAutoOpenedRef.current && mp3Checked) {
      hasAutoOpenedRef.current = true;
      if (!hasMp3Mode && window.innerWidth >= 768) {
        setOpen(true);
      }
    }
  }, [sceneIndex, mp3Checked, hasMp3Mode]);

  const handleMp3Ended = () => {
    // Auto-switch Song 1 -> Song 2 -> Song 1 infinitely!
    playMp3AtIndex(safeIndex + 1);
  };

  const handleMp3Error = () => {
    if (availableMp3s.length > 1) {
      playMp3AtIndex(safeIndex + 1);
    } else {
      setIsPlayingMp3(false);
    }
  };

  const handleToggleMp3 = () => {
    const audio = audioRef.current;
    if (!audio || !availableMp3s.length) return;
    if (isPlayingMp3) {
      audio.pause();
      setIsPlayingMp3(false);
    } else {
      playMp3AtIndex(safeIndex);
    }
  };

  if (!playlist.length) return null;

  const hiddenCompletely = sceneIndex === 0;
  const showPanel = !hiddenCompletely && !uiHidden && open;

  return (
    <div
      className={`fixed safe-bottom left-3 sm:left-5 z-40 transition-opacity duration-300 ${
        hiddenCompletely || uiHidden ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      {/* Hidden persistent HTML5 <audio> element for true automatic looping */}
      <audio
        ref={audioRef}
        preload="auto"
        onEnded={handleMp3Ended}
        onError={handleMp3Error}
        onPlay={() => setIsPlayingMp3(true)}
        onPause={() => setIsPlayingMp3(false)}
      />

      {/* ===== MODE 1: TRUE AUTO-LOOPING MP3 PLAYER (when alfaaz.mp3 / tuu.mp3 exist) ===== */}
      {hasMp3Mode ? (
        <div className="glass-panel-warm rounded-full pl-2 pr-2 py-1.5 flex items-center gap-2 shadow-[0_12px_34px_rgba(0,0,0,0.5)]">
          <button
            type="button"
            onClick={handleToggleMp3}
            className="w-8 h-8 rounded-full bg-gradient-to-br from-[#f4c97a] to-[#ff9eb5] text-[#160d1f] flex items-center justify-center shrink-0 cursor-pointer hover:scale-105 transition"
            aria-label={isPlayingMp3 ? 'Pause song' : 'Play song'}
          >
            {isPlayingMp3 ? (
              <Pause className="w-3.5 h-3.5 fill-current" />
            ) : (
              <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
            )}
          </button>

          <div className="min-w-0 max-w-[110px] sm:max-w-[155px] pr-1">
            <p className="text-[11px] sm:text-xs font-semibold text-[#fff3d8] truncate leading-tight">
              {activeTrack.title}
            </p>
            <p className="text-[9px] text-[#cfc6df] truncate leading-tight">
              {isPlayingMp3 ? 'Auto-looping ♪' : 'Paused'}
            </p>
          </div>

          {availableMp3s.length > 1 && (
            <button
              type="button"
              onClick={() => playMp3AtIndex(safeIndex + 1)}
              className="w-7 h-7 rounded-full bg-white/10 hover:bg-white/20 text-[#ffe6b3] flex items-center justify-center shrink-0 cursor-pointer transition"
              aria-label="Next song"
              title="Switch song"
            >
              <SkipForward className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      ) : (
        /* ===== MODE 2: SPOTIFY EMBED FALLBACK (kept mounted so playback never stops) ===== */
        <>
          <motion.div
            initial={false}
            animate={
              showPanel
                ? { opacity: 1, y: 0, scale: 1 }
                : { opacity: 0, y: 16, scale: 0.94 }
            }
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className={`mb-2.5 w-[calc(100vw-24px)] max-w-[340px] glass-panel-warm rounded-2xl p-3 sm:p-3.5 shadow-[0_20px_50px_rgba(0,0,0,0.72)] ${
              showPanel
                ? 'pointer-events-auto relative'
                : 'pointer-events-none fixed -left-[9999px] bottom-0'
            }`}
            aria-hidden={!showPanel}
          >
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

            <div className="flex gap-1.5 mb-2.5">
              {playlist.map((track, idx) => {
                const isActive = idx === safeIndex;
                return (
                  <button
                    key={track.id}
                    type="button"
                    onClick={() => setActiveIndex(idx)}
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
              Auto-loop ke liye <span className="text-[#ffe6b3]">alfaaz.mp3</span> &amp;{' '}
              <span className="text-[#ffe6b3]">tuu.mp3</span> add karo ✨
            </p>
          </motion.div>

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
        </>
      )}
    </div>
  );
});

export default SpotifyDrawer;
