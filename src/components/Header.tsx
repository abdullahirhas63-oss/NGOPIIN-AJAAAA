import { ShoppingBag } from 'lucide-react';

export type PageId = 'beranda' | 'menu' | 'level' | 'kisah';

export const PAGES: { id: PageId; label: string }[] = [
  { id: 'beranda', label: 'Beranda' },
  { id: 'menu', label: 'Menu' },
  { id: 'level', label: 'Level Kopi' },
  { id: 'kisah', label: 'Kisah Petani' },
];

interface HeaderProps {
  page: PageId;
  cartCount: number;
  historyCount: number;
  onNavigate: (page: PageId) => void;
  onOpenCart: () => void;
  onOpenHistory: () => void;
}

export function Header({
  page,
  cartCount,
  historyCount,
  onNavigate,
  onOpenCart,
  onOpenHistory,
}: HeaderProps) {
  const linkClass = (active: boolean) =>
    `whitespace-nowrap shrink-0 transition-colors cursor-pointer underline-offset-8 ${
      active ? 'text-white underline decoration-[#C28E4F] decoration-2' : 'text-white/80 hover:text-white'
    }`;

  return (
    <header className="no-print sticky top-0 z-40 bg-[#002312]/95 backdrop-blur-sm border-b border-white/10">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
        <button
          type="button"
          onClick={() => onNavigate('beranda')}
          className="inline-flex items-baseline gap-1.5 whitespace-nowrap shrink-0 text-white hover:opacity-90 transition-opacity cursor-pointer"
        >
          <span className="font-display font-extrabold text-2xl tracking-tight leading-none">
            NGOPIIN
          </span>
          <span className="font-script font-bold text-2xl text-[#C28E4F] leading-none">ajaa</span>
        </button>

        <nav
          aria-label="Navigasi utama"
          className="hidden md:flex items-center gap-7 text-sm font-medium"
        >
          {PAGES.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => onNavigate(p.id)}
              aria-current={page === p.id ? 'page' : undefined}
              className={linkClass(page === p.id)}
            >
              {p.label}
            </button>
          ))}
          <button
            type="button"
            onClick={onOpenHistory}
            className="whitespace-nowrap shrink-0 text-white/80 hover:text-white transition-colors cursor-pointer"
          >
            Riwayat{historyCount > 0 ? ` (${historyCount})` : ''}
          </button>
        </nav>

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenHistory}
            className="md:hidden whitespace-nowrap shrink-0 text-xs font-medium text-white/85 hover:text-white px-2 py-2 cursor-pointer"
          >
            Riwayat
          </button>
          <button
            type="button"
            onClick={onOpenCart}
            data-testid="open-cart-btn"
            className="inline-flex items-center gap-2 bg-[#A87539] hover:bg-[#C28E4F] text-white font-semibold text-sm px-4 py-2.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ShoppingBag className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Keranjang</span>
            <span className="tabular-nums font-mono text-xs bg-[#002312]/40 px-1.5 py-0.5">
              {cartCount}
            </span>
          </button>
        </div>
      </div>

      {/* Mobile page switcher */}
      <nav
        aria-label="Navigasi halaman"
        className="md:hidden border-t border-white/10 flex overflow-x-auto px-2 text-sm font-medium"
      >
        {PAGES.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => onNavigate(p.id)}
            aria-current={page === p.id ? 'page' : undefined}
            className={`px-3 py-2.5 whitespace-nowrap shrink-0 cursor-pointer border-b-2 ${
              page === p.id
                ? 'text-white border-[#C28E4F]'
                : 'text-white/70 border-transparent hover:text-white'
            }`}
          >
            {p.label}
          </button>
        ))}
      </nav>
    </header>
  );
}
