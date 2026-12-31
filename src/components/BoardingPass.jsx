import { useState } from 'react';
import { motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import { Check, Plane, Sparkles } from 'lucide-react';

const STAMP_KEY = 'ny2027_ticket_confirmed';

export default function BoardingPass({ config }) {
  const [confirmed, setConfirmed] = useState(() => {
    try {
      return window.localStorage.getItem(STAMP_KEY) === 'true';
    } catch {
      return false;
    }
  });

  const handleConfirm = () => {
    setConfirmed(true);
    try {
      window.localStorage.setItem(STAMP_KEY, 'true');
    } catch {
      // ignore storage errors
    }
    confetti({
      particleCount: 85,
      spread: 80,
      origin: { y: 0.65 },
      colors: ['#f4c97a', '#ff9eb5', '#ff6b8b', '#ffe8be', '#ffffff'],
    });
  };

  return (
    <div className="mt-7 relative rounded-3xl overflow-hidden border border-[#f4c97a]/40 bg-gradient-to-br from-[#2a1d3d] via-[#151128] to-[#2e152b] shadow-[0_22px_55px_rgba(0,0,0,0.5),0_0_35px_rgba(244,201,122,0.12)]">
      {/* Top golden ticket strip */}
      <div className="bg-gradient-to-r from-[#f4c97a] via-[#ff9eb5] to-[#f4c97a] px-5 py-2.5 flex items-center justify-between text-[#1c1026]">
        <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.2em]">
          <Plane className="w-3.5 h-3.5" />
          <span>First Meeting Pass</span>
        </div>
        <span className="font-mono text-[11px] font-bold tracking-wider">
          FLIGHT LOVE-2027
        </span>
      </div>

      {/* Main ticket body */}
      <div className="p-5 sm:p-6 relative">
        {/* Route row */}
        <div className="flex items-center justify-between gap-2 sm:gap-4">
          <div className="text-left min-w-0">
            <p className="text-[10px] uppercase tracking-[0.2em] text-[#cfc6df]">From</p>
            <p className="font-display text-2xl sm:text-3xl font-semibold text-[#fff5df] leading-tight">
              Screens
            </p>
            <p className="text-[11px] text-[#ffafc5]">Miles Apart</p>
          </div>

          <div className="flex-1 flex flex-col items-center justify-center px-1">
            <div className="w-full flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-[#f4c97a] shrink-0" />
              <span className="flex-1 border-t border-dashed border-[#f4c97a]/55" />
              <Plane className="w-4 h-4 text-[#f4c97a] shrink-0" />
              <span className="flex-1 border-t border-dashed border-[#f4c97a]/55" />
              <span className="w-1.5 h-1.5 rounded-full bg-[#ff6b8b] shrink-0" />
            </div>
            <span className="mt-1 text-[9px] uppercase tracking-[0.2em] text-[#f4c97a]">
              Zero Distance
            </span>
          </div>

          <div className="text-right min-w-0">
            <p className="text-[10px] uppercase tracking-[0.2em] text-[#cfc6df]">To</p>
            <p className="font-display text-2xl sm:text-3xl font-semibold text-champagne leading-tight">
              Your Arms
            </p>
            <p className="text-[11px] text-[#ffe6b3]">First Real Hug</p>
          </div>
        </div>

        {/* Perforated divider */}
        <div className="my-5 border-t border-dashed border-[#f4c97a]/28" />

        {/* Passenger & details grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-left">
          <div>
            <p className="text-[9px] uppercase tracking-[0.2em] text-[#cfc6df]">Passengers</p>
            <p className="mt-0.5 text-sm font-semibold text-[#fff5df]">
              {config.recipientName} &amp; {config.senderName}
            </p>
          </div>
          <div>
            <p className="text-[9px] uppercase tracking-[0.2em] text-[#cfc6df]">Departure</p>
            <p className="mt-0.5 text-sm font-semibold text-[#ffe6b3]">2027 • Pakka!</p>
          </div>
          <div className="col-span-2 sm:col-span-1">
            <p className="text-[9px] uppercase tracking-[0.2em] text-[#cfc6df]">Seat / Class</p>
            <p className="mt-0.5 text-sm font-semibold text-[#ff9eb5]">
              Tight Hug • Forever
            </p>
          </div>
        </div>

        {/* Stamp action / confirmed seal */}
        <div className="mt-6 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-[11px] text-[#cfc6df]/85 text-center sm:text-left">
            {confirmed
              ? 'Ticket sealed! 2027 mein pakka milenge, mere Cutu ❤️'
              : 'Apna 2027 first-meeting ticket confirm karne ke liye tap karo ✨'}
          </p>

          {!confirmed ? (
            <button
              type="button"
              onClick={handleConfirm}
              className="btn-luxury rounded-full px-5 py-2.5 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer shrink-0"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Stamp This Ticket</span>
            </button>
          ) : (
            <motion.div
              initial={{ scale: 1.5, rotate: -18, opacity: 0 }}
              animate={{ scale: 1, rotate: -6, opacity: 1 }}
              transition={{ type: 'spring', stiffness: 360, damping: 20 }}
              className="rounded-xl border-2 border-[#f4c97a] px-4 py-1.5 bg-[#f4c97a]/12 text-[#ffe6b3] font-bold text-xs uppercase tracking-[0.2em] inline-flex items-center gap-1.5 shadow-[0_0_24px_rgba(244,201,122,0.3)] shrink-0"
            >
              <Check className="w-3.5 h-3.5" />
              <span>Confirmed • 2027</span>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}
