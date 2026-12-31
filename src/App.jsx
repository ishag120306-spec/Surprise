import { useCallback, useRef, useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import { SURPRISE_CONFIG } from './config/surpriseConfig';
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
  const musicPlayerRef = useRef(null);

  const handleUnlockMidnight = useCallback(() => {
    setMidnightUnlocked(true);
    setMorphShape('2027');
    setWarpSignal((w) => w + 1);
  }, []);

  const handleStartAudio = useCallback(() => {
    musicPlayerRef.current?.startAutoPlay?.();
  }, []);

  const handleOpenSurprise = useCallback(() => {
    setWarpSignal((w) => w + 1);
    setSceneIndex(1);
    setMorphShape('heart');
    setUiHidden(false);
    musicPlayerRef.current?.startAutoPlay?.();
  }, []);

  const handleSelectScene = useCallback((idx) => {
    setUiHidden(false);
    setSceneIndex(idx);
    if (idx === 1) {
      setMorphShape('heart');
    }
  }, []);

  const handleReleaseLantern = useCallback((text) => {
    setLanternTrigger({ id: Date.now() + Math.random(), text });
  }, []);

  const handleLaunchFirework = useCallback((x, y) => {
    setFireworkTrigger({ id: Date.now() + Math.random(), x, y });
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
        celebrateEntry={midnightUnlocked}
        lanternTrigger={lanternTrigger}
        fireworkTrigger={fireworkTrigger}
      />

      {/* Ambient aurora radial glow & subtle editorial grain */}
      <div className="aurora-glow" aria-hidden="true" />
      <div className="film-grain" aria-hidden="true" />

      {/* Subtle cursor / touch sparkle trails */}
      <SparkleOverlay />

      {/* Clean floating top chapter navigation */}
      <FloatingHud
        sceneIndex={sceneIndex}
        onSelectScene={handleSelectScene}
        uiHidden={uiHidden}
      />

      {/* Auto-looping MP3 playlist (Alfaaz <-> Tuu) with Spotify fallback */}
      <SpotifyDrawer
        ref={musicPlayerRef}
        playlist={SURPRISE_CONFIG.audio.playlist}
        sceneIndex={sceneIndex}
        uiHidden={uiHidden}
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
            onStartAudio={handleStartAudio}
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
            onReplay={handleReplay}
          />
        )}
      </AnimatePresence>
    </main>
  );
}
