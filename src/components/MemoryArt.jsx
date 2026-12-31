// Bespoke illustrated fallback art for Polaroid slots before the user drops real photos in
export default function MemoryArt({ memory }) {
  const [c1, c2, c3] = memory.palette || ['#24173c', '#ff7b9c', '#f4c97a'];

  return (
    <div
      className="relative w-full h-full overflow-hidden flex items-center justify-center"
      style={{
        background: `radial-gradient(circle at 30% 25%, ${c3}55 0%, transparent 45%), radial-gradient(circle at 75% 75%, ${c2}66 0%, transparent 52%), linear-gradient(155deg, ${c1} 0%, #0b0d1e 100%)`,
      }}
    >
      {/* Subtle twinkling SVG stars */}
      <svg
        viewBox="0 0 240 240"
        className="w-full h-full absolute inset-0"
        aria-hidden="true"
      >
        <defs>
          <radialGradient id={`orb-${memory.id}`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={c3} stopOpacity="0.95" />
            <stop offset="55%" stopColor={c2} stopOpacity="0.35" />
            <stop offset="100%" stopColor={c1} stopOpacity="0" />
          </radialGradient>
        </defs>

        <circle cx="38" cy="46" r="1.4" fill="#fff6df" opacity="0.8" />
        <circle cx="195" cy="38" r="1.8" fill="#ffe6b3" opacity="0.9" />
        <circle cx="164" cy="78" r="1.1" fill="#ffffff" opacity="0.7" />
        <circle cx="54" cy="158" r="1.6" fill="#ffbfd0" opacity="0.75" />
        <circle cx="204" cy="182" r="1.3" fill="#ffe6b3" opacity="0.7" />
        <circle cx="88" cy="28" r="1" fill="#ffffff" opacity="0.6" />

        {/* Central motif */}
        <circle cx="120" cy="112" r="76" fill={`url(#orb-${memory.id})`} />

        {memory.motif === 'moon' && (
          <g>
            <circle cx="120" cy="108" r="36" fill="#fff0cc" />
            <circle cx="134" cy="98" r="31" fill={c1} />
          </g>
        )}

        {memory.motif === 'heart' && (
          <path
            d="M120 148c-28-17-40-33-40-49 0-14 10-24 23-24 8 0 14 4 17 10 3-6 9-10 17-10 13 0 23 10 23 24 0 16-12 32-40 49z"
            fill="none"
            stroke="#ffe6b3"
            strokeWidth="2.5"
          />
        )}

        {memory.motif === 'spark' && (
          <g stroke="#fff3d6" strokeWidth="2" strokeLinecap="round">
            <path d="M120 68v84M78 110h84M92 82l56 56M148 82l-56 56" opacity="0.85" />
            <circle cx="120" cy="110" r="9" fill="#ffe6b3" />
          </g>
        )}

        {memory.motif === 'stars' && (
          <g fill="#fff0cc">
            <path d="M120 72l6 18 18 6-18 6-6 18-6-18-18-6 18-6z" />
            <path d="M76 122l3 9 9 3-9 3-3 9-3-9-9-3 9-3z" opacity="0.75" />
            <path d="M164 130l2.5 7 7 2.5-7 2.5-2.5 7-2.5-7-7-2.5 7-2.5z" opacity="0.8" />
          </g>
        )}

        {memory.motif === 'lantern' && (
          <g>
            <rect x="98" y="80" width="44" height="58" rx="14" fill="#ffe29a" opacity="0.92" />
            <rect x="108" y="138" width="24" height="6" rx="2" fill="#b46b38" />
            <circle cx="120" cy="114" r="10" fill="#fffaf0" opacity="0.95" />
          </g>
        )}

        {memory.motif === 'firework' && (
          <g stroke="#ffe6b3" strokeWidth="1.8" strokeLinecap="round">
            {Array.from({ length: 12 }).map((_, i) => {
              const angle = (i * Math.PI * 2) / 12;
              const x1 = 120 + Math.cos(angle) * 14;
              const y1 = 110 + Math.sin(angle) * 14;
              const x2 = 120 + Math.cos(angle) * 44;
              const y2 = 110 + Math.sin(angle) * 44;
              return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} />;
            })}
            <circle cx="120" cy="110" r="4" fill="#fff" />
          </g>
        )}
      </svg>

      {/* Subtle corner badge letting user know photos can be dropped in */}
      <span className="absolute bottom-2.5 right-2.5 rounded-full bg-black/35 border border-white/20 px-2.5 py-0.5 text-[9px] uppercase tracking-[0.18em] text-[#ffe8c2]/85 backdrop-blur-sm">
        Memory #{memory.id}
      </span>
    </div>
  );
}
