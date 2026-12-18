import { useEffect, useMemo, useState } from 'react';
import { Check, Search, ShoppingBag, X } from 'lucide-react';
import { CartDrawer } from './components/CartDrawer';
import { CheckoutModal } from './components/CheckoutModal';
import { CustomizeModal } from './components/CustomizeModal';
import { FarmerStory } from './components/FarmerStory';
import { Header, PAGES, type PageId } from './components/Header';
import { Hero } from './components/Hero';
import { HistoryDrawer } from './components/HistoryDrawer';
import { LevelGuide } from './components/LevelGuide';
import { MenuCard } from './components/MenuCard';
import { ReceiptModal } from './components/ReceiptModal';
import { BRAND_IMAGES, MENU_CATEGORIES, MENU_ITEMS } from './data/menu';
import type {
  CartItem,
  CompletedOrder,
  MenuCategory,
  MenuItem,
  OrderCustomer,
  OrderType,
  PaymentSelection,
} from './types';
import {
  calculateOrderTotals,
  formatRupiah,
  generateOrderIdentifiers,
} from './utils/orderMath';

const CART_STORAGE_KEY = 'ngopiin_cart_v1';
const HISTORY_STORAGE_KEY = 'ngopiin_history_v1';
const SEQ_STORAGE_KEY = 'ngopiin_seq_v1';

function loadJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function pageFromHash(): PageId {
  const h = window.location.hash.replace('#', '');
  return PAGES.some((p) => p.id === h) ? (h as PageId) : 'beranda';
}

export default function App() {
  const [page, setPage] = useState<PageId>(pageFromHash);
  const [orderType, setOrderType] = useState<OrderType>('dine-in');
  const [selectedCategory, setSelectedCategory] = useState<MenuCategory>('semua');
  const [searchQuery, setSearchQuery] = useState('');
  const [cart, setCart] = useState<CartItem[]>(() => loadJson<CartItem[]>(CART_STORAGE_KEY, []));
  const [promoCode, setPromoCode] = useState<string | null>(null);
  const [history, setHistory] = useState<CompletedOrder[]>(() =>
    loadJson<CompletedOrder[]>(HISTORY_STORAGE_KEY, [])
  );
  const [orderSeq, setOrderSeq] = useState<number>(() => {
    const saved = loadJson<number>(SEQ_STORAGE_KEY, 1);
    return Number.isFinite(saved) && saved > 0 ? saved : 1;
  });

  // Modals & Drawers
  const [customizingItem, setCustomizingItem] = useState<MenuItem | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [activeReceipt, setActiveReceipt] = useState<CompletedOrder | null>(null);
  const [autoPrintPending, setAutoPrintPending] = useState(false);

  // Brief confirmation toast after adding to cart
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    const onHash = () => setPage(pageFromHash());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [page]);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage quota errors
    }
  }, [cart]);

  useEffect(() => {
    try {
      localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(history));
    } catch {
      // Ignore storage quota errors
    }
  }, [history]);

  useEffect(() => {
    try {
      localStorage.setItem(SEQ_STORAGE_KEY, JSON.stringify(orderSeq));
    } catch {
      // Ignore storage quota errors
    }
  }, [orderSeq]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 2600);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const totals = useMemo(
    () => calculateOrderTotals(cart, orderType, promoCode),
    [cart, orderType, promoCode]
  );

  const filteredMenu = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return MENU_ITEMS.filter((item) => {
      const catMatch = selectedCategory === 'semua' || item.category === selectedCategory;
      if (!catMatch) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        (item.harvestRegion ?? '').toLowerCase().includes(q)
      );
    });
  }, [selectedCategory, searchQuery]);

  const handleAddToCart = (newItem: CartItem) => {
    setCart((prev) => {
      const existingIndex = prev.findIndex((i) => i.cartId === newItem.cartId);
      if (existingIndex === -1) return [...prev, newItem];
      return prev.map((entry, idx) =>
        idx === existingIndex ? { ...entry, qty: entry.qty + newItem.qty } : entry
      );
    });
    const levelNote =
      newItem.mode === 'drink-level' && newItem.level !== undefined
        ? ` (Lv. ${newItem.level})`
        : '';
    setToast(`${newItem.qty}x ${newItem.name}${levelNote} masuk ke keranjang`);
  };

  const handleUpdateQty = (cartId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) => (item.cartId === cartId ? { ...item, qty: item.qty + delta } : item))
        .filter((item) => item.qty > 0)
    );
  };

  const handleRemoveItem = (cartId: string) => {
    setCart((prev) => prev.filter((item) => item.cartId !== cartId));
  };

  const handleProceedCheckout = () => {
    setCartOpen(false);
    setCheckoutOpen(true);
  };

  const handleCompletePayment = (
    customer: OrderCustomer,
    payment: PaymentSelection,
    autoPrint: boolean
  ) => {
    const { orderNumber, queueNumber, traceCode } = generateOrderIdentifiers(orderSeq);
    const completedOrder: CompletedOrder = {
      orderNumber,
      queueNumber,
      createdAt: new Date().toISOString(),
      customer,
      payment,
      items: cart,
      totals: calculateOrderTotals(cart, customer.orderType, promoCode),
      autoPrintTriggered: autoPrint,
      traceCode,
    };

    setHistory((prev) => [completedOrder, ...prev].slice(0, 30));
    setOrderSeq((s) => s + 1);
    setCart([]);
    setPromoCode(null);
    setCheckoutOpen(false);
    setActiveReceipt(completedOrder);
    setAutoPrintPending(autoPrint);
  };

  const navigate = (next: PageId) => {
    setPage(next);
    if (window.location.hash !== `#${next}`) {
      window.history.pushState(null, '', `#${next}`);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#013B20] text-white">
      <Header
        page={page}
        onNavigate={navigate}
        cartCount={totals.itemCount}
        historyCount={history.length}
        onOpenCart={() => setCartOpen(true)}
        onOpenHistory={() => setHistoryOpen(true)}
      />

      <main className="flex-1">
        {page === 'beranda' && (
          <Hero
            orderType={orderType}
            onChangeOrderType={setOrderType}
            onExploreMenu={() => navigate('menu')}
            onOpenLevels={() => navigate('level')}
          />
        )}

        {/* Halaman Menu */}
        {page === 'menu' && (
        <section
          id="menu"
          className="no-print bg-[#F4F2EC] text-[#1E1915] py-14 lg:py-16 min-h-[calc(100svh-4rem)]"
        >
          <div className="max-w-[1200px] mx-auto px-4 sm:px-6 space-y-8">
            {/* Section Title & Filter Bar mirroring PDF Slide 6 "PILIH MENU HARI INI" */}
            <div className="bg-[#013B20] text-white px-6 py-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <p className="text-xs font-medium text-[#C28E4F]">
                  Pilih Menu &amp; Atur Level Favoritmu
                </p>
                <h2 className="font-display font-extrabold text-3xl sm:text-4xl tracking-tight leading-none mt-1">
                  Pilih Menu Hari Ini
                </h2>
              </div>

              {/* Search Input */}
              <div className="relative w-full md:w-72">
                <Search
                  className="w-4 h-4 text-[#6F6255] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  aria-label="Cari menu kopi"
                  placeholder="Cari kopi, biji, camilan..."
                  className="w-full pl-9 pr-9 py-2.5 text-sm bg-white text-[#1E1915] placeholder:text-[#7D7062]"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label="Hapus pencarian"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#6F6255] hover:text-[#013B20] p-1 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                )}
              </div>
            </div>

            {/* Category Tabs */}
            <div
              className="flex flex-wrap items-center gap-2"
              role="tablist"
              aria-label="Kategori menu"
            >
              {MENU_CATEGORIES.map((cat) => {
                const active = selectedCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setSelectedCategory(cat.id)}
                    className={`px-4 py-2.5 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer border ${
                      active
                        ? 'bg-[#013B20] text-white border-[#013B20]'
                        : 'bg-white text-[#013B20] border-[#D8D0C3] hover:border-[#A87539]'
                    }`}
                  >
                    {cat.label}
                  </button>
                );
              })}
            </div>

            {/* Product Grid */}
            {filteredMenu.length === 0 ? (
              <div className="bg-white border border-[#E2DBD0] py-16 px-6 text-center space-y-3">
                <p className="font-display font-bold text-2xl text-[#013B20]">
                  Menu tidak ditemukan
                </p>
                <p className="text-sm text-[#5A4636]">
                  Tidak ada menu yang cocok dengan kata kunci &ldquo;{searchQuery}&rdquo;.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setSelectedCategory('semua');
                  }}
                  className="bg-[#013B20] hover:bg-[#054D2B] text-white text-sm font-semibold px-5 py-2.5 cursor-pointer"
                >
                  Tampilkan Semua Menu
                </button>
              </div>
            ) : (
              <div
                className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
                data-testid="menu-grid"
              >
                {filteredMenu.map((item) => (
                  <MenuCard key={item.id} item={item} onSelect={setCustomizingItem} />
                ))}
              </div>
            )}
          </div>
        </section>
        )}

        {page === 'level' && <LevelGuide />}
        {page === 'kisah' && <FarmerStory />}
      </main>

      <footer className="no-print bg-[#002312] text-white border-t border-white/10">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-10 flex items-center justify-between gap-6">
          <p className="font-display font-extrabold text-4xl sm:text-5xl tracking-tight leading-none">
            TERIMA KASIH
          </p>
          <div className="w-20 h-20 rounded-full overflow-hidden border-2 border-[#A87539] bg-white shrink-0">
            <img
              src={BRAND_IMAGES.cupCrema}
              alt="Kopi NGOPIIN ajaa"
              className="w-full h-full object-cover object-[42%_50%] scale-[1.22]"
              referrerPolicy="no-referrer"
            />
          </div>
        </div>
      </footer>

      {/* Floating Cart Summary Bar (compact, stays under mobile sticky cap) */}
      {totals.itemCount > 0 && !cartOpen && !checkoutOpen && !activeReceipt && (
        <div className="no-print fixed bottom-4 inset-x-4 sm:left-auto sm:right-6 sm:w-auto z-30">
          <button
            type="button"
            onClick={() => setCartOpen(true)}
            className="w-full sm:w-auto flex items-center justify-between gap-6 bg-[#A87539] hover:bg-[#7D5324] text-white px-5 py-3 shadow-2xl border border-white/20 transition-colors cursor-pointer"
          >
            <span className="inline-flex items-center gap-2.5 text-sm font-semibold">
              <ShoppingBag className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span className="tabular-nums">{totals.itemCount} item di keranjang</span>
            </span>
            <span className="font-mono font-bold text-sm tabular-nums bg-[#002312]/35 px-2.5 py-1">
              {formatRupiah(totals.grandTotal)}
            </span>
          </button>
        </div>
      )}

      {/* Subtle Add-to-Cart Toast */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="no-print fixed bottom-20 right-4 sm:right-6 z-40 inline-flex items-center gap-2 bg-[#013B20] border border-[#C28E4F] text-white text-xs font-medium px-4 py-2.5 shadow-xl"
        >
          <Check className="w-4 h-4 text-[#C28E4F] shrink-0" aria-hidden="true" />
          <span>{toast}</span>
        </div>
      )}

      {/* Modals & Drawers */}
      <CustomizeModal
        item={customizingItem}
        onClose={() => setCustomizingItem(null)}
        onAddToCart={handleAddToCart}
      />

      <CartDrawer
        open={cartOpen}
        items={cart}
        orderType={orderType}
        totals={totals}
        promoCode={promoCode}
        onClose={() => setCartOpen(false)}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveItem}
        onApplyPromo={setPromoCode}
        onChangeOrderType={setOrderType}
        onProceedCheckout={handleProceedCheckout}
      />

      <CheckoutModal
        open={checkoutOpen}
        orderType={orderType}
        totals={totals}
        onChangeOrderType={setOrderType}
        onClose={() => setCheckoutOpen(false)}
        onCompletePayment={handleCompletePayment}
      />

      <ReceiptModal
        order={activeReceipt}
        triggerAutoPrint={autoPrintPending}
        onAutoPrintConsumed={() => setAutoPrintPending(false)}
        onClose={() => setActiveReceipt(null)}
      />

      <HistoryDrawer
        open={historyOpen}
        orders={history}
        onClose={() => setHistoryOpen(false)}
        onSelectOrder={(order) => {
          setHistoryOpen(false);
          setAutoPrintPending(false);
          setActiveReceipt(order);
        }}
        onClearHistory={() => {
          setHistory([]);
          try {
            localStorage.removeItem(HISTORY_STORAGE_KEY);
          } catch {
            // ignore
          }
        }}
      />
    </div>
  );
}
