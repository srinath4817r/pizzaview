import { useState, useMemo, useRef, useCallback, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ShoppingBag,
  Sun,
  Moon,
  User as UserIcon,
  LogOut,
  Flame,
  Search,
  Pizza,
  Sparkles,
  Home,
  UtensilsCrossed,
} from 'lucide-react';
import { MENU_ITEMS, type CategoryKey, type MenuItem } from './data/menu';
import { HeroStudio } from './components/HeroStudio';
import { PieBuilderSection } from './components/PieBuilderSection';
import { StoryAccordion } from './components/StoryAccordion';
import { ShowcaseStrips } from './components/ShowcaseStrips';
import { RawVsBakedSlider } from './components/RawVsBakedSlider';
import { MenuCatalogSection } from './components/MenuCatalogSection';
import { ItemPreviewModal } from './components/ItemPreviewModal';
import { BagDrawer, type BagLine, type OrderMode } from './components/BagDrawer';
import { AuthModal, type AuthUser } from './components/AuthModal';
import { CheckoutModal } from './components/CheckoutModal';
import { BubbleButton } from './components/BubbleButton';

interface FlyingFood {
  id: string;
  src: string;
  fromX: number;
  fromY: number;
  fromW: number;
  fromH: number;
  toX: number;
  toY: number;
}

const AUTH_STORAGE_KEY = 'pv_auth_user_v1';

export function App() {
  const [darkMode, setDarkMode] = useState(true);

  const [activeCategory, setActiveCategory] = useState<CategoryKey>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [dietFilter, setDietFilter] = useState<'all' | 'veg' | 'nonveg'>('all');

  const [previewItem, setPreviewItem] = useState<MenuItem | null>(null);
  const [bagOpen, setBagOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [orderMode, setOrderMode] = useState<OrderMode>('dine-in');
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Auth + Post-Auth Auto-Checkout Gate
  const [authUser, setAuthUser] = useState<AuthUser | null>(() => {
    try {
      const saved = window.localStorage.getItem(AUTH_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as AuthUser) : null;
    } catch {
      return null;
    }
  });
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authInitialMode, setAuthInitialMode] = useState<'login' | 'signup'>('login');
  const [authReasonBanner, setAuthReasonBanner] = useState<string | undefined>(undefined);
  const [pendingCheckoutAfterAuth, setPendingCheckoutAfterAuth] = useState(false);

  // Bag + Fly-to-Bag
  const [bagLines, setBagLines] = useState<BagLine[]>([]);
  const [flyingFoods, setFlyingFoods] = useState<FlyingFood[]>([]);
  const [bagBounceKey, setBagBounceKey] = useState(0);
  const headerBagRef = useRef<HTMLButtonElement>(null);

  // Curated scrollable spotlight rail items across pizzas, fries, calzones, pastas & shakes
  const railItems = useMemo(() => {
    const featuredIds = [
      'pizza-funghi-truffle',
      'pizza-margherita',
      'pizza-pepperoni-diavola',
      'pizza-hot-honey',
      'pizza-pesto-burrata',
      'pizza-detroit-pepperoni',
      'pizza-cheese-burst',
      'pizza-peri-paneer',
      'side-classic-fries',
      'side-loaded-fries',
      'side-bbq-wings',
      'calzone-pepperoni',
      'pasta-truffle-mac',
      'bread-pullapart-garlic',
      'drink-choco-shake',
      'dessert-tiramisu',
    ];
    return featuredIds
      .map((id) => MENU_ITEMS.find((m) => m.id === id))
      .filter((m): m is MenuItem => Boolean(m));
  }, []);

  const addLineToBag = useCallback((item: MenuItem, size: string) => {
    setBagLines((prev) => {
      const idx = prev.findIndex((l) => l.item.id === item.id && l.size === size);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = { ...next[idx], qty: next[idx].qty + 1 };
        return next;
      }
      return [...prev, { item, size, qty: 1 }];
    });
  }, []);

  const triggerFlyToBag = useCallback(
    (item: MenuItem, size: string, sourceRect: DOMRect | null, imgSrc: string) => {
      const dst = headerBagRef.current?.getBoundingClientRect() ?? null;
      if (sourceRect && dst) {
        const flyId = `${item.id}-${Date.now()}-${Math.random()}`;
        setFlyingFoods((prev) => [
          ...prev,
          {
            id: flyId,
            src: imgSrc,
            fromX: sourceRect.left,
            fromY: sourceRect.top,
            fromW: Math.min(sourceRect.width, 160),
            fromH: Math.min(sourceRect.height, 160),
            toX: dst.left + dst.width / 2,
            toY: dst.top + dst.height / 2,
          },
        ]);
        window.setTimeout(() => {
          addLineToBag(item, size);
          setBagBounceKey((k) => k + 1);
          setFlyingFoods((prev) => prev.filter((f) => f.id !== flyId));
        }, 520);
      } else {
        addLineToBag(item, size);
        setBagBounceKey((k) => k + 1);
      }
    },
    [addLineToBag]
  );

  const handleQuickAdd = useCallback(
    (item: MenuItem, e: React.MouseEvent<HTMLElement>) => {
      const card = e.currentTarget.closest('article, section') ?? e.currentTarget;
      const img = card.querySelector('img');
      const rect = img?.getBoundingClientRect() ?? e.currentTarget.getBoundingClientRect();
      triggerFlyToBag(item, item.sizes[0] ?? 'Regular', rect, item.image);
    },
    [triggerFlyToBag]
  );

  const handleUpdateQty = useCallback((id: string, size: string, delta: number) => {
    setBagLines((prev) =>
      prev
        .map((l) =>
          l.item.id === id && l.size === size ? { ...l, qty: l.qty + delta } : l
        )
        .filter((l) => l.qty > 0)
    );
  }, []);

  const handleRemoveFromBag = useCallback((id: string, size: string) => {
    setBagLines((prev) =>
      prev.filter((l) => !(l.item.id === id && l.size === size))
    );
  }, []);

  const handleProceedToCheckout = useCallback(() => {
    if (!authUser) {
      setPendingCheckoutAfterAuth(true);
      setAuthInitialMode('signup');
      setAuthReasonBanner(
        'Please Sign In or Sign Up to confirm your Dine-In / Takeaway order.'
      );
      setAuthModalOpen(true);
      return;
    }
    setCheckoutOpen(true);
  }, [authUser]);

  const handleAuthSuccess = useCallback(
    (u: AuthUser) => {
      setAuthUser(u);
      try {
        window.localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(u));
      } catch {
        // ignore storage errors
      }
      if (pendingCheckoutAfterAuth) {
        setPendingCheckoutAfterAuth(false);
        setAuthReasonBanner(undefined);
        setCheckoutOpen(true);
      }
    },
    [pendingCheckoutAfterAuth]
  );

  const handleLogout = useCallback(() => {
    setAuthUser(null);
    try {
      window.localStorage.removeItem(AUTH_STORAGE_KEY);
    } catch {
      // ignore
    }
  }, []);

  const scrollToSection = (id: string, cat?: CategoryKey) => {
    if (cat) setActiveCategory(cat);
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setPreviewItem(null);
        setBagOpen(false);
        setCheckoutOpen(false);
        setAuthModalOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const totalBagCount = bagLines.reduce((sum, l) => sum + l.qty, 0);

  return (
    <div
      className={`min-h-dvh flex flex-col relative transition-colors duration-500 ${
        darkMode ? 'bg-[#0E0E10] text-zinc-100' : 'bg-[#F5F5F3] text-[#111111]'
      }`}
    >
      {/* Desktop Floating Top Navbar & Clean Mobile Top Auth/Controls Bar */}
      <div className="fixed top-0 md:top-3 left-0 right-0 z-50 w-full px-0 md:px-6 pointer-events-none">
        <header
          className={`pointer-events-auto mx-auto transition-all duration-300 backdrop-blur-xl ${
            isScrolled
              ? 'md:max-w-6xl md:rounded-full md:shadow-2xl md:border'
              : 'md:max-w-7xl md:rounded-full md:border md:shadow-lg'
          } border-b md:border ${
            darkMode
              ? 'bg-[#0E0E10]/88 border-white/12'
              : 'bg-[#F5F5F3]/90 border-black/10'
          }`}
        >
          <div className="px-4 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-2">
            {/* Brand Logo + Wordmark */}
            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              className="flex items-center gap-2 text-left cursor-pointer shrink-0 group"
            >
              <img
                src="/logo-mark.png"
                alt="PizzaView 3D pizza logo"
                draggable={false}
                onDragStart={(e) => e.preventDefault()}
                className="w-8 h-8 sm:w-9 sm:h-9 object-contain drop-shadow-md group-hover:rotate-12 group-hover:scale-105 transition-transform"
              />
              <span className="font-serif italic text-xl sm:text-2xl tracking-[-0.02em]">
                PizzaView
              </span>
            </button>

            {/* Desktop Navigation Links (inside Top Floating Pill) */}
            <nav
              className={`hidden md:flex items-center gap-5 lg:gap-7 text-xs font-semibold uppercase tracking-[0.14em] ${
                darkMode ? 'text-zinc-300' : 'text-neutral-700'
              }`}
            >
              <button
                type="button"
                onClick={() => scrollToSection('full-menu', 'classic-pizzas')}
                className="hover:text-red-500 transition cursor-pointer"
              >
                Pizzas
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('full-menu', 'fries-sides')}
                className="hover:text-red-500 transition cursor-pointer"
              >
                Fries & Sides
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('build-your-pie')}
                className="hover:text-red-500 transition cursor-pointer text-red-500"
              >
                Build Your Pie
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('full-menu', 'drinks-desserts')}
                className="hover:text-red-500 transition cursor-pointer"
              >
                Shakes & Desserts
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('full-menu', 'all')}
                className="inline-flex items-center gap-1 hover:text-red-500 transition cursor-pointer"
              >
                <Search className="w-3.5 h-3.5" />
                <span>Menu (50)</span>
              </button>
            </nav>

            {/* Top Controls: Auth (visible on both Desktop & Mobile Top Bar!), Theme, Bag */}
            <div className="flex items-center gap-1.5 sm:gap-2">
              {authUser ? (
                <div className="flex items-center gap-1.5">
                  <span
                    className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-full border text-xs font-medium ${
                      darkMode
                        ? 'bg-zinc-800 border-white/15 text-zinc-100'
                        : 'bg-white border-black/10 text-[#111111]'
                    }`}
                  >
                    <UserIcon className="w-3.5 h-3.5 text-red-500" />
                    <span className="max-w-[70px] sm:max-w-[90px] truncate">
                      {authUser.name.split(' ')[0]}
                    </span>
                  </span>
                  <BubbleButton
                    onClick={handleLogout}
                    title="Log out"
                    className={`w-8 h-8 rounded-full border flex items-center justify-center ${
                      darkMode
                        ? 'bg-zinc-800 border-white/15 text-zinc-300'
                        : 'bg-white border-black/10 text-neutral-600'
                    }`}
                  >
                    <LogOut className="w-3.5 h-3.5" />
                  </BubbleButton>
                </div>
              ) : (
                <div className="flex items-center gap-1.5">
                  <BubbleButton
                    onClick={() => {
                      setAuthReasonBanner(undefined);
                      setAuthInitialMode('login');
                      setAuthModalOpen(true);
                    }}
                    className={`px-2.5 sm:px-3.5 py-1.5 rounded-full border text-[11px] sm:text-xs font-semibold ${
                      darkMode
                        ? 'bg-zinc-900 border-white/15 text-zinc-200 hover:bg-zinc-800'
                        : 'bg-white border-black/12 text-[#111111] hover:bg-neutral-100'
                    }`}
                  >
                    Log In
                  </BubbleButton>
                  <BubbleButton
                    onClick={() => {
                      setAuthReasonBanner(undefined);
                      setAuthInitialMode('signup');
                      setAuthModalOpen(true);
                    }}
                    className="px-2.5 sm:px-3.5 py-1.5 rounded-full bg-[#B91C1C] hover:bg-[#991B1B] text-white text-[11px] sm:text-xs font-semibold"
                  >
                    Sign Up
                  </BubbleButton>
                </div>
              )}

              <BubbleButton
                onClick={() => setDarkMode((d) => !d)}
                className={`w-8 h-8 sm:w-9 sm:h-9 rounded-full border flex items-center justify-center ${
                  darkMode
                    ? 'bg-zinc-800 border-white/15 text-amber-300 hover:bg-zinc-700'
                    : 'bg-white border-black/12 text-neutral-800 hover:bg-neutral-100'
                }`}
                aria-label="Toggle Light / Dark Studio Mode"
                title={darkMode ? 'Switch to Light Studio Mode' : 'Switch to Dark Oven Mode'}
              >
                <AnimatePresence mode="wait">
                  <motion.div
                    key={darkMode ? 'sun' : 'moon'}
                    initial={{ rotate: -90, scale: 0.5, opacity: 0 }}
                    animate={{ rotate: 0, scale: 1, opacity: 1 }}
                    exit={{ rotate: 90, scale: 0.5, opacity: 0 }}
                    transition={{ duration: 0.22 }}
                  >
                    {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
                  </motion.div>
                </AnimatePresence>
              </BubbleButton>

              <motion.button
                ref={headerBagRef}
                key={`bag-btn-${bagBounceKey}`}
                animate={bagBounceKey > 0 ? { scale: [1, 1.25, 0.92, 1] } : { scale: 1 }}
                transition={{ duration: 0.36 }}
                type="button"
                onClick={() => setBagOpen(true)}
                className="relative inline-flex items-center gap-1.5 px-3 sm:px-3.5 py-1.5 sm:py-2 rounded-full bg-[#B91C1C] hover:bg-[#991B1B] text-white text-xs font-semibold shadow-md cursor-pointer"
                aria-label="Open order bag"
              >
                <ShoppingBag className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Bag</span>
                {totalBagCount > 0 && (
                  <span className="inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-full bg-white text-[#111111] text-[10px] font-bold">
                    {totalBagCount}
                  </span>
                )}
              </motion.button>
            </div>
          </div>
        </header>
      </div>
      {/* Reserve top space for fixed floating desktop pill / mobile top bar */}
      <div className="h-14 sm:h-16 md:h-[76px]" aria-hidden="true" />

      {/* Mobile Bottom Floating Navigation Dock (5 clean nav buttons only, zero login clutter!) */}
      <nav
        aria-label="Mobile quick navigation"
        className={`md:hidden fixed bottom-3 left-1/2 -translate-x-1/2 z-50 w-[min(94%,420px)] rounded-full border backdrop-blur-xl shadow-2xl px-2 py-1.5 flex items-center justify-around ${
          darkMode
            ? 'bg-[#14151A]/90 border-white/15 text-zinc-200'
            : 'bg-white/92 border-black/12 text-[#111111]'
        }`}
      >
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          className="flex flex-col items-center gap-0.5 px-2.5 py-1 rounded-full hover:text-red-500 transition cursor-pointer"
        >
          <Home className="w-4 h-4" />
          <span className="text-[9px] font-semibold uppercase tracking-wider">Top</span>
        </button>
        <button
          type="button"
          onClick={() => scrollToSection('full-menu', 'classic-pizzas')}
          className="flex flex-col items-center gap-0.5 px-2.5 py-1 rounded-full hover:text-red-500 transition cursor-pointer"
        >
          <Pizza className="w-4 h-4" />
          <span className="text-[9px] font-semibold uppercase tracking-wider">Pizzas</span>
        </button>
        <button
          type="button"
          onClick={() => scrollToSection('build-your-pie')}
          className="flex flex-col items-center gap-0.5 px-3 py-1 rounded-full bg-[#B91C1C] text-white shadow-md cursor-pointer"
        >
          <Sparkles className="w-4 h-4" />
          <span className="text-[9px] font-bold uppercase tracking-wider">Build</span>
        </button>
        <button
          type="button"
          onClick={() => scrollToSection('full-menu', 'fries-sides')}
          className="flex flex-col items-center gap-0.5 px-2.5 py-1 rounded-full hover:text-red-500 transition cursor-pointer"
        >
          <UtensilsCrossed className="w-4 h-4" />
          <span className="text-[9px] font-semibold uppercase tracking-wider">Fries</span>
        </button>
        <button
          type="button"
          onClick={() => scrollToSection('full-menu', 'all')}
          className="flex flex-col items-center gap-0.5 px-2.5 py-1 rounded-full hover:text-red-500 transition cursor-pointer"
        >
          <Search className="w-4 h-4" />
          <span className="text-[9px] font-semibold uppercase tracking-wider">Menu</span>
        </button>
      </nav>

      {/* Main Content Sections */}
      <main className="flex-1">
        <HeroStudio
          railItems={railItems}
          bagLines={bagLines}
          darkMode={darkMode}
          onQuickAdd={handleQuickAdd}
          onUpdateQty={handleUpdateQty}
          onInspectItem={setPreviewItem}
          onJumpToBuilder={() => scrollToSection('build-your-pie')}
          onJumpToMenu={() => scrollToSection('full-menu', 'all')}
        />

        <PieBuilderSection
          darkMode={darkMode}
          onAddCustomPie={triggerFlyToBag}
        />

        <StoryAccordion darkMode={darkMode} />

        <ShowcaseStrips
          onAddToBag={handleQuickAdd}
          onInspectItem={setPreviewItem}
        />

        <RawVsBakedSlider darkMode={darkMode} />

        <MenuCatalogSection
          activeCategory={activeCategory}
          searchQuery={searchQuery}
          dietFilter={dietFilter}
          bagLines={bagLines}
          darkMode={darkMode}
          onCategoryChange={setActiveCategory}
          onSearchChange={setSearchQuery}
          onDietFilterChange={setDietFilter}
          onInspectItem={setPreviewItem}
          onQuickAdd={handleQuickAdd}
          onUpdateQty={handleUpdateQty}
        />
      </main>

      {/* Bold Crimson Footer */}
      <footer className="bg-[#B91C1C] text-white pt-14 sm:pt-20 pb-24 md:pb-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 flex flex-col justify-between gap-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div>
              <span className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.22em] text-red-200 font-semibold">
                <Flame className="w-3.5 h-3.5" />
                <span>Dine In · Express Takeaway · 30-Min Delivery</span>
              </span>
              <h2 className="font-display text-5xl sm:text-7xl uppercase leading-[0.9] mt-2">
                HUNGRY YET?
              </h2>
            </div>

            <div className="flex flex-wrap gap-3">
              <BubbleButton
                onClick={() => scrollToSection('build-your-pie')}
                className="px-6 py-3 rounded-full bg-white text-[#111111] text-xs font-bold uppercase tracking-wider"
              >
                Build Custom Pie
              </BubbleButton>
              <BubbleButton
                onClick={() => setBagOpen(true)}
                className="px-6 py-3 rounded-full border border-white/40 bg-black/15 text-white text-xs font-bold uppercase tracking-wider"
              >
                View Order Bag ({totalBagCount})
              </BubbleButton>
            </div>
          </div>

          <div className="pt-8 border-t border-white/20 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="font-display text-6xl sm:text-8xl tracking-tight leading-none">
              PIZZAVIEW
            </div>
            <div className="flex flex-col sm:items-end gap-3">
              <div className="flex flex-wrap items-center gap-3">
                <span className="text-xs sm:text-sm text-red-100/90">
                  Designed &amp; Crafted by <strong className="font-semibold text-white">Srinath</strong>
                </span>
                <a
                  href="https://lyagalasrinath.framer.website/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-white text-[#111111] hover:bg-neutral-100 text-xs font-bold tracking-wide shadow-md transition-transform hover:scale-105"
                >
                  <span>View Portfolio</span>
                  <span aria-hidden="true">↗</span>
                </a>
              </div>
              <p className="text-xs text-red-100/80">
                © {new Date().getFullYear()} PizzaView Wood-Fired Studio. All 50 items baked fresh to order.
              </p>
            </div>
          </div>
        </div>
      </footer>

      {/* Modals & Drawers */}
      <ItemPreviewModal
        item={previewItem}
        bagLines={bagLines}
        darkMode={darkMode}
        onClose={() => setPreviewItem(null)}
        onAddToBag={triggerFlyToBag}
        onUpdateQty={handleUpdateQty}
      />

      <BagDrawer
        open={bagOpen}
        lines={bagLines}
        orderMode={orderMode}
        darkMode={darkMode}
        user={authUser}
        onOrderModeChange={setOrderMode}
        onClose={() => setBagOpen(false)}
        onUpdateQty={handleUpdateQty}
        onRemove={handleRemoveFromBag}
        onClear={() => setBagLines([])}
        onProceedToCheckout={handleProceedToCheckout}
      />

      <AuthModal
        open={authModalOpen}
        initialMode={authInitialMode}
        darkMode={darkMode}
        reasonBanner={authReasonBanner}
        onClose={() => {
          setAuthModalOpen(false);
          setPendingCheckoutAfterAuth(false);
        }}
        onAuthSuccess={handleAuthSuccess}
      />

      <CheckoutModal
        open={checkoutOpen}
        lines={bagLines}
        orderMode={orderMode}
        darkMode={darkMode}
        user={authUser}
        onOrderModeChange={setOrderMode}
        onClose={() => setCheckoutOpen(false)}
        onOrderComplete={() => setBagLines([])}
      />

      {/* Flying Food-to-Bag Arc Animation Layer */}
      <div className="pointer-events-none fixed inset-0 z-[95] overflow-hidden">
        {flyingFoods.map((fly) => (
          <motion.img
            key={fly.id}
            src={fly.src}
            alt=""
            draggable={false}
            onDragStart={(e) => e.preventDefault()}
            initial={{
              position: 'fixed',
              left: fly.fromX,
              top: fly.fromY,
              width: fly.fromW,
              height: fly.fromH,
              opacity: 0.96,
              scale: 1,
              rotate: 0,
            }}
            animate={{
              left: fly.toX - 22,
              top: fly.toY - 22,
              width: 44,
              height: 44,
              opacity: [0.96, 0.92, 0.25],
              scale: [1, 0.52, 0.16],
              rotate: [0, 18, -12],
            }}
            transition={{
              duration: 0.52,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="object-contain"
          />
        ))}
      </div>
    </div>
  );
}

export default App;
