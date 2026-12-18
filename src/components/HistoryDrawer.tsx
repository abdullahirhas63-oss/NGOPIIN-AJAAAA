import { Clock, Printer, Trash2, X } from 'lucide-react';
import type { CompletedOrder } from '../types';
import { formatRupiah } from '../utils/orderMath';

interface HistoryDrawerProps {
  open: boolean;
  orders: CompletedOrder[];
  onClose: () => void;
  onSelectOrder: (order: CompletedOrder) => void;
  onClearHistory: () => void;
}

export function HistoryDrawer({
  open,
  orders,
  onClose,
  onSelectOrder,
  onClearHistory,
}: HistoryDrawerProps) {
  if (!open) return null;

  return (
    <div
      className="no-print fixed inset-0 z-50 flex justify-end bg-[#00170C]/75 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label="Riwayat pesanan"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md h-full bg-white text-[#1E1915] flex flex-col shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="bg-[#013B20] text-white px-5 py-4 flex items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-2.5">
            <Clock className="w-5 h-5 text-[#C28E4F]" aria-hidden="true" />
            <h2 className="font-display font-bold text-2xl leading-none">
              Riwayat Pesanan ({orders.length})
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup riwayat pesanan"
            className="w-9 h-9 flex items-center justify-center bg-white/10 hover:bg-white/20 text-white cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4">
          {orders.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12 space-y-2">
              <Clock className="w-10 h-10 text-[#A87539]" aria-hidden="true" />
              <p className="font-display font-bold text-2xl text-[#013B20]">Belum ada pesanan</p>
              <p className="text-sm text-[#5A4636] max-w-[28ch]">
                Struk yang sudah lunas akan tersimpan di browser ini agar bisa dicetak ulang kapan saja.
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-[#E2DBD0]" data-testid="history-list">
              {orders.map((order) => {
                const dateStr = new Date(order.createdAt).toLocaleString('id-ID', {
                  dateStyle: 'medium',
                  timeStyle: 'short',
                });
                return (
                  <li key={order.orderNumber} className="py-4 first:pt-1 space-y-2">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="font-mono text-xs font-semibold text-[#013B20] tabular-nums">
                          {order.orderNumber} · Antrian {order.queueNumber}
                        </p>
                        <p className="text-xs text-[#6F6255] mt-0.5">
                          {order.customer.name} · {dateStr}
                        </p>
                      </div>
                      <span className="font-mono text-sm font-bold text-[#013B20] tabular-nums">
                        {formatRupiah(order.totals.grandTotal)}
                      </span>
                    </div>

                    <p className="text-xs text-[#4D4339] line-clamp-2">
                      {order.items
                        .map((i) =>
                          i.mode === 'drink-level' && i.level !== undefined
                            ? `${i.qty}x ${i.name} (Lv.${i.level})`
                            : `${i.qty}x ${i.name}`
                        )
                        .join(', ')}
                    </p>

                    <div className="flex items-center justify-between gap-2 pt-1">
                      <span className="text-[11px] font-medium text-[#7D5324]">
                        LUNAS · {order.payment.methodLabel.split(' (')[0]}
                      </span>
                      <button
                        type="button"
                        onClick={() => onSelectOrder(order)}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold bg-[#013B20] hover:bg-[#054D2B] text-white px-3 py-1.5 transition-colors cursor-pointer"
                      >
                        <Printer className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Lihat / Cetak Struk</span>
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {orders.length > 0 && (
          <div className="shrink-0 border-t border-[#E2DBD0] bg-[#FAF9F6] px-5 py-3 flex justify-end">
            <button
              type="button"
              onClick={onClearHistory}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#7D5324] hover:text-[#991B1B] cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Hapus Riwayat Lokal</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
