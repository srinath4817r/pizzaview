import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { STORY_PANELS } from '../data/menu';

interface StoryAccordionProps {
  darkMode: boolean;
}

export const StoryAccordion: React.FC<StoryAccordionProps> = ({ darkMode }) => {
  const [activeId, setActiveId] = useState<string>(STORY_PANELS[0].id);

  return (
    <section
      className={`py-14 sm:py-20 border-b transition-colors duration-500 ${
        darkMode ? 'border-white/10 bg-[#0E0E10]' : 'border-black/8 bg-[#F5F5F3]'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-[0.22em] text-red-500">
              12 Studio Pillars · Scroll & Tap
            </span>
            <h2 className="font-display text-4xl sm:text-6xl uppercase tracking-tight leading-[0.95] mt-1">
              FIRE, FLOUR, <span className="text-[#DC2626]">TIME.</span>
            </h2>
          </div>
          <p className={`text-sm max-w-sm ${darkMode ? 'text-zinc-400' : 'text-neutral-600'}`}>
            Hover or tap any studio pillar across all 12 craft cards to inspect our wood-fired kitchen.
          </p>
        </div>

        {/* 2 full-width rows of 6 pillars on desktop, stacked cleanly on mobile */}
        <div className="grid grid-cols-1 gap-3">
          {[STORY_PANELS.slice(0, 6), STORY_PANELS.slice(6, 12)].map((group, rowIdx) => (
            <div key={rowIdx} className="flex flex-col md:flex-row gap-2.5 h-auto md:h-[310px]">
              {group.map((panel) => {
                const expanded = activeId === panel.id;
                return (
                  <motion.div
                    key={panel.id}
                    onMouseEnter={() => setActiveId(panel.id)}
                    onClick={() => setActiveId(panel.id)}
                    layout
                    transition={{ type: 'spring', stiffness: 250, damping: 26 }}
                    className={`relative rounded-2xl overflow-hidden cursor-pointer border border-white/12 flex flex-col justify-between p-4 text-white ${
                      expanded ? 'md:flex-[3.2] min-h-[210px]' : 'md:flex-[1] min-h-[68px]'
                    }`}
                    style={{ background: panel.bgGradient }}
                  >
                    <div className="flex items-center justify-between gap-2 z-10">
                      <span className="font-display text-lg sm:text-xl tracking-wide truncate">
                        {panel.title}
                      </span>
                      <span className="shrink-0 px-2 py-0.5 rounded-full bg-white/15 backdrop-blur-xs text-[9px] font-bold tracking-widest">
                        {panel.metric}
                      </span>
                    </div>

                    <motion.img
                      src={panel.image}
                      alt={panel.title}
                      draggable={false}
                      onDragStart={(e) => e.preventDefault()}
                      animate={{
                        opacity: expanded ? 1 : 0.25,
                        scale: expanded ? 1 : 0.68,
                        rotate: expanded ? 0 : -12,
                      }}
                      transition={{ duration: 0.32 }}
                      className={`pointer-events-none self-center my-1.5 object-contain cutout-shadow ${
                        expanded ? 'w-32 h-32 sm:w-36 sm:h-36' : 'hidden md:block w-20 h-20'
                      }`}
                    />

                    {expanded && (
                      <motion.p
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="z-10 text-xs text-zinc-200 leading-relaxed"
                      >
                        {panel.summary}
                      </motion.p>
                    )}
                  </motion.div>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
