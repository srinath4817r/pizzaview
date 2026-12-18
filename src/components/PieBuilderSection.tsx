import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Check, RotateCcw, ShoppingBag, Sparkles } from 'lucide-react';
import { BUILDER_TOPPINGS, type MenuItem } from '../data/menu';
import { formatINR } from '../utils/currency';
import { BubbleButton } from './BubbleButton';
import { DietaryTag } from './DietaryTag';

interface PieBuilderSectionProps {
  darkMode: boolean;
  onAddCustomPie: (
    item: MenuItem,
    size: string,
    sourceRect: DOMRect | null,
    imgSrc: string
  ) => void;
}

const PIE_SIZES = [
  { label: 'Regular 9"', add: 0, scale: 0.9 },
  { label: 'Medium 11"', add: 90, scale: 1.0 },
  { label: 'Large 14"', add: 180, scale: 1.08 },
];

const CRUST_STYLES = [
  { label: 'Neapolitan Sourdough', add: 0 },
  { label: 'Molten Cheese Burst', add: 99 },
  { label: 'Crispy Roman Thin', add: 30 },
];

const TOPPING_FX: Record<
  string,
  { glow: string; label: string; ringColor: string }
> = {
  mozzarella: {
    glow: 'radial-gradient(circle, rgba(254,249,195,0.75) 0%, rgba(253,224,71,0.22) 55%, transparent 75%)',
    label: 'Cheesy Melt Stretch!',
    ringColor: '#FEF08A',
  },
  basil: {
    glow: 'radial-gradient(circle, rgba(74,222,128,0.65) 0%, rgba(22,163,74,0.2) 55%, transparent 75%)',
    label: 'Fresh Herb Flutter!',
    ringColor: '#4ADE80',
  },
  pepperoni: {
    glow: 'radial-gradient(circle, rgba(239,68,68,0.7) 0%, rgba(185,28,28,0.25) 55%, transparent 75%)',
    label: '900°F Ember Sizzle!',
    ringColor: '#EF4444',
  },
  mushroom: {
    glow: 'radial-gradient(circle, rgba(214,195,165,0.6) 0%, rgba(120,85,55,0.22) 55%, transparent 75%)',
    label: 'Earthy Truffle Dust!',
    ringColor: '#D6B892',
  },
  paneer: {
    glow: 'radial-gradient(circle, rgba(251,146,60,0.7) 0%, rgba(234,88,12,0.24) 55%, transparent 75%)',
    label: 'Charred Peri Spice!',
    ringColor: '#FB923C',
  },
  jalapeno: {
    glow: 'radial-gradient(circle, rgba(132,204,22,0.65) 0%, rgba(21,128,61,0.22) 55%, transparent 75%)',
    label: 'Zesty Chili Kick!',
    ringColor: '#84CC16',
  },
  olives: {
    glow: 'radial-gradient(circle, rgba(168,85,247,0.45) 0%, rgba(39,39,42,0.3) 55%, transparent 75%)',
    label: 'Kalamata Olive Press!',
    ringColor: '#A855F7',
  },
  tomatoes: {
    glow: 'radial-gradient(circle, rgba(248,113,113,0.7) 0%, rgba(220,38,38,0.22) 55%, transparent 75%)',
    label: 'Juicy San Marzano Pop!',
    ringColor: '#F87171',
  },
  corn: {
    glow: 'radial-gradient(circle, rgba(250,204,21,0.72) 0%, rgba(202,138,4,0.24) 55%, transparent 75%)',
    label: 'Golden Kernel Crunch!',
    ringColor: '#FACC15',
  },
  'hot-honey': {
    glow: 'radial-gradient(circle, rgba(245,158,11,0.75) 0%, rgba(180,83,9,0.26) 55%, transparent 75%)',
    label: 'Warm Wildflower Drizzle!',
    ringColor: '#F59E0B',
  },
};

export const PieBuilderSection: React.FC<PieBuilderSectionProps> = ({
  darkMode,
  onAddCustomPie,
}) => {
  const [selectedToppings, setSelectedToppings] = useState<string[]>([
    'mozzarella',
    'basil',
    'pepperoni',
  ]);
  const [sizeIdx, setSizeIdx] = useState(1);
  const [crustIdx, setCrustIdx] = useState(0);
  const [addedFlash, setAddedFlash] = useState(false);
  const [rotZ, setRotZ] = useState(0);

  // Per-ingredient animated burst particle effect
  const [burstFx, setBurstFx] = useState<{
    id: string;
    key: number;
    color: string;
    glow: string;
    label: string;
  } | null>(null);

  const stageRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<{ active: boolean; lastAngle: number }>({
    active: false,
    lastAngle: 0,
  });

  const getPointerAngle = (clientX: number, clientY: number) => {
    const el = stageRef.current;
    if (!el) return 0;
    const rect = el.getBoundingClientRect();
    return (
      (Math.atan2(
        clientY - (rect.top + rect.height / 2),
        clientX - (rect.left + rect.width / 2)
      ) *
        180) /
      Math.PI
    );
  };

  const toggleTopping = (id: string) => {
    const exists = selectedToppings.includes(id);
    setSelectedToppings((prev) =>
      exists ? prev.filter((t) => t !== id) : [...prev, id]
    );
    if (!exists) {
      const fx = TOPPING_FX[id] ?? TOPPING_FX.mozzarella;
      setBurstFx({
        id,
        key: Date.now(),
        color: fx.ringColor,
        glow: fx.glow,
        label: fx.label,
      });
      window.setTimeout(() => {
        setBurstFx((cur) => (cur && cur.id === id ? null : cur));
      }, 950);
    }
  };

  const basePrice = 279;
  const toppingsList = BUILDER_TOPPINGS.filter((t) => selectedToppings.includes(t.id));
  const toppingsTotal = toppingsList.reduce((sum, t) => sum + t.price, 0);
  const totalPrice =
    basePrice + PIE_SIZES[sizeIdx].add + CRUST_STYLES[crustIdx].add + toppingsTotal;

  const handleAddPie = () => {
    const customItem: MenuItem = {
      id: `custom-pie-${sizeIdx}-${crustIdx}-${selectedToppings.slice().sort().join('-') || 'plain'}`,
      name: `Custom ${CRUST_STYLES[crustIdx].label.split(' ')[0]} Pie (${toppingsList.length} Toppings)`,
      categoryKey: 'classic-pizzas',
      categoryLabel: 'Custom Built Pie',
      price: totalPrice,
      veg: toppingsList.every((t) => t.veg),
      spiceLevel:
        selectedToppings.includes('jalapeno') || selectedToppings.includes('hot-honey')
          ? 'Hot'
          : 'Mild',
      prepMinutes: 16,
      calories: `${680 + toppingsList.length * 65} kcal`,
      description:
        toppingsList.length > 0
          ? `Hand-built with ${toppingsList.map((t) => t.name).join(', ')}.`
          : 'Classic cheese & San Marzano sourdough pie.',
      ingredients: toppingsList.map((t) => t.name),
      sizes: [PIE_SIZES[sizeIdx].label],
      image: '/food/builder-pizza-base.webp',
      accentColor: '#B91C1C',
      isPizza: true,
    };

    const rect = stageRef.current?.getBoundingClientRect() ?? null;
    onAddCustomPie(customItem, PIE_SIZES[sizeIdx].label, rect, '/food/builder-pizza-base.webp');
    setAddedFlash(true);
    window.setTimeout(() => setAddedFlash(false), 1100);
  };

  return (
    <section
      id="build-your-pie"
      className={`py-14 sm:py-20 border-b transition-colors duration-500 ${
        darkMode ? 'border-white/10 bg-[#121216]' : 'border-black/8 bg-[#ECEAE4]'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-red-500">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Real Studio Toppings & Ingredient Effects</span>
            </span>
            <h2 className="font-display text-4xl sm:text-6xl uppercase tracking-tight mt-1">
              BUILD YOUR PIE<span className="text-[#DC2626]">.</span>
            </h2>
          </div>
          <p className={`text-sm max-w-md ${darkMode ? 'text-zinc-400' : 'text-neutral-600'}`}>
            Add real ingredients with custom cheese-stretch, sizzle & honey-drizzle animations. Drag the pie to spin 360°.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          {/* Left: Live Rotatable Real Pizza Canvas + Unique Ingredient FX */}
          <div className="lg:col-span-6 flex flex-col items-center">
            <motion.div
              ref={stageRef}
              onPointerDown={(e) => {
                dragRef.current = {
                  active: true,
                  lastAngle: getPointerAngle(e.clientX, e.clientY),
                };
                (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
              }}
              onPointerMove={(e) => {
                if (!dragRef.current.active) return;
                const next = getPointerAngle(e.clientX, e.clientY);
                let d = next - dragRef.current.lastAngle;
                if (d > 180) d -= 360;
                if (d < -180) d += 360;
                dragRef.current.lastAngle = next;
                setRotZ((prev) => prev + d);
              }}
              onPointerUp={() => {
                dragRef.current.active = false;
              }}
              onPointerCancel={() => {
                dragRef.current.active = false;
              }}
              onDragStart={(e) => e.preventDefault()}
              animate={{ scale: PIE_SIZES[sizeIdx].scale, rotateZ: rotZ }}
              transition={{ type: 'spring', stiffness: 210, damping: 20 }}
              className="relative w-[300px] h-[300px] sm:w-[400px] sm:h-[400px] flex items-center justify-center select-none cursor-grab active:cursor-grabbing touch-none"
            >
              {/* Per-Ingredient Signature Burst / Melt / Sizzle Effect */}
              <AnimatePresence>
                {burstFx && (
                  <motion.div
                    key={burstFx.key}
                    initial={{ opacity: 0.9, scale: 0.65 }}
                    animate={{ opacity: 0, scale: 1.35 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.78, ease: [0.22, 1, 0.36, 1] }}
                    className="pointer-events-none absolute inset-2 rounded-full z-30"
                    style={{
                      background: burstFx.glow,
                      boxShadow: `0 0 36px ${burstFx.color}`,
                    }}
                  />
                )}
              </AnimatePresence>

              {/* Floating Burst Label Badge */}
              <AnimatePresence>
                {burstFx && (
                  <motion.div
                    key={`lbl-${burstFx.key}`}
                    initial={{ opacity: 0, y: 12, scale: 0.85 }}
                    animate={{ opacity: 1, y: -18, scale: 1 }}
                    exit={{ opacity: 0, y: -32 }}
                    transition={{ duration: 0.55 }}
                    className="pointer-events-none absolute -top-2 z-40 px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider text-white shadow-lg"
                    style={{ backgroundColor: '#18181B', border: `1px solid ${burstFx.color}` }}
                  >
                    {burstFx.label}
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Real Sourdough Pizza Base */}
              <img
                src="/food/builder-pizza-base.webp"
                alt="Custom pizza sourdough base"
                draggable={false}
                onDragStart={(e) => e.preventDefault()}
                className={`w-full h-full object-contain pointer-events-none ${
                  darkMode ? 'cutout-shadow' : 'cutout-shadow-light'
                }`}
              />

              {/* Real Photographic Dropping Topping Overlay Layers */}
              <AnimatePresence>
                {toppingsList.map((topping, idx) => (
                  <motion.img
                    key={topping.id}
                    src={topping.overlayImage}
                    alt={topping.name}
                    draggable={false}
                    onDragStart={(e) => e.preventDefault()}
                    initial={{
                      opacity: 0,
                      y: -140,
                      scale: 1.28,
                      rotate: idx % 2 === 0 ? -16 : 16,
                    }}
                    animate={{
                      opacity: 1,
                      y: 0,
                      scale: 1,
                      rotate: 0,
                    }}
                    exit={{
                      opacity: 0,
                      y: -70,
                      scale: 0.82,
                      transition: { duration: 0.2 },
                    }}
                    transition={{
                      type: 'spring',
                      stiffness: 240,
                      damping: 18,
                      mass: 0.85,
                    }}
                    className="pointer-events-none absolute inset-0 w-full h-full object-contain"
                    style={{ zIndex: 10 + idx }}
                  />
                ))}
              </AnimatePresence>
            </motion.div>

            {/* Size & Crust Quick Selectors */}
            <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
              {PIE_SIZES.map((sz, i) => (
                <BubbleButton
                  key={sz.label}
                  onClick={() => setSizeIdx(i)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-medium border transition ${
                    sizeIdx === i
                      ? 'bg-[#B91C1C] text-white border-[#B91C1C]'
                      : darkMode
                      ? 'bg-zinc-900 border-white/15 text-zinc-300 hover:border-white/30'
                      : 'bg-white border-black/12 text-neutral-700 hover:border-black/30'
                  }`}
                >
                  {sz.label}
                </BubbleButton>
              ))}
            </div>

            <div className="mt-2.5 flex flex-wrap items-center justify-center gap-2">
              {CRUST_STYLES.map((c, i) => (
                <BubbleButton
                  key={c.label}
                  onClick={() => setCrustIdx(i)}
                  className={`px-3 py-1 rounded-full text-[11px] font-medium border transition ${
                    crustIdx === i
                      ? darkMode
                        ? 'bg-white text-[#111111] border-white'
                        : 'bg-[#111111] text-white border-[#111111]'
                      : darkMode
                      ? 'bg-zinc-900/60 border-white/10 text-zinc-400 hover:text-zinc-200'
                      : 'bg-white/70 border-black/10 text-neutral-600'
                  }`}
                >
                  {c.label} {c.add > 0 ? `(+${formatINR(c.add)})` : ''}
                </BubbleButton>
              ))}
            </div>
          </div>

          {/* Right: Topping Selector & Live Ticket */}
          <div className="lg:col-span-6 grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
            <div className="md:col-span-7 space-y-2.5">
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs uppercase tracking-[0.18em] text-neutral-400 font-semibold">
                  Select Toppings ({selectedToppings.length})
                </span>
                <button
                  type="button"
                  onClick={() => setSelectedToppings([])}
                  className="inline-flex items-center gap-1 text-[11px] text-neutral-400 hover:text-red-500 cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>Reset</span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-1 gap-2">
                {BUILDER_TOPPINGS.map((top) => {
                  const active = selectedToppings.includes(top.id);
                  return (
                    <BubbleButton
                      key={top.id}
                      onClick={() => toggleTopping(top.id)}
                      className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl border text-left transition ${
                        active
                          ? darkMode
                            ? 'bg-red-950/50 border-red-500/60 text-white'
                            : 'bg-red-50 border-red-500 text-[#111111]'
                          : darkMode
                          ? 'bg-zinc-900/75 border-white/10 text-zinc-300 hover:border-white/25'
                          : 'bg-white/85 border-black/10 text-neutral-700 hover:border-black/25'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <img
                          src={top.thumbImage}
                          alt={top.name}
                          draggable={false}
                          onDragStart={(e) => e.preventDefault()}
                          className="w-9 h-9 object-contain shrink-0 drop-shadow-sm"
                        />
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <p className="text-xs font-semibold truncate">{top.name}</p>
                            <DietaryTag veg={top.veg} size="xs" />
                          </div>
                          <p className="text-[10px] text-neutral-400">{top.tag}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="text-xs font-medium">+{formatINR(top.price)}</span>
                        <span
                          className={`w-5 h-5 rounded-full flex items-center justify-center ${
                            active
                              ? 'bg-[#DC2626] text-white'
                              : darkMode
                              ? 'bg-white/10 text-zinc-400'
                              : 'bg-black/8 text-neutral-600'
                          }`}
                        >
                          {active ? <Check className="w-3 h-3" /> : <Plus className="w-3 h-3" />}
                        </span>
                      </div>
                    </BubbleButton>
                  );
                })}
              </div>
            </div>

            <div
              className={`md:col-span-5 rounded-2xl border p-5 shadow-xl ${
                darkMode
                  ? 'bg-[#191A20] border-white/12 text-zinc-100'
                  : 'bg-white border-black/10 text-[#111111]'
              }`}
            >
              <div className="flex items-center justify-between pb-3 border-b border-dashed border-neutral-500/30">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] uppercase tracking-[0.2em] text-red-500 font-bold">
                      YOUR PIE
                    </span>
                    <DietaryTag veg={toppingsList.every((t) => t.veg)} size="xs" />
                  </div>
                  <h3 className="text-sm font-semibold mt-1">{PIE_SIZES[sizeIdx].label}</h3>
                </div>
                <span className="px-2 py-0.5 rounded bg-red-600 text-white text-[10px] font-bold">
                  900°F
                </span>
              </div>

              <div className="py-3 space-y-1.5 text-xs max-h-52 overflow-y-auto no-scrollbar">
                <div className="flex justify-between">
                  <span className="text-neutral-400">San Marzano + Base</span>
                  <span>{formatINR(basePrice + PIE_SIZES[sizeIdx].add)}</span>
                </div>
                {CRUST_STYLES[crustIdx].add > 0 && (
                  <div className="flex justify-between">
                    <span className="text-neutral-400">{CRUST_STYLES[crustIdx].label}</span>
                    <span>+{formatINR(CRUST_STYLES[crustIdx].add)}</span>
                  </div>
                )}
                {toppingsList.map((t) => (
                  <div key={t.id} className="flex justify-between">
                    <span>{t.name}</span>
                    <span>+{formatINR(t.price)}</span>
                  </div>
                ))}
              </div>

              <div className="pt-3 border-t border-dashed border-neutral-500/30">
                <div className="flex items-baseline justify-between mb-4">
                  <span className="text-xs uppercase tracking-wider text-neutral-400">Total</span>
                  <span className="font-display text-3xl">{formatINR(totalPrice)}</span>
                </div>

                <BubbleButton
                  onClick={handleAddPie}
                  className="w-full py-3 rounded-full bg-[#B91C1C] hover:bg-[#991B1B] text-white text-xs font-semibold flex items-center justify-center gap-2 shadow-lg shadow-red-900/30"
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span>{addedFlash ? 'Flew to Bag!' : 'Add Custom Pie to Bag'}</span>
                </BubbleButton>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
