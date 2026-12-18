import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ShoppingBag,
  Trash2,
  X,
  Plus,
  Minus,
  Utensils,
  PackageCheck,
  Truck,
  Lock,
} from 'lucide-react';
import type { MenuItem } from '../data/menu';
import type { AuthUser } from './AuthModal';
import { formatINR } from '../utils/currency';
import { BubbleButton } from './BubbleButton';
import { DietaryTag } from './DietaryTag';

export type OrderMode = 'dine-in' | 'dine-out' | 'delivery';

export interface BagLine {
  item: MenuItem;
  size: string;
  qty: number;
}

interface BagDrawerProps {
  open: boolean;
  lines: BagLine[];
  orderMode: OrderMode;
  darkMode: boolean;
  user: AuthUser | null;
  onOrderModeChange: (mode: OrderMode) => void;
  onClose: () => void;
  onUpdateQty: (id: string, size: string, delta: number) => void;
  onRemove: (id: string, size: string) => void;
  onClear: () => void;
  onProceedToCheckout: () => void;
}

export const BagDrawer: React.FC<BagDrawerProps> = ({
  open,
  lines,
  orderMode,
  darkMode,
  user,
  onOrderModeChange,
  onClose,
  onUpdateQty,
  onRemove,
  onClear,
  onProceedToCheckout,
}) => {
  const subtotal = lines.reduce((sum, l) => sum + l.item.price * l.qty, 0);
  const totalCount = lines.reduce((s, l) => s + l.qty, 0);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[75] bg-black/50 backdrop-blur-xs flex justify-end"
          onClick={onClose}
        >
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 300, damping: 32 }}
            onClick={(e) => e.stopPropagation()}
            className={`w-full max-w-md h-full border-l shadow-2xl flex flex-col ${
              darkMode
                ? 'bg-[#17181D] border-white/12 text-zinc-100'
                : 'bg-[#F5F5F3] border-black/10 text-[#111111]'
            }`}
          >
            {/* Header */}
            <div
              className={`px-6 py-4 border-b flex items-center justify-between ${
                darkMode ? 'border-white/10' : 'border-black/8'
              }`}
            >
              <div className="flex items-center gap-2">
                <ShoppingBag className="w-4 h-4 text-red-500" />
                <h3 className="text-base font-semibold">
                  Your Order Bag ({totalCount})
                </h3>
              </div>
              <BubbleButton
                onClick={onClose}
                className={`w-8 h-8 rounded-full flex items-center justify-center ${
                  darkMode ? 'hover:bg-white/10' : 'hover:bg-black/5'
                }`}
                aria-label="Close bag"
              >
                <X className="w-4 h-4" />
              </BubbleButton>
            </div>

            {/* Dine-In / Dine-Out / Delivery Quick Selector */}
            <div
              className={`px-6 py-3 border-b ${
                darkMode ? 'border-white/10 bg-zinc-900/50' : 'border-black/8 bg-white/60'
              }`}
            >
              <span className="block text-[10px] uppercase tracking-[0.18em] text-neutral-400 mb-2">
                Dining Preference
              </span>
              <div className="grid grid-cols-3 gap-1.5">
                {[
                  { key: 'dine-in' as OrderMode, label: 'Dine In', icon: Utensils },
                  { key: 'dine-out' as OrderMode, label: 'Dine Out', icon: PackageCheck },
                  { key: 'delivery' as OrderMode, label: 'Delivery', icon: Truck },
                ].map(({ key, label, icon: Icon }) => {
                  const active = orderMode === key;
                  return (
                    <BubbleButton
                      key={key}
                      onClick={() => onOrderModeChange(key)}
                      className={`py-2 px-2 rounded-xl border text-[11px] font-semibold flex items-center justify-center gap-1.5 transition ${
                        active
                          ? 'bg-[#B91C1C] text-white border-[#B91C1C]'
                          : darkMode
                          ? 'bg-zinc-800 border-white/10 text-zinc-300'
                          : 'bg-white border-black/10 text-neutral-700'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      <span>{label}</span>
                    </BubbleButton>
                  );
                })}
              </div>
            </div>

            {/* Bag Items */}
            <div className="flex-1 overflow-y-auto no-scrollbar p-6 space-y-3.5">
              {lines.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center text-neutral-400 py-16">
                  <ShoppingBag className="w-9 h-9 mb-3 opacity-35" />
                  <p className="text-sm font-medium">Your PizzaView bag is empty</p>
                  <p className="text-xs mt-1 max-w-xs">
                    Add wood-fired pizzas, crispy French fries, calzones, or custom built pies to start your order.
                  </p>
                </div>
              ) : (
                <AnimatePresence initial={false}>
                  {lines.map((line) => (
                    <motion.div
                      key={`${line.item.id}-${line.size}`}
                      layout
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 40 }}
                      className={`flex items-center gap-3.5 rounded-2xl p-3 border ${
                        darkMode
                          ? 'bg-zinc-900/75 border-white/10'
                          : 'bg-white border-black/8'
                      }`}
                    >
                      <img
                        src={line.item.image}
                        alt={line.item.name}
                        className="w-16 h-16 object-contain shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold truncate">{line.item.name}</p>
                        <div className="flex items-center gap-2 mt-0.5">
                          <DietaryTag veg={line.item.veg} size="xs" />
                          <span className="text-[11px] text-neutral-400 truncate">{line.size}</span>
                        </div>
                        <p className="text-xs font-bold text-red-500 mt-1">
                          {formatINR(line.item.price * line.qty)}
                        </p>
                      </div>

                      <div className="flex flex-col items-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => onRemove(line.item.id, line.size)}
                          className="text-neutral-400 hover:text-red-500 transition cursor-pointer"
                          aria-label="Remove item"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                        <div
                          className={`inline-flex items-center rounded-full border ${
                            darkMode
                              ? 'border-white/15 bg-zinc-800'
                              : 'border-black/12 bg-neutral-100'
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => onUpdateQty(line.item.id, line.size, -1)}
                            className="w-6 h-6 flex items-center justify-center cursor-pointer hover:text-red-500"
                            aria-label="Decrease quantity"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="px-2 text-xs font-semibold">{line.qty}</span>
                          <button
                            type="button"
                            onClick={() => onUpdateQty(line.item.id, line.size, 1)}
                            className="w-6 h-6 flex items-center justify-center cursor-pointer hover:text-red-500"
                            aria-label="Increase quantity"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              )}
            </div>

            {/* Footer Checkout CTA */}
            {lines.length > 0 && (
              <div
                className={`p-6 border-t space-y-3 ${
                  darkMode ? 'border-white/10 bg-zinc-900/70' : 'border-black/8 bg-white/80'
                }`}
              >
                <div className="flex items-center justify-between text-sm">
                  <span className="text-neutral-400">Subtotal (excl. 5% GST)</span>
                  <span className="font-display text-2xl">{formatINR(subtotal)}</span>
                </div>

                {!user && (
                  <p className="text-[11px] text-amber-500 flex items-center gap-1.5">
                    <Lock className="w-3.5 h-3.5 shrink-0" />
                    <span>Sign In / Sign Up required at next step to confirm order</span>
                  </p>
                )}

                <div className="flex items-center gap-2">
                  <BubbleButton
                    onClick={onClear}
                    className={`px-4 py-3 rounded-full border text-xs font-medium ${
                      darkMode
                        ? 'border-white/15 hover:bg-zinc-800 text-zinc-300'
                        : 'border-black/12 hover:bg-neutral-100 text-neutral-600'
                    }`}
                  >
                    Clear
                  </BubbleButton>
                  <BubbleButton
                    onClick={() => {
                      onClose();
                      onProceedToCheckout();
                    }}
                    className="flex-1 py-3 rounded-full bg-[#B91C1C] hover:bg-[#991B1B] text-white text-sm font-semibold shadow-lg shadow-red-900/30"
                  >
                    {user
                      ? `Checkout (${orderMode === 'dine-in' ? 'Dine In' : orderMode === 'dine-out' ? 'Dine Out' : 'Delivery'})`
                      : 'Sign In & Checkout'}
                  </BubbleButton>
                </div>
              </div>
            )}
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
