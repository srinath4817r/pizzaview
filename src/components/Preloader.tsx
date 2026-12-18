import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface PreloaderProps {
  onDone: () => void;
}

export const Preloader: React.FC<PreloaderProps> = ({ onDone }) => {
  const [stage, setStage] = useState<'box' | 'open' | 'exit'>('box');

  useEffect(() => {
    const t1 = window.setTimeout(() => setStage('open'), 450);
    const t2 = window.setTimeout(() => setStage('exit'), 1250);
    const t3 = window.setTimeout(onDone, 1650);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
  }, [onDone]);

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 1 }}
        animate={{ opacity: stage === 'exit' ? 0 : 1 }}
        transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
        className="fixed inset-0 z-[100] bg-[#0B0B0D] text-white flex flex-col items-center justify-center p-6 select-none"
      >
        <div className="relative flex flex-col items-center">
          {/* Self-opening box / emerging pizza reveal */}
          <motion.div
            initial={{ scale: 0.85, y: 12, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            transition={{ duration: 0.4 }}
            className="relative w-44 h-44 flex items-center justify-center"
          >
            <motion.img
              src="/food/hero-pizza-box.webp"
              alt=""
              animate={{
                scale: stage === 'open' || stage === 'exit' ? 1.08 : 0.96,
                y: stage === 'open' || stage === 'exit' ? 14 : 0,
                opacity: stage === 'exit' ? 0.3 : 0.92,
              }}
              transition={{ type: 'spring', stiffness: 200, damping: 20 }}
              className="w-40 h-40 object-contain cutout-shadow"
            />
            <motion.img
              src="/food/pizza-margherita.webp"
              alt=""
              initial={{ scale: 0.4, y: 24, opacity: 0, rotate: -25 }}
              animate={
                stage === 'open' || stage === 'exit'
                  ? { scale: 1.05, y: -22, opacity: 1, rotate: 0 }
                  : { scale: 0.45, y: 20, opacity: 0, rotate: -20 }
              }
              transition={{ type: 'spring', stiffness: 220, damping: 18 }}
              className="absolute w-32 h-32 object-contain cutout-shadow"
            />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
            className="mt-4 flex items-center gap-2.5"
          >
            <img src="/logo-mark.svg" alt="PizzaView" className="w-8 h-8 rounded-lg" />
            <span className="font-serif italic text-3xl tracking-tight text-white">
              PizzaView
            </span>
          </motion.div>

          <p className="mt-2 text-[11px] uppercase tracking-[0.28em] text-red-400 font-semibold">
            900°F Wood-Fired Studio
          </p>

          <button
            type="button"
            onClick={onDone}
            className="mt-6 text-[11px] uppercase tracking-[0.2em] text-zinc-500 hover:text-zinc-200 transition cursor-pointer"
          >
            Skip Intro →
          </button>
        </div>
      </motion.div>
    </AnimatePresence>
  );
};
