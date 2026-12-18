import React, { useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, ShoppingBag, Eye, Clock, Flame, X, Plus, Minus } from 'lucide-react';
import {
  CATEGORIES,
  MENU_ITEMS,
  type CategoryKey,
  type MenuItem,
} from '../data/menu';
import type { BagLine } from './BagDrawer';
import { formatINR } from '../utils/currency';
import { BubbleButton } from './BubbleButton';
import { DietaryTag } from './DietaryTag';

export type DietFilter = 'all' | 'veg' | 'nonveg';

interface MenuCatalogSectionProps {
  activeCategory: CategoryKey;
  searchQuery: string;
  dietFilter: DietFilter;
  bagLines: BagLine[];
  darkMode: boolean;
  onCategoryChange: (cat: CategoryKey) => void;
  onSearchChange: (q: string) => void;
  onDietFilterChange: (diet: DietFilter) => void;
  onInspectItem: (item: MenuItem) => void;
  onQuickAdd: (item: MenuItem, e: React.MouseEvent<HTMLElement>) => void;
  onUpdateQty: (id: string, size: string, delta: number) => void;
}

export const MenuCatalogSection: React.FC<MenuCatalogSectionProps> = ({
  activeCategory,
  searchQuery,
  dietFilter,
  bagLines,
  darkMode,
  onCategoryChange,
  onSearchChange,
  onDietFilterChange,
  onInspectItem,
  onQuickAdd,
  onUpdateQty,
}) => {
  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return MENU_ITEMS.filter((item) => {
      if (activeCategory !== 'all' && item.categoryKey !== activeCategory) {
        return false;
      }
      if (dietFilter === 'veg' && !item.veg) {
        return false;
      }
      if (dietFilter === 'nonveg' && item.veg) {
        return false;
      }
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.categoryLabel.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.ingredients.some((ing) => ing.toLowerCase().includes(q))
      );
    });
  }, [activeCategory, searchQuery, dietFilter]);

  const activeMeta =
    CATEGORIES.find((c) => c.key === activeCategory) ?? CATEGORIES[0];

  const quickSearchChips = ['Pizza', 'Fries', 'Cheese', 'Paneer', 'Calzone', 'Shake', 'Tiramisu'];

  return (
    <section
      id="full-menu"
      className={`py-14 sm:py-20 transition-colors duration-500 ${
        darkMode ? 'bg-[#0E0E10] text-zinc-100' : 'bg-[#F5F5F3] text-[#111111]'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-[0.24em] text-red-500">
              50 Curated Studio Items
            </span>
            <h2 className="font-display text-4xl sm:text-6xl uppercase tracking-tight mt-1">
              {activeMeta.shortLabel}
              <span className="text-[#DC2626]">.</span>
            </h2>
            <p className={`text-sm mt-1.5 max-w-xl ${darkMode ? 'text-zinc-400' : 'text-neutral-600'}`}>
              {activeMeta.description}
            </p>
          </div>

          <div className="w-full lg:w-auto flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
            <div className="relative flex-1 sm:w-80">
              <Search className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Search pizza, fries, shakes, pasta..."
                aria-label="Search menu items"
                className={`w-full pl-10 pr-9 py-2.5 rounded-full border text-sm outline-none transition ${
                  darkMode
                    ? 'bg-zinc-900 border-white/15 text-zinc-100 placeholder:text-zinc-500 focus:border-red-500'
                    : 'bg-white border-black/12 text-[#111111] placeholder:text-neutral-400 focus:border-[#B91C1C]'
                }`}
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => onSearchChange('')}
                  aria-label="Clear search"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-red-500 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <div
              className={`inline-flex items-center p-1 rounded-full border ${
                darkMode ? 'bg-zinc-900 border-white/15' : 'bg-white border-black/12'
              }`}
              role="group"
              aria-label="Dietary preference filter"
            >
              {(
                [
                  { key: 'all', label: 'All' },
                  { key: 'veg', label: 'Veg' },
                  { key: 'nonveg', label: 'Non-Veg' },
                ] as const
              ).map(({ key, label }) => {
                const active = dietFilter === key;
                const activeStyle =
                  key === 'veg'
                    ? 'bg-emerald-600 text-white'
                    : key === 'nonveg'
                    ? 'bg-[#B91C1C] text-white'
                    : darkMode
                    ? 'bg-white text-[#111111]'
                    : 'bg-[#111111] text-white';
                return (
                  <BubbleButton
                    key={key}
                    onClick={() => onDietFilterChange(key)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition ${
                      active
                        ? activeStyle
                        : darkMode
                        ? 'text-zinc-300 hover:text-white'
                        : 'text-neutral-700 hover:text-[#111111]'
                    }`}
                  >
                    {label}
                  </BubbleButton>
                );
              })}
            </div>
          </div>
        </div>

        {/* Quick Search Chips */}
        <div className="mb-4 flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] uppercase tracking-wider text-neutral-400 mr-1">
            Quick:
          </span>
          {quickSearchChips.map((chip) => (
            <BubbleButton
              key={chip}
              onClick={() => {
                onCategoryChange('all');
                onSearchChange(chip.toLowerCase() === searchQuery.toLowerCase() ? '' : chip);
              }}
              className={`px-2.5 py-1 rounded-full text-[11px] font-medium border transition ${
                searchQuery.toLowerCase() === chip.toLowerCase()
                  ? 'bg-[#B91C1C] text-white border-[#B91C1C]'
                  : darkMode
                  ? 'bg-zinc-900/60 border-white/10 text-zinc-400 hover:text-white'
                  : 'bg-white/70 border-black/10 text-neutral-600 hover:text-[#111111]'
              }`}
            >
              {chip}
            </BubbleButton>
          ))}
        </div>

        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-3 mb-7">
          {CATEGORIES.map((cat) => {
            const active = activeCategory === cat.key;
            const count =
              cat.key === 'all'
                ? MENU_ITEMS.length
                : MENU_ITEMS.filter((i) => i.categoryKey === cat.key).length;
            return (
              <BubbleButton
                key={cat.key}
                onClick={() => onCategoryChange(cat.key)}
                className={`shrink-0 px-4 py-2 rounded-full text-xs font-semibold border transition ${
                  active
                    ? darkMode
                      ? 'bg-white text-[#111111] border-white shadow-sm'
                      : 'bg-[#111111] text-white border-[#111111] shadow-sm'
                    : darkMode
                    ? 'bg-zinc-900/80 border-white/12 text-zinc-300 hover:border-white/30'
                    : 'bg-white/80 border-black/10 text-neutral-700 hover:border-black/25'
                }`}
              >
                {cat.shortLabel} ({count})
              </BubbleButton>
            );
          })}
        </div>

        <div className="mb-5 flex items-center justify-between text-xs text-neutral-400">
          <span>
            Showing <strong className={darkMode ? 'text-white' : 'text-[#111111]'}>{filtered.length}</strong>{' '}
            {filtered.length === 1 ? 'dish' : 'dishes'}
            {searchQuery ? ` matching "${searchQuery}"` : ''}
          </span>
          {(searchQuery || dietFilter !== 'all' || activeCategory !== 'all') && (
            <button
              type="button"
              onClick={() => {
                onCategoryChange('all');
                onSearchChange('');
                onDietFilterChange('all');
              }}
              className="text-red-500 hover:underline cursor-pointer"
            >
              Reset all filters
            </button>
          )}
        </div>

        {filtered.length === 0 ? (
          <div
            className={`rounded-2xl border p-12 text-center ${
              darkMode ? 'bg-zinc-900/50 border-white/10' : 'bg-white/70 border-black/10'
            }`}
          >
            <p className="font-display text-2xl uppercase">No matching dishes found</p>
            <p className="text-xs text-neutral-400 mt-1">
              Try searching &ldquo;fries&rdquo;, &ldquo;margherita&rdquo;, &ldquo;shake&rdquo;, or clear filters.
            </p>
          </div>
        ) : (
          <motion.div
            layout
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5"
          >
            <AnimatePresence mode="popLayout">
              {filtered.map((item, idx) => {
                const defaultSize = item.sizes[0] ?? 'Regular';
                const qtyInBag = bagLines
                  .filter((l) => l.item.id === item.id)
                  .reduce((s, l) => s + l.qty, 0);
                const firstMatchedSize =
                  bagLines.find((l) => l.item.id === item.id)?.size ?? defaultSize;

                return (
                  <motion.article
                    key={item.id}
                    layout
                    initial={{ opacity: 0, y: 18, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.94 }}
                    transition={{
                      duration: 0.28,
                      delay: Math.min(idx * 0.02, 0.22),
                    }}
                    whileHover={{ y: -6 }}
                    className="group relative flex flex-col justify-between p-3 sm:p-4 bg-transparent"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <DietaryTag veg={item.veg} size="xs" />
                          {item.badge && (
                            <span className="text-[10px] font-bold uppercase tracking-wider text-red-500 truncate">
                              {item.badge}
                            </span>
                          )}
                        </div>
                        <span className="inline-flex items-center gap-1 text-[10px] text-neutral-400 shrink-0">
                          <Clock className="w-3 h-3" />
                          {item.prepMinutes}m
                        </span>
                      </div>

                      {/* Pure Borderless 3D Floating Food Stage */}
                      <div
                        onClick={() => onInspectItem(item)}
                        className="relative w-full h-52 flex items-center justify-center cursor-pointer overflow-visible my-1"
                        style={{ perspective: 900 }}
                      >
                        <div
                          className="pointer-events-none absolute bottom-3 w-32 h-5 rounded-full blur-md opacity-45 group-hover:scale-110 transition-transform duration-300"
                          style={{
                            background: darkMode
                              ? 'radial-gradient(ellipse, rgba(0,0,0,0.85) 0%, transparent 75%)'
                              : 'radial-gradient(ellipse, rgba(0,0,0,0.22) 0%, transparent 75%)',
                          }}
                        />
                        <motion.img
                          src={item.image}
                          alt={item.name}
                          loading="lazy"
                          draggable={false}
                          onDragStart={(e) => e.preventDefault()}
                          whileHover={{
                            scale: 1.09,
                            y: -6,
                            rotateZ: item.isPizza ? 10 : 0,
                            rotateX: item.isPizza ? 4 : -4,
                          }}
                          transition={{ type: 'spring', stiffness: 250, damping: 18 }}
                          className={`relative z-10 max-w-[92%] max-h-[92%] object-contain select-none ${
                            darkMode ? 'cutout-shadow' : 'cutout-shadow-light'
                          }`}
                        />
                      </div>

                      <div className="mt-2">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[10px] uppercase tracking-[0.15em] text-neutral-400">
                            {item.categoryLabel}
                          </span>
                          {item.spiceLevel === 'Hot' && (
                            <span className="inline-flex items-center gap-0.5 text-[10px] font-semibold text-orange-500">
                              <Flame className="w-3 h-3" /> Hot
                            </span>
                          )}
                        </div>
                        <h3
                          onClick={() => onInspectItem(item)}
                          className="text-base font-semibold leading-snug mt-0.5 cursor-pointer hover:text-red-500 transition truncate"
                        >
                          {item.name}
                        </h3>
                        <p
                          className={`text-xs mt-1 line-clamp-2 leading-relaxed ${
                            darkMode ? 'text-zinc-400' : 'text-neutral-600'
                          }`}
                        >
                          {item.description}
                        </p>
                      </div>
                    </div>

                    <div
                      className={`mt-3 pt-3 border-t flex items-center justify-between gap-2 ${
                        darkMode ? 'border-white/10' : 'border-black/10'
                      }`}
                    >
                      <div className="flex items-baseline gap-1.5">
                        <span className="font-display text-2xl">{formatINR(item.price)}</span>
                        {item.originalPrice && (
                          <span className="text-xs text-neutral-400 line-through">
                            {formatINR(item.originalPrice)}
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-1.5">
                        <BubbleButton
                          onClick={() => onInspectItem(item)}
                          title="3D Inspect"
                          className={`w-8 h-8 rounded-full flex items-center justify-center transition ${
                            darkMode
                              ? 'bg-white/8 hover:bg-white/15 text-zinc-200'
                              : 'bg-black/6 hover:bg-black/12 text-neutral-800'
                          }`}
                          aria-label={`Inspect ${item.name}`}
                        >
                          <Eye className="w-4 h-4" />
                        </BubbleButton>

                        {qtyInBag > 0 ? (
                          <div className="inline-flex items-center rounded-full bg-[#B91C1C] text-white p-0.5 shadow-sm">
                            <BubbleButton
                              onClick={() => onUpdateQty(item.id, firstMatchedSize, -1)}
                              className="w-7 h-7 rounded-full hover:bg-black/20 flex items-center justify-center"
                              aria-label={`Decrease ${item.name}`}
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </BubbleButton>
                            <span className="px-2 text-xs font-bold min-w-[20px] text-center">
                              {qtyInBag}
                            </span>
                            <BubbleButton
                              onClick={(e) => onQuickAdd(item, e)}
                              className="w-7 h-7 rounded-full hover:bg-black/20 flex items-center justify-center"
                              aria-label={`Increase ${item.name}`}
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </BubbleButton>
                          </div>
                        ) : (
                          <BubbleButton
                            onClick={(e) => onQuickAdd(item, e)}
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#B91C1C] hover:bg-[#991B1B] text-white text-xs font-semibold shadow-sm"
                          >
                            <ShoppingBag className="w-3.5 h-3.5" />
                            <span>Add</span>
                          </BubbleButton>
                        )}
                      </div>
                    </div>
                  </motion.article>
                );
              })}
            </AnimatePresence>
          </motion.div>
        )}
      </div>
    </section>
  );
};
