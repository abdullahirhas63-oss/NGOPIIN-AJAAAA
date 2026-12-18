import { useState } from 'react';
import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import type { CartItem, OrderTotals, OrderType } from '../types';
import {
  evaluatePromoCode,
  formatRupiah,
  getCartItemLineTotal,
  getCartItemUnitPrice,
} from '../utils/orderMath';

interface CartDrawerProps {
  open: boolean;
  items: CartItem[];
  orderType: OrderType;
  totals: OrderTotals;
  promoCode: string | null;
  onClose: () => void;
  onUpdateQty: (cartId: string, delta: number) => void;
  onRemoveItem: (cartId: string) => void;
  onApplyPromo: (code: string | null) => void;
  onChangeOrderType: (type: OrderType) => void;
  onProceedCheckout: () => void;
}

export function CartDrawer({
  open,
  items,
  orderType,
  totals,
  promoCode,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onApplyPromo,
  onChangeOrderType,
  onProceedCheckout,
}: CartDrawerProps) {
  const [promoInput, setPromoInput] = useState('');
  const [promoMessage, setPromoMessage] = useState<{ text: string; ok: boolean } | null>(null);

  if (!open) return null;

  const handleApplyPromo = (e: React.FormEvent) => {
    e.preventDefault();
    const res = evaluatePromoCode(promoInput, totals.subtotal);
    if (res.valid && res.code) {
      onApplyPromo(res.code);
      setPromoMessage({ text: res.message, ok: true });
      setPromoInput('');
    } else {
      setPromoMessage({ text: res.message, ok: false });
    }
  };

  const handleClearPromo = () => {
    onApplyPromo(null);
    setPromoMessage(null);
  };

  return (
    <div
      className="no-print fixed inset-0 z-50 flex justify-end bg-[#00170C]/75 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label="Keranjang belanja"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md h-full bg-white text-[#1E1915] flex flex-col shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-[#013B20] text-white px-5 py-4 flex items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-[#C28E4F]" aria-hidden="true" />
            <h2 className="font-display font-bold text-2xl leading-none">
              Keranjang ({totals.itemCount})
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup keranjang"
            className="w-9 h-9 flex items-center justify-center bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Order type switcher */}
        <div className="px-5 py-3 bg-[#F4F2EC] border-b border-[#E2DBD0] shrink-0">
          <div className="grid grid-cols-3 gap-1 bg-[#E5DFD3] p-1">
            {(
              [
                ['dine-in', 'Di Tempat'],
                ['takeaway', 'Bawa Pulang'],
                ['delivery', 'Delivery'],
              ] as const
            ).map(([id, label]) => {
              const active = orderType === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => onChangeOrderType(id)}
                  className={`py-1.5 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                    active
                      ? 'bg-[#013B20] text-white'
                      : 'text-[#4D4339] hover:text-[#013B20]'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Cart items */}
        <div className="flex-1 overflow-y-auto px-5 py-4">
          {items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12 space-y-3">
              <div className="w-16 h-16 bg-[#F4F2EC] flex items-center justify-center text-[#013B20]">
                <ShoppingBag className="w-7 h-7" aria-hidden="true" />
              </div>
              <p className="font-display font-bold text-2xl text-[#013B20]">
                Keranjang masih kosong
              </p>
              <p className="text-sm text-[#5A4636] max-w-[28ch]">
                Pilih menu kopi favoritmu dan atur level kepekatan dari Lv. 0 sampai Begadang Lv. 8.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="mt-2 bg-[#013B20] hover:bg-[#054D2B] text-white text-sm font-semibold px-5 py-2.5 transition-colors cursor-pointer"
              >
                Lihat Daftar Menu
              </button>
            </div>
          ) : (
            <ul className="divide-y divide-[#E8E3D9]" data-testid="cart-items-list">
              {items.map((item) => (
                <li key={item.cartId} className="py-4 first:pt-1">
                  <div className="flex items-start gap-3">
                    <div className="w-14 h-14 bg-[#F4F2EC] shrink-0 overflow-hidden">
                      <img
                        src={item.image}
                        alt={item.name}
                        className={`w-full h-full object-cover ${
                          item.circularCrop ? 'rounded-full scale-110' : ''
                        }`}
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="font-semibold text-sm text-[#013B20] leading-snug">
                          {item.name}
                        </h3>
                        <button
                          type="button"
                          onClick={() => onRemoveItem(item.cartId)}
                          aria-label={`Hapus ${item.name}`}
                          className="text-[#8E8173] hover:text-[#991B1B] p-1 shrink-0 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" aria-hidden="true" />
                        </button>
                      </div>

                      <div className="mt-1 space-y-0.5 text-xs text-[#5A4636]">
                        {item.mode === 'drink-level' && item.level !== undefined && (
                          <p className="font-medium text-[#7D5324]">
                            Level {item.level} ({item.levelLabel}) · {item.temperature} · {item.sugar}
                          </p>
                        )}
                        {item.mode === 'beans-roast' && (
                          <p className="font-medium text-[#7D5324]">
                            {item.roastLabel} · {item.grindLabel}
                          </p>
                        )}
                        {item.addons.length > 0 && (
                          <p>Tambahan: {item.addons.map((a) => a.name).join(', ')}</p>
                        )}
                        {item.notes && <p className="italic">Catatan: {item.notes}</p>}
                      </div>

                      <div className="mt-3 flex items-center justify-between gap-3">
                        <div className="inline-flex items-center border border-[#DDD5C8] bg-[#FAF9F6]">
                          <button
                            type="button"
                            onClick={() => onUpdateQty(item.cartId, -1)}
                            aria-label={`Kurangi jumlah ${item.name}`}
                            className="w-8 h-8 flex items-center justify-center hover:bg-[#EAE4D9] text-[#013B20] cursor-pointer"
                          >
                            <Minus className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                          <span className="w-8 text-center font-mono text-xs font-semibold tabular-nums">
                            {item.qty}
                          </span>
                          <button
                            type="button"
                            onClick={() => onUpdateQty(item.cartId, 1)}
                            aria-label={`Tambah jumlah ${item.name}`}
                            className="w-8 h-8 flex items-center justify-center hover:bg-[#EAE4D9] text-[#013B20] cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                        </div>

                        <div className="text-right">
                          <p className="font-mono text-sm font-semibold text-[#013B20] tabular-nums">
                            {formatRupiah(getCartItemLineTotal(item))}
                          </p>
                          {item.qty > 1 && (
                            <p className="font-mono text-[11px] text-[#6F6255] tabular-nums">
                              @{formatRupiah(getCartItemUnitPrice(item))}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Footer Totals & Checkout */}
        {items.length > 0 && (
          <div className="shrink-0 border-t border-[#E2DBD0] bg-[#FAF9F6] px-5 py-4 space-y-4">
            {/* Promo form */}
            <div>
              {promoCode ? (
                <div className="flex items-center justify-between gap-2 bg-[#013B20] text-white px-3 py-2 text-xs">
                  <span className="font-mono font-medium">
                    Promo aktif: {promoCode} (-{formatRupiah(totals.discountAmount)})
                  </span>
                  <button
                    type="button"
                    onClick={handleClearPromo}
                    className="underline text-[#E8D5B8] hover:text-white cursor-pointer"
                  >
                    Hapus
                  </button>
                </div>
              ) : (
                <form onSubmit={handleApplyPromo} className="flex gap-2">
                  <input
                    type="text"
                    value={promoInput}
                    onChange={(e) => setPromoInput(e.target.value)}
                    aria-label="Kode promo"
                    placeholder="Kode promo (NGOPIIN10)"
                    className="flex-1 min-w-0 px-3 py-2 text-xs bg-white border border-[#DDD5C8] text-[#1E1915] uppercase placeholder:normal-case"
                  />
                  <button
                    type="submit"
                    className="bg-[#A87539] hover:bg-[#7D5324] text-white text-xs font-semibold px-4 py-2 transition-colors whitespace-nowrap cursor-pointer"
                  >
                    Pakai
                  </button>
                </form>
              )}
              {promoMessage && (
                <p
                  className={`mt-1.5 text-xs ${
                    promoMessage.ok ? 'text-[#013B20]' : 'text-[#991B1B]'
                  }`}
                >
                  {promoMessage.text}
                </p>
              )}
            </div>

            {/* Summary math */}
            <dl className="space-y-1.5 text-sm">
              <div className="flex justify-between text-[#4D4339]">
                <dt>Subtotal</dt>
                <dd className="font-mono tabular-nums">{formatRupiah(totals.subtotal)}</dd>
              </div>
              {totals.discountAmount > 0 && (
                <div className="flex justify-between text-[#013B20] font-medium">
                  <dt>Diskon ({totals.discountCode})</dt>
                  <dd className="font-mono tabular-nums">-{formatRupiah(totals.discountAmount)}</dd>
                </div>
              )}
              <div className="flex justify-between text-[#4D4339]">
                <dt>PPN (10%)</dt>
                <dd className="font-mono tabular-nums">{formatRupiah(totals.taxAmount)}</dd>
              </div>
              {totals.deliveryFee > 0 && (
                <div className="flex justify-between text-[#4D4339]">
                  <dt>Ongkos Kirim</dt>
                  <dd className="font-mono tabular-nums">{formatRupiah(totals.deliveryFee)}</dd>
                </div>
              )}
              <div className="flex justify-between pt-2 border-t border-[#DDD5C8] font-bold text-base text-[#013B20]">
                <dt>Total Bayar</dt>
                <dd className="font-mono tabular-nums" data-testid="cart-grand-total">
                  {formatRupiah(totals.grandTotal)}
                </dd>
              </div>
            </dl>

            <button
              type="button"
              onClick={onProceedCheckout}
              className="w-full bg-[#013B20] hover:bg-[#054D2B] text-white font-bold text-sm py-3.5 transition-colors cursor-pointer"
            >
              Lanjut ke Pembayaran · {formatRupiah(totals.grandTotal)}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
