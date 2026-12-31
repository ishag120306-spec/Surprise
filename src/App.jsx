import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import { SURPRISE_CONFIG } from './config/surpriseConfig';
import { audioEngine } from './utils/audioEngine';
import CelestialCanvas from './components/CelestialCanvas';
import SparkleOverlay from './components/SparkleOverlay';
import FloatingHud from './components/FloatingHud';
import SpotifyDrawer from './components/SpotifyDrawer';
import SceneEntry from './components/scenes/SceneEntry';
import SceneCountdown from './components/scenes/SceneCountdown';
import SceneMemories from './components/scenes/SceneMemories';
import SceneWishes from './components/scenes/SceneWishes';
import SceneFinale from './components/scenes/SceneFinale';

export default function App() {
  const [sceneIndex, setSceneIndex] = useState(0); // 0..4
  const [morphShape, setMorphShape] = useState('heart'); // 'heart' | '2027'
  const [warpSignal, setWarpSignal] = useState(0);
  const [midnightUnlocked, setMidnightUnlocked] = useState(false);
  const [lanternTrigger, setLanternTrigger] = useState(null);
  const [fireworkTrigger, setFireworkTrigger] = useState(null);
  const [uiHidden, setUiHidden] = useState(false);

  const [isAudioPlaying, setIsAudioPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [trackTitle, setTrackTitle] = useState(SURPRISE_CONFIG.audio.ambientTrackTitle);
  const [shortTrackTitle, setShortTrackTitle] = useState('');
  const [trackCount, setTrackCount] = useState(0);

  useEffect(() => {
    audioEngine.onTrackChange = (info) => {
      if (!info) return;
      setTrackTitle(info.title);
      setShortTrackTitle(info.shortTitle || '');
      setTrackCount(info.trackCount || 0);
    };
    return () => {
      audioEngine.onTrackChange = null;
      audioEngine.dispose();
    };
  }, []);

  // Open surprise envelope -> trigger star warp + start soft ambient music (or custom MP3)
  const handleUnlockMidnight = useCallback(() => {
    setMidnightUnlocked(true);
    setMorphShape('2027');
    setWarpSignal((w) => w + 1);
    audioEngine.playSparkle(true);
  }, []);

  const handleOpenSurprise = useCallback(async () => {
    setWarpSignal((w) => w + 1);
    setSceneIndex(1);
    setMorphShape('heart');
    setUiHidden(false);

    const info = await audioEngine.start(
      SURPRISE_CONFIG.audio.playlist,
      SURPRISE_CONFIG.audio.ambientTrackTitle
    );
    setIsAudioPlaying(true);
    setIsMuted(false);
    setTrackTitle(info.title);
    setShortTrackTitle(info.shortTitle || '');
    setTrackCount(info.trackCount || 0);
    audioEngine.playSparkle(true);
  }, []);

  const handleToggleAudio = useCallback(async () => {
    if (!isAudioPlaying) {
      const info = await audioEngine.start(
        SURPRISE_CONFIG.audio.playlist,
        SURPRISE_CONFIG.audio.ambientTrackTitle
      );
      setIsAudioPlaying(true);
      setIsMuted(false);
      setTrackTitle(info.title);
      setShortTrackTitle(info.shortTitle || '');
      setTrackCount(info.trackCount || 0);
      return;
    }
    const nextMuted = audioEngine.toggleMute();
    setIsMuted(nextMuted);
  }, [isAudioPlaying]);

  const handleNextTrack = useCallback(() => {
    const info = audioEngine.nextTrack();
    if (info) {
      setIsMuted(false);
      setTrackTitle(info.title);
      setShortTrackTitle(info.shortTitle || '');
      setTrackCount(info.trackCount || 0);
    }
  }, []);

  const handleMuteAmbient = useCallback(() => {
    if (isAudioPlaying && !isMuted) {
      const nextMuted = audioEngine.toggleMute();
      setIsMuted(nextMuted);
    }
  }, [isAudioPlaying, isMuted]);

  const handleSelectScene = useCallback((idx) => {
    setUiHidden(false);
    setSceneIndex(idx);
    if (idx === 1) {
      setMorphShape('heart');
    }
    audioEngine.playSparkle(false);
  }, []);

  const handleReleaseLantern = useCallback((text) => {
    setLanternTrigger({ id: Date.now() + Math.random(), text });
  }, []);

  const handleLaunchFirework = useCallback((x, y) => {
    setFireworkTrigger({ id: Date.now() + Math.random(), x, y });
  }, []);

  const handleSparkleSound = useCallback((high = false) => {
    audioEngine.playSparkle(high);
  }, []);

  const handleFireworkBloom = useCallback(() => {
    audioEngine.playFireworkBloom();
  }, []);

  const handleReplay = useCallback(() => {
    setUiHidden(false);
    setSceneIndex(0);
    setMorphShape('heart');
  }, []);

  return (
    <main className="relative min-h-[100dvh] w-full overflow-x-hidden bg-[#050712] text-[#fbf7f0]">
      {/* Persistent Three.js celestial background */}
      <CelestialCanvas
        sceneIndex={sceneIndex}
        morphShape={morphShape}
        warpSignal={warpSignal}
        lanternTrigger={lanternTrigger}
        fireworkTrigger={fireworkTrigger}
        onFireworkBloom={handleFireworkBloom}
      />

      {/* Ambient aurora radial glow & subtle editorial grain */}
      <div className="aurora-glow" aria-hidden="true" />
      <div className="film-grain" aria-hidden="true" />

      {/* Subtle cursor / touch sparkle trails */}
      <SparkleOverlay />

      {/* Floating top navigation & spinning vinyl audio toggle */}
      <FloatingHud
        sceneIndex={sceneIndex}
        onSelectScene={handleSelectScene}
        isAudioPlaying={isAudioPlaying}
        isMuted={isMuted}
        trackTitle={trackTitle}
        shortTrackTitle={shortTrackTitle}
        hasMultipleTracks={trackCount > 1}
        onToggleAudio={handleToggleAudio}
        onNextTrack={handleNextTrack}
        uiHidden={uiHidden}
      />

      {/* Floating Spotify mini-player (Alfaaz + Tuu) */}
      <SpotifyDrawer
        playlist={SURPRISE_CONFIG.audio.playlist}
        sceneIndex={sceneIndex}
        uiHidden={uiHidden}
        onMuteAmbient={handleMuteAmbient}
      />

      {/* Animated 5-scene journey */}
      <AnimatePresence mode="wait">
        {sceneIndex === 0 && (
          <SceneEntry
            key="entry"
            config={SURPRISE_CONFIG}
            forceUnlocked={midnightUnlocked}
            onOpen={handleOpenSurprise}
            onUnlockMidnight={handleUnlockMidnight}
          />
        )}

        {sceneIndex === 1 && (
          <SceneCountdown
            key="countdown"
            config={SURPRISE_CONFIG}
            morphShape={morphShape}
            onChangeMorph={setMorphShape}
            forceUnlocked={midnightUnlocked}
            onNext={() => handleSelectScene(2)}
          />
        )}

        {sceneIndex === 2 && (
          <SceneMemories
            key="memories"
            config={SURPRISE_CONFIG}
            onNext={() => handleSelectScene(3)}
          />
        )}

        {sceneIndex === 3 && (
          <SceneWishes
            key="wishes"
            config={SURPRISE_CONFIG}
            onReleaseLantern={handleReleaseLantern}
            onSparkleSound={handleSparkleSound}
            onNext={() => handleSelectScene(4)}
          />
        )}

        {sceneIndex === 4 && (
          <SceneFinale
            key="finale"
            config={SURPRISE_CONFIG}
            uiHidden={uiHidden}
            onToggleUiHidden={() => setUiHidden((u) => !u)}
            onLaunchFirework={handleLaunchFirework}
            onSparkleSound={handleSparkleSound}
            onReplay={handleReplay}
          />
        )}
      </AnimatePresence>
    </main>
  );
}
