import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ShoppingBag, Flame, Clock, Plus, Minus } from 'lucide-react';
import type { MenuItem } from '../data/menu';
import type { BagLine } from './BagDrawer';
import { formatINR } from '../utils/currency';
import { getIngredientThumb } from '../utils/ingredientThumb';
import { BubbleButton } from './BubbleButton';

interface ItemPreviewModalProps {
  item: MenuItem | null;
  bagLines: BagLine[];
  darkMode: boolean;
  onClose: () => void;
  onAddToBag: (
    item: MenuItem,
    size: string,
    sourceRect: DOMRect | null,
    imgSrc: string
  ) => void;
  onUpdateQty: (id: string, size: string, delta: number) => void;
}

export const ItemPreviewModal: React.FC<ItemPreviewModalProps> = ({
  item,
  bagLines,
  darkMode,
  onClose,
  onAddToBag,
  onUpdateQty,
}) => {
  const [sizeIdx, setSizeIdx] = useState(0);
  const [rotZ, setRotZ] = useState(0);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const stageRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);

  const dragRef = useRef<{ active: boolean; lastAngle: number }>({
    active: false,
    lastAngle: 0,
  });

  useEffect(() => {
    if (item) {
      setSizeIdx(0);
      setRotZ(0);
      setTilt({ rx: 0, ry: 0 });
    }
  }, [item?.id]);

  if (!item) return null;

  const sizeMultiplier = 1 + sizeIdx * 0.28;
  const computedPrice = Math.round(item.price * sizeMultiplier);
  const activeSize = item.sizes[sizeIdx] ?? 'Regular';
  const currentQty =
    bagLines.find((l) => l.item.id === item.id && l.size === activeSize)?.qty ?? 0;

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

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    dragRef.current = {
      active: true,
      lastAngle: getPointerAngle(e.clientX, e.clientY),
    };
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = stageRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;

    if (dragRef.current.active && item.isPizza) {
      // Circular pizzas rotate 360° smoothly in the exact drag direction
      const nextAngle = getPointerAngle(e.clientX, e.clientY);
      let delta = nextAngle - dragRef.current.lastAngle;
      if (delta > 180) delta -= 360;
      if (delta < -180) delta += 360;
      dragRef.current.lastAngle = nextAngle;
      setRotZ((prev) => prev + delta);
      setTilt({ rx: -ny * 10, ry: nx * 10 });
    } else {
      // Non-circular dishes blend/bend smoothly up-down & left-right without spinning upside down
      setTilt({
        rx: Math.max(-18, Math.min(18, -ny * 16)),
        ry: Math.max(-18, Math.min(18, nx * 16)),
      });
    }
  };

  const handlePointerUp = () => {
    dragRef.current.active = false;
    setTilt({ rx: 0, ry: 0 });
  };

  const handleAdd = () => {
    const rect = imgRef.current?.getBoundingClientRect() ?? null;
    const sizedItem: MenuItem = { ...item, price: computedPrice };
    onAddToBag(sizedItem, activeSize, rect, item.image);
  };

  return (
    <AnimatePresence>
      {item && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[70] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.95 }}
            transition={{ type: 'spring', stiffness: 270, damping: 25 }}
            onClick={(e) => e.stopPropagation()}
            className={`w-full max-w-4xl rounded-3xl shadow-2xl overflow-hidden grid grid-cols-1 md:grid-cols-12 ${
              darkMode
                ? 'bg-[#141519]/95 text-zinc-100'
                : 'bg-[#F5F5F3]/98 text-[#111111]'
            }`}
          >
            {/* Left Interactive 3D Stage (Zero Browser Image Drag) */}
            <div
              ref={stageRef}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              onPointerLeave={() => {
                if (!dragRef.current.active) setTilt({ rx: 0, ry: 0 });
              }}
              onDragStart={(e) => e.preventDefault()}
              className="md:col-span-6 relative p-8 flex flex-col items-center justify-center min-h-[300px] sm:min-h-[380px] cursor-grab active:cursor-grabbing select-none touch-none"
              style={{
                perspective: 1000,
                background: `radial-gradient(circle at 50% 50%, ${item.accentColor}28 0%, transparent 72%)`,
              }}
            >
              <motion.img
                ref={imgRef}
                src={item.image}
                alt={item.name}
                draggable={false}
                onDragStart={(e) => e.preventDefault()}
                animate={{
                  rotateX: tilt.rx,
                  rotateY: tilt.ry,
                  rotateZ: item.isPizza ? rotZ : 0,
                  scale: 0.95 + sizeIdx * 0.06,
                }}
                transition={{ type: 'spring', stiffness: 220, damping: 18 }}
                className={`w-64 h-64 sm:w-80 sm:h-80 object-contain pointer-events-none select-none ${
                  darkMode ? 'cutout-shadow' : 'cutout-shadow-light'
                }`}
              />
            </div>

            {/* Right Specs & Add / Stepper */}
            <div className="md:col-span-6 p-6 sm:p-8 flex flex-col justify-between">
              <div>
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <span
                        className={`w-2.5 h-2.5 rounded-full ${
                          item.veg ? 'bg-emerald-500' : 'bg-red-500'
                        }`}
                      />
                      <span className="text-[10px] uppercase tracking-[0.2em] text-red-500 font-bold">
                        {item.categoryLabel}
                      </span>
                    </div>
                    <h3 className="font-display text-3xl sm:text-4xl uppercase tracking-tight mt-0.5">
                      {item.name}
                    </h3>
                  </div>
                  <BubbleButton
                    onClick={onClose}
                    className={`w-9 h-9 rounded-full border flex items-center justify-center shrink-0 ${
                      darkMode
                        ? 'bg-zinc-800 border-white/15 text-zinc-200 hover:bg-zinc-700'
                        : 'bg-white border-black/10 text-neutral-700 hover:bg-neutral-100'
                    }`}
                    aria-label="Close preview"
                  >
                    <X className="w-4 h-4" />
                  </BubbleButton>
                </div>

                <div className="flex flex-wrap items-center gap-3 mt-3 text-xs text-neutral-400">
                  <span className="inline-flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-red-500" />
                    {item.prepMinutes} mins
                  </span>
                  <span>·</span>
                  <span className="inline-flex items-center gap-1">
                    <Flame className="w-3.5 h-3.5 text-amber-500" />
                    {item.spiceLevel}
                  </span>
                  <span>·</span>
                  <span>{item.calories}</span>
                </div>

                <p
                  className={`mt-4 text-sm leading-relaxed ${
                    darkMode ? 'text-zinc-300' : 'text-neutral-600'
                  }`}
                >
                  {item.description}
                </p>

                <div className="mt-4 flex flex-wrap gap-1.5">
                  {item.ingredients.map((ing) => (
                    <span
                      key={ing}
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] border ${
                        darkMode
                          ? 'bg-zinc-900 border-white/10 text-zinc-300'
                          : 'bg-white border-black/10 text-neutral-700'
                      }`}
                    >
                      <img
                        src={getIngredientThumb(ing)}
                        alt=""
                        draggable={false}
                        className="w-3.5 h-3.5 object-contain"
                      />
                      {ing}
                    </span>
                  ))}
                </div>

                {/* Size Selector */}
                <div className="mt-6">
                  <span className="block text-[11px] uppercase tracking-[0.16em] text-neutral-400 mb-2">
                    Select Portion / Size
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {item.sizes.map((sz, i) => (
                      <BubbleButton
                        key={sz}
                        onClick={() => setSizeIdx(i)}
                        className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition ${
                          sizeIdx === i
                            ? 'bg-[#B91C1C] text-white border-[#B91C1C]'
                            : darkMode
                            ? 'bg-zinc-900 border-white/15 text-zinc-300'
                            : 'bg-white border-black/12 text-neutral-700'
                        }`}
                      >
                        {sz}
                      </BubbleButton>
                    ))}
                  </div>
                </div>
              </div>

              <div
                className={`mt-6 pt-5 border-t flex items-center justify-between gap-4 ${
                  darkMode ? 'border-white/10' : 'border-black/10'
                }`}
              >
                <div>
                  <span className="text-[10px] uppercase tracking-wider text-neutral-400 block">
                    Total Price
                  </span>
                  <span className="font-display text-3xl">{formatINR(computedPrice)}</span>
                </div>

                {currentQty > 0 ? (
                  <div className="flex-1 flex items-center justify-between rounded-full bg-[#B91C1C] text-white p-1.5 shadow-lg shadow-red-900/30 max-w-[220px]">
                    <BubbleButton
                      onClick={() => onUpdateQty(item.id, activeSize, -1)}
                      className="w-10 h-10 rounded-full hover:bg-black/20 flex items-center justify-center"
                      aria-label="Decrease quantity"
                    >
                      <Minus className="w-4 h-4" />
                    </BubbleButton>
                    <span className="text-base font-bold">{currentQty} in Bag</span>
                    <BubbleButton
                      onClick={handleAdd}
                      className="w-10 h-10 rounded-full hover:bg-black/20 flex items-center justify-center"
                      aria-label="Increase quantity"
                    >
                      <Plus className="w-4 h-4" />
                    </BubbleButton>
                  </div>
                ) : (
                  <BubbleButton
                    onClick={handleAdd}
                    className="flex-1 py-3.5 px-6 rounded-full bg-[#B91C1C] hover:bg-[#991B1B] text-white text-sm font-semibold flex items-center justify-center gap-2 shadow-lg shadow-red-900/30"
                  >
                    <ShoppingBag className="w-4 h-4" />
                    <span>Add to Bag</span>
                  </BubbleButton>
                )}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
