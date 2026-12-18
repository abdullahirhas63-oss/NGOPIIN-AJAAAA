import { useEffect, useState } from 'react';
import { Flame, Minus, Plus, X } from 'lucide-react';
import {
  BEAN_ADDONS,
  COFFEE_LEVELS,
  DRINK_ADDONS,
  GRIND_OPTIONS,
  ROAST_OPTIONS,
  SNACK_ADDONS,
} from '../data/menu';
import type {
  AddonOption,
  CartItem,
  MenuItem,
  SugarLevel,
  Temperature,
} from '../types';
import { buildCartSignature, formatRupiah } from '../utils/orderMath';

interface CustomizeModalProps {
  item: MenuItem | null;
  onClose: () => void;
  onAddToCart: (cartItem: CartItem) => void;
}

const SUGAR_OPTIONS: SugarLevel[] = [
  'Normal (100%)',
  'Sedikit Manis (50%)',
  'Tanpa Gula (0%)',
];

export function CustomizeModal({ item, onClose, onAddToCart }: CustomizeModalProps) {
  const [selectedLevel, setSelectedLevel] = useState<number>(1);
  const [temperature, setTemperature] = useState<Temperature>('Es');
  const [sugar, setSugar] = useState<SugarLevel>('Normal (100%)');
  const [roastId, setRoastId] = useState<string>('medium');
  const [grindId, setGrindId] = useState<string>('medium');
  const [selectedAddonIds, setSelectedAddonIds] = useState<string[]>([]);
  const [notes, setNotes] = useState<string>('');
  const [qty, setQty] = useState<number>(1);

  useEffect(() => {
    if (!item) return;
    setSelectedLevel(1);
    setTemperature(item.defaultTemp ?? 'Es');
    setSugar('Normal (100%)');
    setRoastId(item.defaultRoastId ?? 'medium');
    setGrindId('medium');
    setSelectedAddonIds([]);
    setNotes('');
    setQty(1);
  }, [item]);

  useEffect(() => {
    if (!item) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [item, onClose]);

  if (!item) return null;

  const availableAddons: AddonOption[] =
    item.mode === 'drink-level'
      ? DRINK_ADDONS
      : item.mode === 'beans-roast'
        ? BEAN_ADDONS
        : SNACK_ADDONS;

  const activeLevelObj =
    COFFEE_LEVELS.find((l) => l.level === selectedLevel) ?? COFFEE_LEVELS[0];
  const activeRoastObj =
    ROAST_OPTIONS.find((r) => r.id === roastId) ?? ROAST_OPTIONS[1];
  const activeGrindObj =
    GRIND_OPTIONS.find((g) => g.id === grindId) ?? GRIND_OPTIONS[2];

  const chosenAddons = availableAddons.filter((a) => selectedAddonIds.includes(a.id));
  const addonsPrice = chosenAddons.reduce((s, a) => s + a.price, 0);
  const extraPrice =
    item.mode === 'drink-level'
      ? activeLevelObj.extraPrice
      : item.mode === 'beans-roast'
        ? activeRoastObj.extraPrice
        : 0;

  const unitTotal = item.price + extraPrice + addonsPrice;
  const lineTotal = unitTotal * qty;

  const toggleAddon = (id: string) => {
    setSelectedAddonIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const basePayload: Omit<CartItem, 'cartId' | 'qty'> = {
      menuItemId: item.id,
      name: item.name,
      image: item.image,
      circularCrop: item.circularCrop,
      basePrice: item.price,
      mode: item.mode,
      addons: chosenAddons,
      notes: notes.trim(),
      farmerName: item.farmerName,
      harvestRegion: item.harvestRegion,
    };

    if (item.mode === 'drink-level') {
      basePayload.level = activeLevelObj.level;
      basePayload.levelLabel = activeLevelObj.label;
      basePayload.levelExtraPrice = activeLevelObj.extraPrice;
      basePayload.temperature = temperature;
      basePayload.sugar = sugar;
    } else if (item.mode === 'beans-roast') {
      basePayload.roastLabel = activeRoastObj.label;
      basePayload.roastExtraPrice = activeRoastObj.extraPrice;
      if (!item.noGrind) basePayload.grindLabel = activeGrindObj.label;
    }

    onAddToCart({
      ...basePayload,
      cartId: buildCartSignature(basePayload),
      qty,
    });
    onClose();
  };

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#00170C]/80 backdrop-blur-[2px] p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="customize-modal-title"
    >
      <div
        className="w-full max-w-2xl max-h-[92vh] bg-white text-[#1E1915] flex flex-col shadow-2xl overflow-hidden border border-[#E2DBD0]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Green Header Bar matching PDF style */}
        <div className="bg-[#013B20] text-white px-5 py-4 flex items-center justify-between gap-4 shrink-0">
          <div className="min-w-0">
            <p className="text-xs text-[#E8D5B8]">{item.categoryLabel}</p>
            <h2
              id="customize-modal-title"
              className="font-display font-bold text-2xl sm:text-3xl leading-tight truncate"
            >
              {item.name}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup jendela kustomisasi"
            className="w-10 h-10 flex items-center justify-center bg-white/10 hover:bg-white/20 text-white transition-colors shrink-0 cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Scrollable Customization Body */}
        <form id="customize-form" onSubmit={handleSubmit} className="overflow-y-auto flex-1 p-5 space-y-6">
          {/* Brief preview */}
          <div className="flex items-start gap-4 pb-5 border-b border-[#E2DBD0]">
            <div className="w-20 h-20 shrink-0 bg-[#F4F2EC] overflow-hidden flex items-center justify-center">
              <img
                src={item.image}
                alt={item.name}
                className={`w-full h-full object-cover ${
                  item.circularCrop ? 'rounded-full scale-110' : ''
                }`}
              />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm text-[#4D4339] leading-relaxed">{item.description}</p>
              {item.flavorProfile && (
                <p className="mt-2 text-xs text-[#4D4339] leading-relaxed">
                  <span className="font-semibold text-[#013B20]">Profil rasa: </span>
                  {item.flavorProfile}
                </p>
              )}
              {item.suitableFor && (
                <p className="mt-1 text-xs text-[#4D4339] leading-relaxed">
                  <span className="font-semibold text-[#013B20]">Cocok untuk: </span>
                  {item.suitableFor}
                </p>
              )}
              <p className="mt-1.5 font-mono text-sm font-semibold text-[#013B20] tabular-nums">
                Harga dasar: {formatRupiah(item.price)}
              </p>
              {item.farmerName && (
                <p className="text-xs text-[#6F6255] mt-1">
                  Petani mitra: {item.farmerName} ({item.harvestRegion})
                </p>
              )}
            </div>
          </div>

          {/* Gacoan-style Coffee Intensity & Spice Level Selector */}
          {item.mode === 'drink-level' && (
            <>
              <fieldset>
                <div className="flex items-baseline justify-between gap-2 mb-3">
                  <legend className="font-semibold text-sm text-[#013B20]">
                    Pilih Level Intensitas &amp; Rempah Kopi (Wajib)
                  </legend>
                  <span className="text-xs text-[#7D5324] font-medium">
                    Gaya Gacoan · Lv. 0–8
                  </span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {COFFEE_LEVELS.map((lvl) => {
                    const active = selectedLevel === lvl.level;
                    return (
                      <button
                        key={lvl.level}
                        type="button"
                        onClick={() => setSelectedLevel(lvl.level)}
                        aria-pressed={active}
                        className={`p-3 text-left border transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#013B20] text-white border-[#013B20]'
                            : 'bg-[#FAF9F6] text-[#1E1915] border-[#DDD5C8] hover:border-[#A87539]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1">
                          <span className="font-display font-bold text-lg leading-none">
                            Lv. {lvl.level}
                          </span>
                          <span
                            className="inline-flex items-center gap-0.5"
                            aria-hidden="true"
                          >
                            {Array.from({ length: lvl.strength }).map((_, idx) => (
                              <Flame
                                key={idx}
                                className={`w-3 h-3 ${
                                  active ? 'text-[#C28E4F]' : 'text-[#A87539]'
                                }`}
                              />
                            ))}
                          </span>
                        </div>
                        <p
                          className={`text-xs font-semibold mt-1 ${
                            active ? 'text-white' : 'text-[#013B20]'
                          }`}
                        >
                          {lvl.label}
                        </p>
                        <p
                          className={`font-mono text-[11px] tabular-nums mt-0.5 ${
                            active ? 'text-[#E8D5B8]' : 'text-[#6F6255]'
                          }`}
                        >
                          {lvl.extraPrice === 0 ? 'Gratis' : `+${formatRupiah(lvl.extraPrice)}`}
                        </p>
                      </button>
                    );
                  })}
                </div>
                <div className="mt-3 bg-[#F4F2EC] px-4 py-3 text-xs text-[#3D2314]">
                  <span className="font-semibold">
                    Lv. {activeLevelObj.level} ({activeLevelObj.label} — {activeLevelObj.tagline}):{' '}
                  </span>
                  {activeLevelObj.detail}
                </div>
              </fieldset>

              {/* Suhu */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <fieldset>
                  <legend className="font-semibold text-sm text-[#013B20] mb-2">
                    Penyajian
                  </legend>
                  <div className="grid grid-cols-2 gap-2">
                    {(item.availableTemps ?? ['Es', 'Panas']).map((temp) => {
                      const active = temperature === temp;
                      return (
                        <button
                          key={temp}
                          type="button"
                          onClick={() => setTemperature(temp)}
                          aria-pressed={active}
                          className={`py-2.5 px-3 text-sm font-medium border transition-colors cursor-pointer ${
                            active
                              ? 'bg-[#A87539] text-white border-[#A87539]'
                              : 'bg-white text-[#3D2314] border-[#DDD5C8] hover:border-[#A87539]'
                          }`}
                        >
                          {temp === 'Es' ? 'Dingin (Es)' : 'Hangat (Panas)'}
                        </button>
                      );
                    })}
                  </div>
                </fieldset>

                <fieldset>
                  <legend className="font-semibold text-sm text-[#013B20] mb-2">
                    Takaran Gula
                  </legend>
                  <select
                    aria-label="Pilih takaran gula"
                    value={sugar}
                    onChange={(e) => setSugar(e.target.value as SugarLevel)}
                    className="w-full py-2.5 px-3 text-sm bg-white border border-[#DDD5C8] text-[#1E1915]"
                  >
                    {SUGAR_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </fieldset>
              </div>
            </>
          )}

          {/* Beans / Package Customization */}
          {item.mode === 'beans-roast' && (
            <>
              <fieldset>
                <legend className="font-semibold text-sm text-[#013B20] mb-2.5">
                  Pilih Level Sangrai (Roast Profile)
                </legend>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {ROAST_OPTIONS.map((roast) => {
                    const active = roastId === roast.id;
                    return (
                      <button
                        key={roast.id}
                        type="button"
                        onClick={() => setRoastId(roast.id)}
                        aria-pressed={active}
                        className={`p-3 text-left border transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#013B20] text-white border-[#013B20]'
                            : 'bg-[#FAF9F6] text-[#1E1915] border-[#DDD5C8] hover:border-[#A87539]'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-semibold text-sm">{roast.label}</span>
                          <span
                            className={`font-mono text-xs tabular-nums ${
                              active ? 'text-[#E8D5B8]' : 'text-[#6F6255]'
                            }`}
                          >
                            {roast.extraPrice === 0 ? 'Termasuk' : `+${formatRupiah(roast.extraPrice)}`}
                          </span>
                        </div>
                        <p className={`text-xs mt-1 ${active ? 'text-white/80' : 'text-[#5A4636]'}`}>
                          {roast.detail}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </fieldset>

              {!item.noGrind && (
              <fieldset>
                <legend className="font-semibold text-sm text-[#013B20] mb-2.5">
                  Pilih Ukuran Gilingan
                </legend>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {GRIND_OPTIONS.map((grind) => {
                    const active = grindId === grind.id;
                    return (
                      <button
                        key={grind.id}
                        type="button"
                        onClick={() => setGrindId(grind.id)}
                        aria-pressed={active}
                        className={`p-2.5 text-left border transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#A87539] text-white border-[#A87539]'
                            : 'bg-white text-[#1E1915] border-[#DDD5C8] hover:border-[#A87539]'
                        }`}
                      >
                        <p className="font-semibold text-xs">{grind.label}</p>
                        <p className={`text-[11px] mt-0.5 leading-snug ${active ? 'text-white/90' : 'text-[#6F6255]'}`}>
                          {grind.detail}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </fieldset>
              )}
            </>
          )}

          {/* Extra Add-ons */}
          <fieldset>
            <legend className="font-semibold text-sm text-[#013B20] mb-2.5">
              Tambahan Ekstra (Opsional)
            </legend>
            <div className="divide-y divide-[#E8E3D9] border border-[#E2DBD0]">
              {availableAddons.map((addon) => {
                const checked = selectedAddonIds.includes(addon.id);
                return (
                  <label
                    key={addon.id}
                    className={`flex items-center justify-between gap-3 px-4 py-3 text-sm cursor-pointer transition-colors ${
                      checked ? 'bg-[#F4F2EC]' : 'bg-white hover:bg-[#FAF9F6]'
                    }`}
                  >
                    <span className="flex items-center gap-3 min-w-0">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleAddon(addon.id)}
                        className="w-4 h-4 accent-[#013B20]"
                      />
                      <span className="font-medium text-[#1E1915] truncate">{addon.name}</span>
                    </span>
                    <span className="font-mono text-xs font-semibold tabular-nums text-[#7D5324] shrink-0">
                      {addon.price === 0 ? 'Gratis' : `+${formatRupiah(addon.price)}`}
                    </span>
                  </label>
                );
              })}
            </div>
          </fieldset>

          {/* Notes */}
          <div>
            <label htmlFor="item-notes" className="block font-semibold text-sm text-[#013B20] mb-2">
              Catatan Pesanan (Opsional)
            </label>
            <textarea
              id="item-notes"
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Contoh: es sedikit, pisah gula aren, atau tulis nama di gelas"
              className="w-full px-3.5 py-2.5 text-sm border border-[#DDD5C8] bg-white text-[#1E1915] placeholder:text-[#8E8173]"
            />
          </div>
        </form>

        {/* Sticky Footer Bar: Quantity + Add to Cart */}
        <div className="shrink-0 bg-[#F4F2EC] border-t border-[#E2DBD0] px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center justify-between sm:justify-start gap-4">
            <span className="text-xs font-medium text-[#5A4636]">Jumlah</span>
            <div className="inline-flex items-center border border-[#CFC7B9] bg-white">
              <button
                type="button"
                aria-label="Kurangi jumlah"
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                className="w-10 h-10 flex items-center justify-center hover:bg-[#F4F2EC] text-[#013B20] cursor-pointer"
              >
                <Minus className="w-4 h-4" aria-hidden="true" />
              </button>
              <span className="w-10 text-center font-mono font-semibold text-sm tabular-nums text-[#013B20]">
                {qty}
              </span>
              <button
                type="button"
                aria-label="Tambah jumlah"
                onClick={() => setQty((q) => Math.min(25, q + 1))}
                className="w-10 h-10 flex items-center justify-center hover:bg-[#F4F2EC] text-[#013B20] cursor-pointer"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          <button
            type="submit"
            form="customize-form"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-3 bg-[#013B20] hover:bg-[#054D2B] text-white font-semibold text-sm px-6 py-3 transition-colors cursor-pointer"
          >
            <span>Tambah ke Keranjang</span>
            <span className="font-mono tabular-nums text-[#E8D5B8]">
              {formatRupiah(lineTotal)}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
