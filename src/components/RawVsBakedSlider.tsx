import React, { useState, useRef } from 'react';
import { MoveHorizontal } from 'lucide-react';

interface RawVsBakedSliderProps {
  darkMode: boolean;
}

export const RawVsBakedSlider: React.FC<RawVsBakedSliderProps> = ({ darkMode }) => {
  const [splitPct, setSplitPct] = useState(50);
  const trackRef = useRef<HTMLDivElement>(null);
  const draggingRef = useRef(false);

  const updateFromClientX = (clientX: number) => {
    const el = trackRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setSplitPct(Math.max(8, Math.min(92, pct)));
  };

  return (
    <section
      className={`py-14 sm:py-20 border-b transition-colors duration-500 ${
        darkMode ? 'border-white/10 bg-[#0B0B0D]' : 'border-black/8 bg-[#ECEBE6]'
      }`}
    >
      <div className="max-w-5xl mx-auto px-4 sm:px-8 text-center">
        <span className="text-[11px] font-semibold uppercase tracking-[0.24em] text-red-500">
          Interactive Oven Comparison
        </span>
        <h2 className="font-display text-4xl sm:text-6xl uppercase tracking-tight mt-1 mb-8 leading-[0.95]">
          NINETY SECONDS.
          <span className="block text-[#DC2626]">NINE HUNDRED DEGREES.</span>
        </h2>

        <div
          ref={trackRef}
          onPointerDown={(e) => {
            draggingRef.current = true;
            (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
            updateFromClientX(e.clientX);
          }}
          onPointerMove={(e) => {
            if (draggingRef.current) updateFromClientX(e.clientX);
          }}
          onPointerUp={() => {
            draggingRef.current = false;
          }}
          className="relative w-full h-[320px] sm:h-[430px] rounded-3xl overflow-hidden border border-white/15 shadow-2xl cursor-ew-resize select-none touch-none"
        >
          {/* RIGHT BASE: WOOD-FIRED BAKED */}
          <div className="absolute inset-0 bg-gradient-to-br from-[#7F1D1D] via-[#450A0A] to-[#140707] flex items-center justify-center">
            <img
              src="/food/pizza-baked.webp"
              alt="900 degree wood-fired baked pizza"
              draggable={false}
              className="w-[240px] h-[240px] sm:w-[340px] sm:h-[340px] object-contain cutout-shadow pointer-events-none"
            />
            <span className="absolute bottom-5 right-5 px-3 py-1 rounded-full bg-amber-500 text-[#111111] font-display text-sm tracking-wider">
              BAKED · 90s
            </span>
          </div>

          {/* LEFT OVERLAY: RAW UNBAKED */}
          <div
            className="absolute inset-0 bg-gradient-to-br from-[#18181B] via-[#111114] to-[#09090B] flex items-center justify-center"
            style={{ clipPath: `inset(0 ${100 - splitPct}% 0 0)` }}
          >
            <img
              src="/food/pizza-raw.webp"
              alt="Raw stretched dough pizza before oven"
              draggable={false}
              className="w-[240px] h-[240px] sm:w-[340px] sm:h-[340px] object-contain cutout-shadow pointer-events-none"
            />
            <span className="absolute bottom-5 left-5 px-3 py-1 rounded-full bg-white text-[#111111] font-display text-sm tracking-wider">
              RAW · 0s
            </span>
          </div>

          {/* DRAGGABLE CENTER DIVIDER LINE & HANDLE */}
          <div
            className="absolute top-0 bottom-0 w-0.5 bg-white/85 pointer-events-none"
            style={{ left: `${splitPct}%` }}
          >
            <div className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-white text-[#111111] shadow-xl flex items-center justify-center border-2 border-red-600">
              <MoveHorizontal className="w-5 h-5" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
