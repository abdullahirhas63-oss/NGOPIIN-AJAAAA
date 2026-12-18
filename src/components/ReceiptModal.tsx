import { useEffect, useRef } from 'react';
import { CheckCircle2, Download, Printer, X } from 'lucide-react';
import type { CompletedOrder } from '../types';
import {
  formatReceiptText,
  formatRupiah,
  getCartItemLineTotal,
  getCartItemUnitPrice,
} from '../utils/orderMath';
import { QrCodeSvg } from './QrCodeSvg';

interface ReceiptModalProps {
  order: CompletedOrder | null;
  triggerAutoPrint: boolean;
  onAutoPrintConsumed: () => void;
  onClose: () => void;
}

export function ReceiptModal({
  order,
  triggerAutoPrint,
  onAutoPrintConsumed,
  onClose,
}: ReceiptModalProps) {
  const printedOrderRef = useRef<string | null>(null);
  const onAutoPrintConsumedRef = useRef(onAutoPrintConsumed);
  const printTimerRef = useRef<number | null>(null);

  useEffect(() => {
    onAutoPrintConsumedRef.current = onAutoPrintConsumed;
  }, [onAutoPrintConsumed]);

  useEffect(() => {
    return () => {
      if (printTimerRef.current !== null) {
        window.clearTimeout(printTimerRef.current);
        printTimerRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    if (!order) {
      if (printTimerRef.current !== null) {
        window.clearTimeout(printTimerRef.current);
        printTimerRef.current = null;
      }
      return;
    }
    if (!triggerAutoPrint) return;
    if (printedOrderRef.current === order.orderNumber) return;

    printedOrderRef.current = order.orderNumber;

    // Small delay so the receipt DOM finishes painting before opening print preview
    printTimerRef.current = window.setTimeout(() => {
      printTimerRef.current = null;
      try {
        window.print();
      } catch {
        // Ignore if environment blocks programmatic print dialog
      } finally {
        onAutoPrintConsumedRef.current();
      }
    }, 450);
  }, [order, triggerAutoPrint]);

  if (!order) return null;

  const orderTypeLabel =
    order.customer.orderType === 'dine-in'
      ? `Makan di Tempat (Meja ${order.customer.tableNumber ?? '-'})`
      : order.customer.orderType === 'takeaway'
        ? 'Bawa Pulang (Takeaway)'
        : 'Kirim / Delivery';

  const formattedDate = new Date(order.createdAt).toLocaleString('id-ID', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });

  const handleDownloadTxt = () => {
    const content = formatReceiptText(order);
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `struk-${order.orderNumber}.txt`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div
      className="print-only-container fixed inset-0 z-50 flex items-center justify-center bg-[#00170C]/85 backdrop-blur-[2px] p-3 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="receipt-modal-title"
    >
      <div className="print-receipt-shell w-full max-w-md max-h-[94vh] flex flex-col bg-[#013B20] border border-white/15 shadow-2xl overflow-hidden">
        {/* Confirmation header (always visible, hidden in print) */}
        <div className="no-print bg-[#013B20] border-b border-white/15 text-white px-4 py-3 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <CheckCircle2 className="w-5 h-5 text-[#C28E4F] shrink-0" aria-hidden="true" />
            <div className="min-w-0">
              <p id="receipt-modal-title" className="text-sm font-bold leading-tight">
                Pembayaran Berhasil — LUNAS
              </p>
              <p className="text-xs text-white/75 truncate">
                {order.autoPrintTriggered
                  ? 'Struk termal siap & dialog cetak dipicu otomatis.'
                  : 'Struk termal siap dicetak atau diunduh.'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup struk"
            className="w-8 h-8 flex items-center justify-center bg-white/10 hover:bg-white/20 text-white shrink-0 cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {/* Scrollable Thermal Receipt Paper (80mm print target) */}
        <div className="print-receipt-scroll flex-1 overflow-y-auto bg-[#002312] p-3 sm:p-4">
          <div className="relative drop-shadow-xl">
            <div className="receipt-edge-top h-2.5 w-full no-print" aria-hidden="true" />
            <div className="print-receipt bg-white text-[#141414] font-mono text-xs px-5 py-4">
            {/* Store Header */}
            <div className="text-center pb-3 border-b border-dashed border-[#8E8E8E]">
              <p className="font-display font-extrabold text-3xl tracking-tight leading-none text-[#013B20]">
                NGOPIIN <span className="font-script font-bold text-[#A87539]">ajaa</span>
              </p>
              <p className="mt-1 text-[11px] text-[#333333]">Kopi Spesialti Priangan · Bandung</p>
              <p className="text-[10px] text-[#555555]">Jl. Turangga No. 43, Bandung 40263</p>
            </div>

            {/* Big Queue Number (like Gacoan calling number) */}
            <div className="py-3 text-center border-b border-dashed border-[#8E8E8E]">
              <p className="text-[10px] uppercase tracking-widest text-[#555555]">
                Nomor Antrian
              </p>
              <p
                className="font-display font-extrabold text-5xl leading-none text-[#013B20] tabular-nums mt-1"
                data-testid="receipt-queue-number"
              >
                {order.queueNumber}
              </p>
              <p className="mt-1 text-[11px] font-semibold text-[#141414]">{orderTypeLabel}</p>
            </div>

            {/* Metadata */}
            <dl className="py-3 space-y-1 text-[11px] border-b border-dashed border-[#8E8E8E]">
              <div className="flex justify-between gap-2">
                <dt className="text-[#555555]">No. Order</dt>
                <dd className="font-semibold tabular-nums">{order.orderNumber}</dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-[#555555]">Waktu</dt>
                <dd className="tabular-nums">{formattedDate}</dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-[#555555]">Pemesan</dt>
                <dd className="font-semibold truncate">{order.customer.name}</dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-[#555555]">No. HP</dt>
                <dd className="tabular-nums">{order.customer.phone}</dd>
              </div>
              {order.customer.orderType === 'delivery' && order.customer.address && (
                <div className="flex justify-between gap-2">
                  <dt className="text-[#555555] shrink-0">Alamat</dt>
                  <dd className="text-right">{order.customer.address}</dd>
                </div>
              )}
            </dl>

            {/* Line Items */}
            <div className="py-3 space-y-2.5 border-b border-dashed border-[#8E8E8E]">
              {order.items.map((item) => (
                <div key={item.cartId} className="space-y-0.5">
                  <div className="flex justify-between gap-2 font-semibold text-[#141414]">
                    <span>
                      {item.qty}x {item.name}
                    </span>
                    <span className="tabular-nums shrink-0">
                      {formatRupiah(getCartItemLineTotal(item))}
                    </span>
                  </div>
                  <div className="pl-4 text-[10px] text-[#444444] space-y-0.5">
                    {item.mode === 'drink-level' && item.level !== undefined && (
                      <p>
                        Level {item.level} ({item.levelLabel}) · {item.temperature} · {item.sugar}
                      </p>
                    )}
                    {item.mode === 'beans-roast' && (
                      <p>
                        {item.roastLabel} · {item.grindLabel}
                      </p>
                    )}
                    {item.addons.length > 0 && (
                      <p>+ {item.addons.map((a) => a.name).join(', ')}</p>
                    )}
                    {item.notes && <p>Catatan: {item.notes}</p>}
                    <p className="tabular-nums text-[#666666]">
                      @{formatRupiah(getCartItemUnitPrice(item))} × {item.qty}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            {/* Totals */}
            <dl className="py-3 space-y-1 text-[11px] border-b border-dashed border-[#8E8E8E]">
              <div className="flex justify-between">
                <dt>Subtotal</dt>
                <dd className="tabular-nums">{formatRupiah(order.totals.subtotal)}</dd>
              </div>
              {order.totals.discountAmount > 0 && (
                <div className="flex justify-between">
                  <dt>Promo {order.totals.discountCode}</dt>
                  <dd className="tabular-nums">-{formatRupiah(order.totals.discountAmount)}</dd>
                </div>
              )}
              <div className="flex justify-between">
                <dt>PPN (10%)</dt>
                <dd className="tabular-nums">{formatRupiah(order.totals.taxAmount)}</dd>
              </div>
              {order.totals.deliveryFee > 0 && (
                <div className="flex justify-between">
                  <dt>Ongkir</dt>
                  <dd className="tabular-nums">{formatRupiah(order.totals.deliveryFee)}</dd>
                </div>
              )}
              <div className="flex justify-between pt-1.5 border-t border-dashed border-[#8E8E8E] font-bold text-sm text-[#013B20]">
                <dt>TOTAL</dt>
                <dd className="tabular-nums">{formatRupiah(order.totals.grandTotal)}</dd>
              </div>
              <div className="flex justify-between pt-1 text-[10px]">
                <dt>Metode Bayar</dt>
                <dd className="font-semibold text-right">{order.payment.methodLabel}</dd>
              </div>
              <div className="flex justify-between text-[10px]">
                <dt>Status</dt>
                <dd className="font-bold text-[#013B20]">LUNAS (DEMO)</dd>
              </div>
            </dl>

            {/* QR Traceability section (matching PDF Slide 7, 11, 16) */}
            <div className="pt-4 flex flex-col items-center text-center space-y-2">
              <QrCodeSvg
                value={`https://ngopiin-ajaa.vercel.app/trace/${order.traceCode}`}
                size={96}
                label="QR Kisah Petani Priangan"
              />
              <p className="text-[10px] font-semibold text-[#013B20]">
                Scan QR · Kode Batch {order.traceCode}
              </p>
              <p className="text-[10px] text-[#555555] leading-snug max-w-[26ch]">
                Kenali petani Priangan, tanggal sangrai segar, dan panduan seduh kopimu.
              </p>
              <p className="pt-2 text-[10px] text-[#444444]">
                Terima kasih sudah memesan · #NgopiinAja
              </p>
            </div>
            </div>
            <div className="receipt-edge-bottom h-2.5 w-full no-print" aria-hidden="true" />
          </div>
        </div>

        {/* Pinned action buttons (always visible, hidden in print) */}
        <div className="no-print shrink-0 bg-[#013B20] border-t border-white/15 p-3 sm:p-4 grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center justify-center gap-2 bg-[#A87539] hover:bg-[#C28E4F] text-white font-semibold text-sm py-2.5 transition-colors cursor-pointer"
          >
            <Printer className="w-4 h-4" aria-hidden="true" />
            <span>Cetak Struk</span>
          </button>
          <button
            type="button"
            onClick={handleDownloadTxt}
            className="inline-flex items-center justify-center gap-2 bg-white hover:bg-[#F4F2EC] text-[#013B20] font-semibold text-sm py-2.5 transition-colors cursor-pointer"
          >
            <Download className="w-4 h-4" aria-hidden="true" />
            <span>Unduh (.txt)</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            className="col-span-2 bg-[#002312] hover:bg-[#054D2B] border border-white/15 text-white font-semibold text-sm py-2.5 transition-colors cursor-pointer"
          >
            Selesai &amp; Buat Pesanan Baru
          </button>
        </div>
      </div>
    </div>
  );
}
