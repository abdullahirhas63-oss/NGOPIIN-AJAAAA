import { useEffect, useState, type CSSProperties } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight, Store, ShoppingBag, Truck } from 'lucide-react';
import { BRAND_IMAGES } from '../data/menu';
import type { OrderType } from '../types';

interface HeroProps {
  orderType: OrderType;
  onChangeOrderType: (type: OrderType) => void;
  onExploreMenu: () => void;
  onOpenLevels: () => void;
}

const ORDER_TYPES: { id: OrderType; label: string; icon: typeof Store }[] = [
  { id: 'dine-in', label: 'Makan di Tempat', icon: Store },
  { id: 'takeaway', label: 'Bawa Pulang', icon: ShoppingBag },
  { id: 'delivery', label: 'Kirim / Delivery', icon: Truck },
];

const SLIDES = [
  {
    id: 'wake',
    lines: ['NGOPI', 'DULU', 'YUK'],
    body: 'Mau kalem atau mau begadang? Kamu yang atur, dari Lv. 0 sampai Lv. 8. Pesan kayak di Gacoan, bayar online, struk langsung keluar. Gampang, no ribet.',
  },
  {
    id: 'bloom',
    lines: ['SEDUH', 'PELAN', 'AJA'],
    body: 'Biji dari petani Priangan, disangrai pas kamu pesan. Fresh banget, bukan kaleng-kaleng. Tinggal pilih, tinggal seruput.',
  },
  {
    id: 'taste',
    lines: ['KOPI', 'ENAK', 'BUTUH', 'WAKTU'],
    body: 'Pilih levelmu, tambah jahe merah kalau mau yang nendang. Sisanya biar kami yang urus, kamu tinggal santai.',
  },
] as const;

/** Single coffee bean drawn in SVG, reused for falling + hero beans. */
function Bean({ className = '', style }: { className?: string; style?: CSSProperties }) {
  return (
    <svg
      viewBox="0 0 60 90"
      className={className}
      style={style}
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id="beanGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#8a5434" />
          <stop offset="55%" stopColor="#5a3220" />
          <stop offset="100%" stopColor="#2f180d" />
        </linearGradient>
      </defs>
      <ellipse cx="30" cy="45" rx="26" ry="41" fill="url(#beanGrad)" />
      <path
        d="M30 6 C 14 28, 46 60, 30 84"
        fill="none"
        stroke="#1d0e07"
        strokeWidth="3.5"
        strokeLinecap="round"
      />
      <ellipse cx="20" cy="26" rx="5" ry="12" fill="#ffffff" opacity="0.12" transform="rotate(-18 20 26)" />
    </svg>
  );
}

const FALLING = [
  { left: 38, size: 16, delay: 0, dur: 3.2, spin: 2.4 },
  { left: 46, size: 12, delay: 0.5, dur: 3.6, spin: 3.1 },
  { left: 54, size: 18, delay: 1.1, dur: 3.0, spin: 2.8 },
  { left: 42, size: 10, delay: 1.6, dur: 3.8, spin: 2.2 },
  { left: 60, size: 14, delay: 2.1, dur: 3.3, spin: 3.4 },
  { left: 50, size: 11, delay: 2.6, dur: 3.5, spin: 2.6 },
  { left: 34, size: 13, delay: 0.9, dur: 3.9, spin: 3.0 },
  { left: 64, size: 10, delay: 0.3, dur: 4.0, spin: 2.5 },
];

function WakeVisual() {
  return (
    <div className="relative w-full h-full">
      {/* Two big beans "waking up" at the top, like the reference intro */}
      <div className="absolute left-1/2 top-0 -translate-x-1/2 w-[58%] h-[34%] flex justify-center">
        <Bean className="bean-wake-left w-[42%] h-full" />
        <Bean className="bean-wake-right w-[42%] h-full -ml-[4%]" />
      </div>

      {/* Falling beans */}
      <div className="absolute inset-0 overflow-hidden" aria-hidden="true">
        {FALLING.map((b, i) => (
          <div
            key={i}
            className="bean-fall"
            style={{
              left: `${b.left}%`,
              ['--delay' as string]: `${b.delay}s`,
              ['--dur' as string]: `${b.dur}s`,
            }}
          >
            <Bean
              className="bean-spin"
              style={{
                width: b.size,
                height: b.size * 1.5,
                ['--spin' as string]: `${b.spin}s`,
              }}
            />
          </div>
        ))}
      </div>

      {/* Cup catching the beans */}
      <div className="absolute left-1/2 bottom-0 -translate-x-1/2 w-[62%] aspect-square rounded-full overflow-hidden bg-white shadow-2xl border-4 border-white">
        <img
          src={BRAND_IMAGES.cupCrema}
          alt="Secangkir kopi panas NGOPIIN ajaa tampak atas dengan crema tebal"
          className="w-full h-full object-cover object-[40%_50%] scale-[1.24]"
          referrerPolicy="no-referrer"
        />
      </div>
    </div>
  );
}

function BloomVisual() {
  return (
    <div className="relative w-full h-full flex items-center justify-center">
      <div
        aria-hidden="true"
        className="ring-spin absolute w-[88%] aspect-square rounded-full border border-dashed border-[#A87539]/60"
      />
      <div className="float-soft relative w-[72%] aspect-square rounded-full overflow-hidden bg-white shadow-2xl border-4 border-white">
        <img
          src={BRAND_IMAGES.icedLatte}
          alt="Es kopi susu dingin NGOPIIN ajaa dalam gelas bening"
          className="w-full h-full object-cover"
          referrerPolicy="no-referrer"
        />
      </div>
    </div>
  );
}

function TasteVisual() {
  const tags = [
    { text: 'Level 0–8', pos: 'left-0 top-[10%]', tilt: '-8deg' },
    { text: 'Jahe Merah', pos: 'right-0 top-[30%]', tilt: '6deg' },
    { text: 'Sangrai Segar', pos: 'left-[4%] bottom-[8%]', tilt: '5deg' },
  ];
  return (
    <div className="relative w-full h-full flex items-center justify-center">
      <div className="relative w-[78%] aspect-[4/5] overflow-hidden bg-[#2b180d] shadow-2xl border-4 border-white">
        <img
          src={BRAND_IMAGES.beansMacro}
          alt="Biji kopi sangrai dan bubuk kopi dalam jarak dekat"
          className="w-full h-full object-cover"
          referrerPolicy="no-referrer"
        />
      </div>
      {tags.map((t) => (
        <div
          key={t.text}
          className={`float-soft absolute ${t.pos} bg-white text-[#2b180d] px-3.5 py-2 shadow-lg border border-[#E8E3D9] text-xs sm:text-sm font-bold`}
          style={{ ['--tilt' as string]: t.tilt }}
        >
          {t.text}
        </div>
      ))}
    </div>
  );
}

const VISUALS = [WakeVisual, BloomVisual, TasteVisual];

export function Hero({ orderType, onChangeOrderType, onExploreMenu, onOpenLevels }: HeroProps) {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const timer = window.setInterval(() => {
      setActive((i) => (i + 1) % SLIDES.length);
    }, 7000);
    return () => window.clearInterval(timer);
  }, [paused]);

  const go = (dir: number) => setActive((i) => (i + dir + SLIDES.length) % SLIDES.length);

  return (
    <section
      id="beranda"
      className="no-print relative overflow-hidden bg-[#F1E8D8] text-[#2b180d] min-h-[calc(100svh-4rem)] flex flex-col"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      aria-roledescription="carousel"
      aria-label="Sorotan NGOPIIN ajaa"
    >
      {/* Soft warm glow like the reference's studio light */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_70%_40%,rgba(255,255,255,0.65),transparent_60%)]"
      />

      {/* Promo badge */}
      <div className="absolute top-4 right-4 sm:top-6 sm:right-8 z-20 bg-[#013B20] text-white px-4 py-2.5 shadow-lg">
        <p className="text-[11px] font-medium text-[#E8D5B8]">Promo aktif</p>
        <p className="font-mono font-semibold text-xs sm:text-sm tabular-nums">
          NGOPIIN10 · Diskon 10%
        </p>
      </div>

      {/* Slide stage */}
      <div className="relative flex-1 max-w-[1200px] w-full mx-auto px-4 sm:px-6">
        <div className="grid h-full">
          {SLIDES.map((slide, idx) => {
            const Visual = VISUALS[idx];
            const isActive = idx === active;
            return (
              <div
                key={slide.id}
                aria-hidden={!isActive}
                role="group"
                aria-roledescription="slide"
                aria-label={`${idx + 1} dari ${SLIDES.length}`}
                className={`[grid-area:1/1] grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center pt-16 pb-6 lg:pt-8 transition-opacity duration-700 ${
                  isActive ? 'opacity-100' : 'opacity-0 pointer-events-none'
                }`}
              >
                {/* Text side */}
                <div className="lg:col-span-7 order-2 lg:order-1">
                  {isActive && (
                    <div className="slide-rise">
                      <h1 className="font-serif font-black uppercase text-[clamp(3.25rem,9.5vw,8.5rem)] leading-[0.86] tracking-[-0.02em] text-[#2b180d]">
                        {slide.lines.map((line) => (
                          <span key={line} className="block">
                            {line}
                          </span>
                        ))}
                      </h1>
                      <p className="mt-5 text-sm sm:text-base text-[#4D4339] max-w-[46ch] leading-relaxed">
                        {slide.body}
                      </p>
                      <div className="mt-6 flex flex-wrap items-center gap-4">
                        <button
                          type="button"
                          onClick={onExploreMenu}
                          className="inline-flex items-center gap-2 bg-[#2b180d] hover:bg-[#013B20] text-white font-bold text-sm px-6 py-3.5 rounded-full transition-colors cursor-pointer"
                        >
                          <span>Pesan Sekarang</span>
                          <ArrowRight className="w-4 h-4" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={onOpenLevels}
                          className="text-sm font-semibold text-[#2b180d] hover:text-[#A87539] underline underline-offset-4 transition-colors cursor-pointer"
                        >
                          Cek Level 0–8
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                {/* Visual side */}
                <div className="lg:col-span-5 order-1 lg:order-2 flex justify-center">
                  <div className="relative w-full max-w-[300px] sm:max-w-[380px] lg:max-w-[440px] aspect-[4/5]">
                    {isActive && <Visual />}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Slide controls */}
      <div className="relative z-10 max-w-[1200px] w-full mx-auto px-4 sm:px-6 flex items-center justify-between pb-4">
        <p className="font-mono text-xs tabular-nums text-[#7D5324]">
          0{active + 1} / 0{SLIDES.length}
        </p>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => go(-1)}
            aria-label="Slide sebelumnya"
            className="w-9 h-9 rounded-full border border-[#2b180d]/30 hover:bg-[#2b180d] hover:text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" aria-hidden="true" />
          </button>
          {SLIDES.map((s, i) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setActive(i)}
              aria-label={`Ke slide ${i + 1}`}
              aria-current={i === active}
              className={`h-2 rounded-full transition-all cursor-pointer ${
                i === active ? 'w-8 bg-[#2b180d]' : 'w-2 bg-[#2b180d]/30 hover:bg-[#2b180d]/60'
              }`}
            />
          ))}
          <button
            type="button"
            onClick={() => go(1)}
            aria-label="Slide berikutnya"
            className="w-9 h-9 rounded-full border border-[#2b180d]/30 hover:bg-[#2b180d] hover:text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Order type strip (titles only) */}
      <div className="relative z-10 border-t border-[#2b180d]/15 bg-[#F1E8D8]">
        <div
          className="max-w-[1200px] mx-auto grid grid-cols-1 sm:grid-cols-3"
          role="radiogroup"
          aria-label="Pilih tipe pesanan"
        >
          {ORDER_TYPES.map((option, idx) => {
            const Icon = option.icon;
            const selected = orderType === option.id;
            return (
              <button
                key={option.id}
                type="button"
                role="radio"
                aria-checked={selected}
                onClick={() => onChangeOrderType(option.id)}
                className={`flex items-center justify-center gap-3 px-5 py-4 transition-colors cursor-pointer ${
                  idx > 0 ? 'border-t sm:border-t-0 sm:border-l border-[#2b180d]/15' : ''
                } ${
                  selected
                    ? 'bg-[#013B20] text-white'
                    : 'text-[#2b180d] hover:bg-[#2b180d]/5'
                }`}
              >
                <Icon
                  className={`w-5 h-5 shrink-0 ${selected ? 'text-[#C28E4F]' : 'text-[#A87539]'}`}
                  aria-hidden="true"
                />
                <span className="font-semibold text-sm">{option.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
