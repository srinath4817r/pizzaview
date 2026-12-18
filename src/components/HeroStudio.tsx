import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Flame,
  Sparkles,
  ArrowRight,
  ShoppingBag,
  Plus,
  Minus,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import type { MenuItem } from '../data/menu';
import type { BagLine } from './BagDrawer';
import { formatINR } from '../utils/currency';
import { getIngredientThumb } from '../utils/ingredientThumb';
import { BubbleButton } from './BubbleButton';
import { DietaryTag } from './DietaryTag';

interface HeroStudioProps {
  railItems: MenuItem[];
  bagLines: BagLine[];
  darkMode: boolean;
  onQuickAdd: (item: MenuItem, e: React.MouseEvent<HTMLElement>) => void;
  onUpdateQty: (id: string, size: string, delta: number) => void;
  onInspectItem: (item: MenuItem) => void;
  onJumpToBuilder: () => void;
  onJumpToMenu: () => void;
}

export const HeroStudio: React.FC<HeroStudioProps> = ({
  railItems,
  bagLines,
  darkMode,
  onQuickAdd,
  onUpdateQty,
  onInspectItem,
  onJumpToBuilder,
  onJumpToMenu,
}) => {
  const [selectedId, setSelectedId] = useState<string>(railItems[0]?.id ?? '');
  const [clockDir, setClockDir] = useState<1 | -1>(1);
  const [rotZ, setRotZ] = useState(0);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const [isDraggingStage, setIsDraggingStage] = useState(false);
  const stageRef = useRef<HTMLDivElement>(null);
  const scrollerRef = useRef<HTMLDivElement>(null);

  const dragRef = useRef<{
    active: boolean;
    moved: boolean;
    startX: number;
    startY: number;
    lastAngle: number;
  }>({ active: false, moved: false, startX: 0, startY: 0, lastAngle: 0 });

  const railDragRef = useRef<{
    active: boolean;
    moved: boolean;
    startX: number;
    scrollLeft: number;
  }>({ active: false, moved: false, startX: 0, scrollLeft: 0 });

  const activeIdx = Math.max(
    0,
    railItems.findIndex((m) => m.id === selectedId)
  );
  const active = railItems[activeIdx] ?? railItems[0];
  const prevOrbitItem =
    railItems[(activeIdx - 1 + railItems.length) % railItems.length];
  const nextOrbitItem =
    railItems[(activeIdx + 1) % railItems.length];

  const defaultSize = active.sizes[0] ?? 'Regular';
  const qtyInBag = bagLines
    .filter((l) => l.item.id === active.id)
    .reduce((s, l) => s + l.qty, 0);

  const selectWithClockRoll = (targetId: string, dir: 1 | -1) => {
    setClockDir(dir);
    setSelectedId(targetId);
    setRotZ(0);
  };

  const getPointerAngle = (clientX: number, clientY: number) => {
    const el = stageRef.current;
    if (!el) return 0;
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    return (Math.atan2(clientY - cy, clientX - cx) * 180) / Math.PI;
  };

  const handleStagePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    setIsDraggingStage(true);
    dragRef.current = {
      active: true,
      moved: false,
      startX: e.clientX,
      startY: e.clientY,
      lastAngle: getPointerAngle(e.clientX, e.clientY),
    };
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };

  const handleStagePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = stageRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;

    if (dragRef.current.active) {
      const dist = Math.hypot(
        e.clientX - dragRef.current.startX,
        e.clientY - dragRef.current.startY
      );
      if (dist > 4) dragRef.current.moved = true;

      if (active.isPizza) {
        const nextAngle = getPointerAngle(e.clientX, e.clientY);
        let delta = nextAngle - dragRef.current.lastAngle;
        if (delta > 180) delta -= 360;
        if (delta < -180) delta += 360;
        dragRef.current.lastAngle = nextAngle;
        setRotZ((prev) => prev + delta);
        setTilt({
          rx: Math.max(-14, Math.min(14, -ny * 10)),
          ry: Math.max(-14, Math.min(14, nx * 10)),
        });
      } else {
        setTilt({
          rx: Math.max(-18, Math.min(18, -ny * 16)),
          ry: Math.max(-18, Math.min(18, nx * 16)),
        });
      }
    } else {
      setTilt({
        rx: Math.max(-10, Math.min(10, -ny * 8)),
        ry: Math.max(-10, Math.min(10, nx * 8)),
      });
    }
  };

  const handleStagePointerUp = () => {
    setIsDraggingStage(false);
    if (dragRef.current.active && !dragRef.current.moved) {
      onInspectItem(active);
    }
    dragRef.current.active = false;
    setTilt({ rx: 0, ry: 0 });
  };

  const handleRailItemClick = (item: MenuItem, idx: number) => {
    if (railDragRef.current.moved) {
      railDragRef.current.moved = false;
      return;
    }
    if (item.id === active.id) {
      onInspectItem(item);
    } else {
      selectWithClockRoll(item.id, idx >= activeIdx ? 1 : -1);
    }
  };

  const scrollRailBy = (dx: number) => {
    scrollerRef.current?.scrollBy({ left: dx, behavior: 'smooth' });
  };

  const firstIng = active.ingredients[0] ?? 'Mozzarella';
  const secondIng = active.ingredients[1] ?? active.ingredients[0] ?? 'Basil';

  return (
    <section
      className={`relative overflow-hidden border-b transition-colors duration-500 ${
        darkMode
          ? 'border-white/10 bg-gradient-to-b from-[#131317] via-[#0E0E10] to-[#0B0B0D]'
          : 'border-black/8 bg-gradient-to-b from-[#ECEBE6] via-[#F5F5F3] to-[#F5F5F3]'
      }`}
    >
      {/* Ambient oven radial glow */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background: darkMode
            ? 'radial-gradient(circle at 68% 40%, rgba(185, 28, 28, 0.22) 0%, rgba(217, 119, 6, 0.08) 38%, transparent 68%)'
            : 'radial-gradient(circle at 68% 40%, rgba(185, 28, 28, 0.09) 0%, rgba(217, 119, 6, 0.05) 38%, transparent 68%)',
        }}
      />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-8 pt-6 sm:pt-10 pb-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-6 items-center">
          {/* Left Editorial Display Column */}
          <div className="lg:col-span-6 space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-red-500/30 bg-red-600/12 text-red-500 text-[11px] font-semibold uppercase tracking-[0.2em]">
              <Flame className="w-3.5 h-3.5" />
              <span>900°F Volcanic Stone · 90 Seconds</span>
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={active.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10, transition: { duration: 0.14 } }}
                transition={{ duration: 0.24 }}
              >
                <div className="flex flex-wrap items-center gap-2 text-xs uppercase tracking-[0.2em] text-neutral-400 mb-1.5">
                  <DietaryTag veg={active.veg} size="sm" />
                  <img
                    src={active.image}
                    alt=""
                    draggable={false}
                    className="w-4 h-4 object-contain"
                  />
                  <span>
                    {active.categoryLabel} · {active.prepMinutes} Min Bake
                  </span>
                </div>
                <h1 className="font-display text-4xl sm:text-6xl xl:text-[74px] leading-[0.94] uppercase tracking-tight">
                  {active.name.split(' ').slice(0, 2).join(' ')}
                  <span className="block text-[#DC2626]">
                    {active.name.split(' ').slice(2).join(' ') || 'WOOD-FIRED'}
                  </span>
                </h1>
                <p
                  className={`mt-2.5 text-sm sm:text-base max-w-lg leading-relaxed ${
                    darkMode ? 'text-zinc-300' : 'text-neutral-600'
                  }`}
                >
                  {active.description}
                </p>

                {/* Real Miniature Photographic Ingredient Chips (Zero Plain Red Dots!) */}
                <div className="mt-3 flex flex-wrap items-center gap-1.5">
                  {active.ingredients.map((ing) => (
                    <span
                      key={ing}
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium border ${
                        darkMode
                          ? 'bg-zinc-900/80 border-white/12 text-zinc-200'
                          : 'bg-white border-black/10 text-neutral-700'
                      }`}
                    >
                      <img
                        src={getIngredientThumb(ing)}
                        alt=""
                        draggable={false}
                        className="w-4 h-4 object-contain shrink-0"
                      />
                      <span>{ing}</span>
                    </span>
                  ))}
                </div>
              </motion.div>
            </AnimatePresence>

            {/* Price + Quantity Stepper / Add to Bag + Build Pie + 50 Menu Items */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <div className="flex items-baseline gap-2 mr-1">
                <span className="font-display text-3xl sm:text-4xl">
                  {formatINR(active.price)}
                </span>
                {active.originalPrice && (
                  <span className="text-sm text-neutral-400 line-through">
                    {formatINR(active.originalPrice)}
                  </span>
                )}
              </div>

              {qtyInBag > 0 ? (
                <div className="inline-flex items-center rounded-full bg-[#B91C1C] text-white p-1 shadow-lg shadow-red-900/30">
                  <BubbleButton
                    onClick={() => onUpdateQty(active.id, defaultSize, -1)}
                    className="w-8 h-8 rounded-full hover:bg-black/20 flex items-center justify-center"
                    aria-label="Decrease quantity"
                  >
                    <Minus className="w-4 h-4" />
                  </BubbleButton>
                  <span className="px-3 text-sm font-bold min-w-[28px] text-center">
                    {qtyInBag}
                  </span>
                  <BubbleButton
                    onClick={(e) => onQuickAdd(active, e)}
                    className="w-8 h-8 rounded-full hover:bg-black/20 flex items-center justify-center"
                    aria-label="Increase quantity"
                  >
                    <Plus className="w-4 h-4" />
                  </BubbleButton>
                </div>
              ) : (
                <BubbleButton
                  onClick={(e) => onQuickAdd(active, e)}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-[#B91C1C] hover:bg-[#991B1B] text-white text-xs sm:text-sm font-semibold shadow-lg shadow-red-900/30"
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span>Add to Bag</span>
                </BubbleButton>
              )}

              <BubbleButton
                onClick={onJumpToBuilder}
                className={`inline-flex items-center gap-2 px-4 py-3 rounded-full border text-xs sm:text-sm font-semibold transition ${
                  darkMode
                    ? 'border-white/20 bg-white/5 hover:bg-white/10 text-white'
                    : 'border-black/15 bg-white hover:bg-neutral-100 text-[#111111]'
                }`}
              >
                <Sparkles className="w-4 h-4 text-amber-500" />
                <span>Build Your Pie</span>
              </BubbleButton>

              <BubbleButton
                onClick={onJumpToMenu}
                className="inline-flex items-center gap-1 px-3 py-2 text-xs font-semibold text-red-500 hover:text-red-400"
              >
                <span>50 Menu Items</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </BubbleButton>
            </div>
          </div>

          {/* Right Clock-Orbit 3D Stage with Dimmed Side Pieces & Pointer-Arrow Ingredient Callouts */}
          <div className="lg:col-span-6 flex flex-col items-center">
            <div
              ref={stageRef}
              onPointerDown={handleStagePointerDown}
              onPointerMove={handleStagePointerMove}
              onPointerUp={handleStagePointerUp}
              onPointerCancel={handleStagePointerUp}
              onPointerLeave={() => {
                if (!dragRef.current.active) setTilt({ rx: 0, ry: 0 });
              }}
              onDragStart={(e) => e.preventDefault()}
              className="relative w-full flex items-center justify-center min-h-[320px] sm:min-h-[410px] cursor-grab active:cursor-grabbing select-none touch-none"
              style={{ perspective: 1100 }}
            >
              {/* Dimmed Adjacent Orbit Piece 1 (Top-Right): Click grows & rolls clockwise into center */}
              <motion.button
                type="button"
                onPointerDown={(e) => e.stopPropagation()}
                onPointerUp={(e) => e.stopPropagation()}
                onClick={(e) => {
                  e.stopPropagation();
                  selectWithClockRoll(nextOrbitItem.id, 1);
                }}
                whileHover={{ scale: 1.12, opacity: 0.9 }}
                title={`Roll in ${nextOrbitItem.name}`}
                className="hidden sm:flex items-center justify-center absolute top-2 right-4 w-24 h-24 md:w-28 md:h-28 z-30 cursor-pointer transition-opacity"
                style={{
                  opacity: 0.48,
                  filter: 'brightness(0.76) drop-shadow(0 12px 20px rgba(0,0,0,0.45))',
                }}
              >
                <AnimatePresence mode="popLayout">
                  <motion.img
                    key={`orbit-next-${nextOrbitItem.id}`}
                    src={nextOrbitItem.image}
                    alt={nextOrbitItem.name}
                    draggable={false}
                    onDragStart={(e) => e.preventDefault()}
                    initial={{
                      opacity: 0,
                      scale: clockDir > 0 ? 0.45 : 1.45,
                      x: clockDir > 0 ? 36 : -95,
                      y: clockDir > 0 ? -24 : 65,
                      rotate: clockDir > 0 ? 30 : -35,
                    }}
                    animate={{
                      opacity: 1,
                      scale: 1,
                      x: 0,
                      y: 0,
                      rotate: 0,
                    }}
                    exit={{
                      opacity: 0,
                      scale: clockDir > 0 ? 1.35 : 0.45,
                      x: clockDir > 0 ? -75 : 30,
                      y: clockDir > 0 ? 55 : -20,
                      rotate: clockDir > 0 ? -28 : 24,
                      transition: { duration: 0.24 },
                    }}
                    transition={{ type: 'spring', stiffness: 210, damping: 22 }}
                    className="w-full h-full object-contain pointer-events-none"
                  />
                </AnimatePresence>
              </motion.button>

              {/* Dimmed Adjacent Orbit Piece 2 (Bottom-Left): Click grows & rolls counter-clockwise into center */}
              <motion.button
                type="button"
                onPointerDown={(e) => e.stopPropagation()}
                onPointerUp={(e) => e.stopPropagation()}
                onClick={(e) => {
                  e.stopPropagation();
                  selectWithClockRoll(prevOrbitItem.id, -1);
                }}
                whileHover={{ scale: 1.12, opacity: 0.9 }}
                title={`Roll in ${prevOrbitItem.name}`}
                className="hidden sm:flex items-center justify-center absolute bottom-2 left-4 w-24 h-24 md:w-28 md:h-28 z-30 cursor-pointer transition-opacity"
                style={{
                  opacity: 0.48,
                  filter: 'brightness(0.76) drop-shadow(0 12px 20px rgba(0,0,0,0.45))',
                }}
              >
                <AnimatePresence mode="popLayout">
                  <motion.img
                    key={`orbit-prev-${prevOrbitItem.id}`}
                    src={prevOrbitItem.image}
                    alt={prevOrbitItem.name}
                    draggable={false}
                    onDragStart={(e) => e.preventDefault()}
                    initial={{
                      opacity: 0,
                      scale: clockDir > 0 ? 1.45 : 0.45,
                      x: clockDir > 0 ? 95 : -36,
                      y: clockDir > 0 ? -65 : 24,
                      rotate: clockDir > 0 ? 35 : -30,
                    }}
                    animate={{
                      opacity: 1,
                      scale: 1,
                      x: 0,
                      y: 0,
                      rotate: 0,
                    }}
                    exit={{
                      opacity: 0,
                      scale: clockDir > 0 ? 0.45 : 1.35,
                      x: clockDir > 0 ? -30 : 75,
                      y: clockDir > 0 ? 20 : -55,
                      rotate: clockDir > 0 ? -24 : 28,
                      transition: { duration: 0.24 },
                    }}
                    transition={{ type: 'spring', stiffness: 210, damping: 22 }}
                    className="w-full h-full object-contain pointer-events-none"
                  />
                </AnimatePresence>
              </motion.button>

              {/* Central Pizza Frame holding Ingredient Callouts anchored directly onto the Pie + Animated Pizza */}
              <div className="relative z-20 w-[250px] h-[250px] sm:w-[340px] sm:h-[340px] flex items-center justify-center">
                {/* Top-Left Ingredient Callout with Real Particle Thumbnail & Arrow Pointing Onto the Ingredient */}
                <motion.div
                  key={`callout-1-${active.id}`}
                  initial={{ opacity: 0, x: -12 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="hidden sm:flex items-start absolute -top-1 -left-24 lg:-left-20 z-30 pointer-events-none"
                >
                  <div
                    className={`flex items-center gap-2 px-3 py-1.5 rounded-full border text-[11px] font-medium whitespace-nowrap backdrop-blur-md ${
                      darkMode
                        ? 'bg-zinc-900/90 border-white/15 text-zinc-100'
                        : 'bg-white/95 border-black/10 text-neutral-900 shadow-sm'
                    }`}
                  >
                    <img
                      src={getIngredientThumb(firstIng)}
                      alt=""
                      draggable={false}
                      className="w-5 h-5 object-contain"
                    />
                    <span>{firstIng}</span>
                  </div>
                  <svg width="118" height="92" viewBox="0 0 118 92" fill="none" className="overflow-visible -ml-1 mt-2 shrink-0">
                    <path
                      d="M4 8 Q58 6 108 76"
                      stroke={darkMode ? 'rgba(255,255,255,0.72)' : 'rgba(17,17,17,0.65)'}
                      strokeWidth="1.6"
                      strokeDasharray="4 3"
                      fill="none"
                    />
                    <circle cx="110" cy="79" r="4.5" fill="#DC2626" stroke="#FFFFFF" strokeWidth="1.5" />
                    <polygon
                      points="111,81 101,75 108,69"
                      fill="#DC2626"
                    />
                  </svg>
                </motion.div>

                {/* Bottom-Right Ingredient Callout with Real Particle Thumbnail & Arrow Pointing Onto the Ingredient */}
                <motion.div
                  key={`callout-2-${active.id}`}
                  initial={{ opacity: 0, x: 12 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="hidden sm:flex items-end absolute -bottom-1 -right-24 lg:-right-20 z-30 pointer-events-none"
                >
                  <svg width="122" height="92" viewBox="0 0 122 92" fill="none" className="overflow-visible -mr-1 mb-2 shrink-0">
                    <path
                      d="M118 82 Q62 84 14 14"
                      stroke={darkMode ? 'rgba(255,255,255,0.72)' : 'rgba(17,17,17,0.65)'}
                      strokeWidth="1.6"
                      strokeDasharray="4 3"
                      fill="none"
                    />
                    <circle cx="12" cy="11" r="4.5" fill="#DC2626" stroke="#FFFFFF" strokeWidth="1.5" />
                    <polygon
                      points="11,9 21,15 14,21"
                      fill="#DC2626"
                    />
                  </svg>
                  <div
                    className={`flex items-center gap-2 px-3 py-1.5 rounded-full border text-[11px] font-medium whitespace-nowrap backdrop-blur-md ${
                      darkMode
                        ? 'bg-zinc-900/90 border-white/15 text-zinc-100'
                        : 'bg-white/95 border-black/10 text-neutral-900 shadow-sm'
                    }`}
                  >
                    <img
                      src={getIngredientThumb(secondIng)}
                      alt=""
                      draggable={false}
                      className="w-5 h-5 object-contain"
                    />
                    <span>{secondIng}</span>
                  </div>
                </motion.div>

                {/* Ambient Spotlight Ember Glow Aura (pulses smoothly on item change) */}
                <motion.div
                  key={`glow-${active.id}`}
                  initial={{ opacity: 0.85, scale: 0.65 }}
                  animate={{ opacity: 0.35, scale: 1.06 }}
                  transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
                  className="pointer-events-none absolute inset-4 rounded-full blur-2xl z-10"
                  style={{
                    background: `radial-gradient(circle, ${active.accentColor}66 0%, rgba(220,38,38,0.22) 48%, transparent 75%)`,
                  }}
                />

                {/* Central Bright Spotlight Pizza: Growing Clock-Arc Orbit Transition + Independent Silky 360° Drag Rotation */}
                <AnimatePresence mode="popLayout">
                  <motion.div
                    key={active.id}
                    initial={{
                      opacity: 0.42,
                      x: clockDir > 0 ? 175 : -175,
                      y: clockDir > 0 ? -115 : 115,
                      scale: 0.34,
                      rotateZ: clockDir > 0 ? 55 : -55,
                    }}
                    animate={{
                      opacity: 1,
                      x: 0,
                      y: 0,
                      scale: 1,
                      rotateZ: 0,
                    }}
                    exit={{
                      opacity: 0,
                      x: clockDir > 0 ? -170 : 170,
                      y: clockDir > 0 ? 115 : -115,
                      scale: 0.34,
                      rotateZ: clockDir > 0 ? -50 : 50,
                      transition: { duration: 0.3, ease: [0.22, 1, 0.36, 1] },
                    }}
                    transition={{ type: 'spring', stiffness: 185, damping: 20, mass: 0.9 }}
                    className="relative z-20 w-full h-full flex items-center justify-center"
                    style={{ transformStyle: 'preserve-3d' }}
                  >
                    <div
                      className="w-full h-full flex items-center justify-center"
                      style={{
                        transformStyle: 'preserve-3d',
                        transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) rotateZ(${active.isPizza ? rotZ : 0}deg)`,
                        transition: isDraggingStage
                          ? 'none'
                          : 'transform 240ms cubic-bezier(0.22, 1, 0.36, 1)',
                      }}
                    >
                      <img
                        src={active.image}
                        alt={active.name}
                        draggable={false}
                        onDragStart={(e) => e.preventDefault()}
                        className={`w-full h-full object-contain pointer-events-none ${
                          darkMode ? 'cutout-shadow' : 'cutout-shadow-light'
                        }`}
                      />
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </div>
        </div>

        {/* Borderless Scrollable Horizontal Rail (Click once to pick up, click again for details) */}
        <div className="mt-6 relative">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] uppercase tracking-[0.2em] text-neutral-400 font-semibold">
              Scroll Rail · Click to Spotlight · Click Again for Details
            </span>
            <div className="hidden sm:flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => scrollRailBy(-320)}
                aria-label="Scroll rail left"
                className={`w-7 h-7 rounded-full border flex items-center justify-center cursor-pointer transition ${
                  darkMode
                    ? 'bg-zinc-900 border-white/15 hover:bg-zinc-800 text-zinc-300'
                    : 'bg-white border-black/10 hover:bg-neutral-100 text-neutral-700'
                }`}
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => scrollRailBy(320)}
                aria-label="Scroll rail right"
                className={`w-7 h-7 rounded-full border flex items-center justify-center cursor-pointer transition ${
                  darkMode
                    ? 'bg-zinc-900 border-white/15 hover:bg-zinc-800 text-zinc-300'
                    : 'bg-white border-black/10 hover:bg-neutral-100 text-neutral-700'
                }`}
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div
            ref={scrollerRef}
            onMouseDown={(e) => {
              const el = scrollerRef.current;
              if (!el) return;
              railDragRef.current = {
                active: true,
                moved: false,
                startX: e.clientX,
                scrollLeft: el.scrollLeft,
              };
            }}
            onMouseMove={(e) => {
              const el = scrollerRef.current;
              if (!el || !railDragRef.current.active) return;
              const dx = e.clientX - railDragRef.current.startX;
              if (Math.abs(dx) > 6) railDragRef.current.moved = true;
              el.scrollLeft = railDragRef.current.scrollLeft - dx;
            }}
            onMouseUp={() => {
              railDragRef.current.active = false;
            }}
            onMouseLeave={() => {
              railDragRef.current.active = false;
            }}
            className="flex items-center gap-3 overflow-x-auto no-scrollbar py-3 px-1 cursor-grab active:cursor-grabbing select-none"
          >
            {railItems.map((item, idx) => {
              const isSelected = item.id === active.id;
              return (
                <motion.button
                  key={item.id}
                  type="button"
                  onClick={() => handleRailItemClick(item, idx)}
                  animate={{
                    y: isSelected ? -10 : 0,
                    scale: isSelected ? 1.12 : 0.94,
                    opacity: isSelected ? 1 : 0.78,
                  }}
                  whileHover={{ y: isSelected ? -12 : -5, opacity: 1, scale: isSelected ? 1.14 : 1.02 }}
                  transition={{ type: 'spring', stiffness: 260, damping: 22 }}
                  className="shrink-0 w-36 sm:w-40 px-2 py-2 text-center cursor-pointer bg-transparent border-0 outline-none select-none"
                >
                  <div className="relative w-full h-28 flex items-center justify-center">
                    <img
                      src={item.image}
                      alt={item.name}
                      draggable={false}
                      onDragStart={(e) => e.preventDefault()}
                      className={`max-w-[92%] max-h-[92%] object-contain transition-transform ${
                        darkMode ? 'cutout-shadow' : 'cutout-shadow-light'
                      }`}
                    />
                  </div>
                  <div className="mt-1.5 flex items-center justify-center gap-1.5">
                    <img
                      src={getIngredientThumb(item.ingredients[0] ?? item.name)}
                      alt=""
                      draggable={false}
                      className="w-3.5 h-3.5 object-contain shrink-0"
                    />
                    <span
                      className={`text-xs font-semibold truncate ${
                        isSelected
                          ? 'text-red-500'
                          : darkMode
                          ? 'text-zinc-200'
                          : 'text-[#111111]'
                      }`}
                    >
                      {item.name}
                    </span>
                  </div>
                  <div className="mt-1 flex items-center justify-center gap-1.5 text-[11px]">
                    <DietaryTag veg={item.veg} size="xs" />
                    <span className="font-bold text-red-500">{formatINR(item.price)}</span>
                  </div>
                </motion.button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
