import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ShoppingBag, ArrowUpRight } from 'lucide-react';
import { SHOWCASE_CARDS, MENU_ITEMS, type MenuItem } from '../data/menu';
import { formatINR } from '../utils/currency';
import { BubbleButton } from './BubbleButton';
import { DietaryTag } from './DietaryTag';

interface ShowcaseStripsProps {
  onAddToBag: (item: MenuItem, e: React.MouseEvent<HTMLElement>) => void;
  onInspectItem: (item: MenuItem) => void;
}

export const ShowcaseStrips: React.FC<ShowcaseStripsProps> = ({
  onAddToBag,
  onInspectItem,
}) => {
  const [activeIdx, setActiveIdx] = useState(0);
  const current = SHOWCASE_CARDS[activeIdx];
  const linkedItem =
    MENU_ITEMS.find((m) => m.id === current.itemId) ?? MENU_ITEMS[0];

  return (
    <section className="relative overflow-hidden border-b border-white/10">
      <motion.div
        animate={{ backgroundColor: current.bgHex }}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        className="w-full py-14 sm:py-20 text-white"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Left Editorial Typographic Block */}
          <div className="lg:col-span-6 space-y-5">
            <div className="flex flex-wrap gap-2">
              {SHOWCASE_CARDS.map((card, idx) => (
                <BubbleButton
                  key={card.id}
                  onClick={() => setActiveIdx(idx)}
                  className={`px-3.5 py-1.5 rounded-full text-[11px] font-bold uppercase tracking-[0.16em] border transition ${
                    idx === activeIdx
                      ? 'bg-white text-[#111111] border-white'
                      : 'bg-black/20 text-white/80 border-white/25 hover:bg-black/35'
                  }`}
                >
                  {card.pizzaName.split(' ')[0]}
                </BubbleButton>
              ))}
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={current.id}
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -14 }}
                transition={{ duration: 0.3 }}
                className="space-y-3"
              >
                <h2 className="font-display text-5xl sm:text-7xl uppercase leading-[0.94] tracking-tight">
                  {current.headline}
                </h2>
                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <DietaryTag veg={linkedItem.veg} size="sm" solid />
                  <span className="text-sm sm:text-base font-semibold uppercase tracking-[0.16em] text-white/90">
                    {current.pizzaName}
                  </span>
                  <span className="font-display text-3xl sm:text-4xl">
                    {formatINR(current.price)}
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-white/80 max-w-md">
                  {current.subtitle}
                </p>
              </motion.div>
            </AnimatePresence>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <BubbleButton
                onClick={(e) => onAddToBag(linkedItem, e)}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-white text-[#111111] hover:bg-zinc-100 text-xs sm:text-sm font-bold shadow-xl"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>Add {linkedItem.name.split(' ')[0]} to Bag</span>
              </BubbleButton>
              <BubbleButton
                onClick={() => onInspectItem(linkedItem)}
                className="inline-flex items-center gap-1.5 px-4 py-3 rounded-full border border-white/35 bg-black/15 hover:bg-black/30 text-white text-xs sm:text-sm font-medium"
              >
                <span>Inspect 3D</span>
                <ArrowUpRight className="w-4 h-4" />
              </BubbleButton>
            </div>
          </div>

          {/* Right Rotating 3D Cutout Pizza */}
          <div className="lg:col-span-6 flex items-center justify-center">
            <AnimatePresence mode="wait">
              <motion.div
                key={current.id}
                initial={{ opacity: 0, scale: 0.78, rotate: -30 }}
                animate={{ opacity: 1, scale: 1, rotate: 0 }}
                exit={{ opacity: 0, scale: 0.82, rotate: 28 }}
                transition={{ type: 'spring', stiffness: 200, damping: 20 }}
                onClick={() => onInspectItem(linkedItem)}
                className="w-[270px] h-[270px] sm:w-[370px] sm:h-[370px] flex items-center justify-center cursor-pointer"
              >
                <img
                  src={current.image}
                  alt={current.pizzaName}
                  className="w-full h-full object-contain cutout-shadow animate-spin-slow"
                />
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </motion.div>
    </section>
  );
};
