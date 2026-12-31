import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, MapPin, RotateCw } from 'lucide-react';
import MemoryArt from '../MemoryArt';

function computeDaysTogether(dateISO) {
  const start = new Date(dateISO).getTime();
  if (Number.isNaN(start)) return 365;
  const diff = Math.max(0, Date.now() - start);
  return Math.max(1, Math.floor(diff / (1000 * 60 * 60 * 24)));
}

function PolaroidCard({ memory, index }) {
  const [flipped, setFlipped] = useState(false);
  const [imgError, setImgError] = useState(false);
  const subtleRotation = Math.max(-1.8, Math.min(1.8, memory.rotation * 0.45));

  return (
    <motion.div
      initial={{ opacity: 0, y: 24, rotate: subtleRotation }}
      animate={{ opacity: 1, y: 0, rotate: subtleRotation }}
      whileHover={{ y: -8, rotate: 0, scale: 1.03, zIndex: 20 }}
      transition={{
        delay: 0.08 * index,
        duration: 0.65,
        ease: [0.22, 1, 0.36, 1],
      }}
      className="perspective-1200 w-full cursor-pointer"
      onClick={() => setFlipped((f) => !f)}
    >
      <div
        className={`relative w-full aspect-[4/5] preserve-3d transition-transform duration-700 ${
          flipped ? 'rotate-y-180' : ''
        }`}
      >
        {/* Front Polaroid */}
        <div className="absolute inset-0 backface-hidden polaroid-paper rounded-xl p-3 pb-14 flex flex-col">
          <div
            className="relative w-full flex-1 rounded-md overflow-hidden"
            style={{ backgroundColor: memory.imgBg || '#131024' }}
          >
            {!imgError ? (
              <img
                src={memory.image}
                alt={memory.title}
                onError={() => setImgError(true)}
                className={`w-full h-full ${
                  memory.imgFit === 'contain' ? 'object-contain' : 'object-cover'
                } ${memory.imgPosition || 'object-center'}`}
              />
            ) : (
              <MemoryArt memory={memory} />
            )}
          </div>
          <div className="absolute bottom-3 inset-x-3 flex items-center justify-between text-[#2a1d28]">
            <div>
              <p className="font-script text-2xl leading-none font-semibold">
                {memory.title}
              </p>
              <p className="mt-1 text-[10px] uppercase tracking-[0.18em] text-[#7a646e]">
                {memory.date}
              </p>
            </div>
            <span
              className="w-7 h-7 rounded-full bg-[#2a1d28]/8 flex items-center justify-center text-[#7a5064]"
              title="Tap to flip"
            >
              <RotateCw className="w-3.5 h-3.5" />
            </span>
          </div>
        </div>

        {/* Back handwritten note */}
        <div className="absolute inset-0 backface-hidden rotate-y-180 polaroid-back rounded-xl p-5 flex flex-col justify-between text-left">
          <div>
            <p className="text-[10px] uppercase tracking-[0.22em] text-[#f4c97a]">
              {memory.date}
            </p>
            <h3 className="mt-1 font-display text-2xl font-semibold text-[#fff6e6]">
              {memory.title}
            </h3>
            <p className="mt-1 inline-flex items-center gap-1 text-[11px] text-[#ff9eb5]">
              <MapPin className="w-3 h-3" />
              {memory.place}
            </p>
          </div>

          <p className="font-script text-xl sm:text-2xl leading-snug text-[#f9ebd2]">
            “{memory.caption}”
          </p>

          <p className="text-[10px] uppercase tracking-[0.2em] text-[#bfb6d1]/70">
            Tap to flip back ↺
          </p>
        </div>
      </div>
    </motion.div>
  );
}

export default function SceneMemories({ config, onNext }) {
  const daysTogether = useMemo(
    () => computeDaysTogether(config.relationshipStartDate),
    [config.relationshipStartDate]
  );

  return (
    <motion.section
      key="scene-memories"
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -24 }}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      className="relative z-10 min-h-[100dvh] w-full overflow-x-hidden px-4 sm:px-5 pt-20 pb-28 sm:pt-24 sm:pb-20"
    >
      <div className="mx-auto max-w-6xl">
        {/* Heading */}
        <div className="text-center max-w-2xl mx-auto">
          <p className="text-[10px] sm:text-xs uppercase tracking-[0.24em] text-[#f4c97a]">
            Our {config.yearFrom} Wrapped
          </p>
          <h2 className="mt-2 font-display text-[34px] sm:text-6xl font-semibold text-gold-gradient leading-tight">
            Moments I Want To Replay Forever
          </h2>
          <p className="mt-3 text-[13.5px] sm:text-base text-[#cfc6df]">
            Kisi bhi polaroid pe tap karo — peeche ek chhota sa secret note chhupa hai ✨
          </p>
        </div>

        {/* Animated Stats Strip */}
        <div className="mt-8 sm:mt-9 grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4">
          {config.stats.map((stat, idx) => {
            const displayValue =
              stat.value === 'AUTO_DAYS' ? daysTogether.toLocaleString() : stat.value;
            return (
              <motion.div
                key={stat.id}
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.08 * idx }}
                className="glass-panel rounded-2xl p-3.5 sm:p-5 text-center"
              >
                <div className="font-display text-2xl sm:text-4xl font-semibold text-champagne leading-none">
                  {displayValue}
                  {stat.suffix}
                </div>
                <div className="mt-2 text-[10px] sm:text-[11px] uppercase tracking-[0.14em] sm:tracking-[0.18em] text-[#ffe6b3]">
                  {stat.label}
                </div>
                <div className="mt-1 text-[11px] sm:text-xs text-[#b9b0cb]">{stat.note}</div>
              </motion.div>
            );
          })}
        </div>

        {/* Polaroid Memory Grid */}
        <div className="mt-10 sm:mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7 sm:gap-9 px-3 sm:px-4">
          {config.memories.map((memory, idx) => (
            <PolaroidCard key={memory.id} memory={memory} index={idx} />
          ))}
        </div>

        {/* Continue button */}
        <div className="mt-14 text-center">
          <button
            type="button"
            onClick={onNext}
            className="btn-luxury rounded-full px-8 py-3.5 text-sm sm:text-base font-semibold inline-flex items-center gap-2 cursor-pointer"
          >
            <span>Open My Letter & Wishes</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </motion.section>
  );
}
