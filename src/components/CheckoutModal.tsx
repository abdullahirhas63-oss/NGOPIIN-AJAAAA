import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Check,
  Copy,
  CreditCard,
  Loader2,
  Printer,
  QrCode,
  Wallet,
  X,
} from 'lucide-react';
import type {
  OrderCustomer,
  OrderTotals,
  OrderType,
  PaymentMethodId,
  PaymentSelection,
} from '../types';
import {
  formatRupiah,
  getPaymentMethodInfo,
  validateCustomerForm,
} from '../utils/orderMath';
import { QrCodeSvg } from './QrCodeSvg';

interface CheckoutModalProps {
  open: boolean;
  orderType: OrderType;
  totals: OrderTotals;
  onChangeOrderType: (type: OrderType) => void;
  onClose: () => void;
  onCompletePayment: (
    customer: OrderCustomer,
    payment: PaymentSelection,
    autoPrint: boolean
  ) => void;
}

const PAYMENT_OPTIONS: {
  id: PaymentMethodId;
  group: 'qris' | 'va' | 'ewallet';
  name: string;
  subtitle: string;
}[] = [
  { id: 'qris', group: 'qris', name: 'QRIS Instan', subtitle: 'Semua bank & e-wallet' },
  { id: 'va-bca', group: 'va', name: 'BCA Virtual Account', subtitle: 'Verifikasi otomatis' },
  { id: 'va-mandiri', group: 'va', name: 'Mandiri Virtual Account', subtitle: 'Livin / ATM Mandiri' },
  { id: 'va-bri', group: 'va', name: 'BRI Virtual Account', subtitle: 'BRImo / ATM BRI' },
  { id: 'gopay', group: 'ewallet', name: 'GoPay', subtitle: 'Bayar instan via aplikasi' },
  { id: 'ovo', group: 'ewallet', name: 'OVO', subtitle: 'Push notifikasi cepat' },
  { id: 'dana', group: 'ewallet', name: 'DANA', subtitle: 'Bebas biaya admin' },
];

export function CheckoutModal({
  open,
  orderType,
  totals,
  onChangeOrderType,
  onClose,
  onCompletePayment,
}: CheckoutModalProps) {
  const [step, setStep] = useState<'details' | 'pay'>('details');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [tableNumber, setTableNumber] = useState('');
  const [address, setAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethodId>('qris');
  const [autoPrint, setAutoPrint] = useState(true);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [processing, setProcessing] = useState(false);
  const [copied, setCopied] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(900);

  useEffect(() => {
    if (!open) return;
    setStep('details');
    setErrors({});
    setProcessing(false);
    setCopied(false);
    setSecondsLeft(900);
  }, [open]);

  useEffect(() => {
    if (!open || step !== 'pay') return;
    const timer = window.setInterval(() => {
      setSecondsLeft((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [open, step]);

  if (!open) return null;

  const paymentInfo = getPaymentMethodInfo(paymentMethod);
  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');

  const handleContinueToPay = (e: React.FormEvent) => {
    e.preventDefault();
    const customer: OrderCustomer = {
      name: name.trim(),
      phone: phone.trim(),
      orderType,
      tableNumber: orderType === 'dine-in' ? tableNumber.trim() : undefined,
      address: orderType === 'delivery' ? address.trim() : undefined,
    };
    const formErrors = validateCustomerForm(customer);
    setErrors(formErrors);
    if (Object.keys(formErrors).length > 0) return;
    setStep('pay');
  };

  const handleCopyAccount = async () => {
    try {
      await navigator.clipboard.writeText(paymentInfo.accountInfo.replace(/[^0-9]/g, ''));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  const handleConfirmPayment = () => {
    setProcessing(true);
    window.setTimeout(() => {
      const customer: OrderCustomer = {
        name: name.trim(),
        phone: phone.trim(),
        orderType,
        tableNumber: orderType === 'dine-in' ? tableNumber.trim() : undefined,
        address: orderType === 'delivery' ? address.trim() : undefined,
      };
      onCompletePayment(
        customer,
        {
          method: paymentMethod,
          methodLabel: paymentInfo.label,
          accountInfo: paymentInfo.accountInfo,
        },
        autoPrint
      );
      setProcessing(false);
    }, 1100);
  };

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#00170C]/80 backdrop-blur-[2px] p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="checkout-modal-title"
    >
      <div className="w-full max-w-xl max-h-[92vh] bg-white text-[#1E1915] flex flex-col shadow-2xl overflow-hidden border border-[#E2DBD0]">
        {/* Header */}
        <div className="bg-[#013B20] text-white px-5 py-4 flex items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            {step === 'pay' && !processing && (
              <button
                type="button"
                onClick={() => setStep('details')}
                aria-label="Kembali ke data pemesan"
                className="w-8 h-8 flex items-center justify-center bg-white/10 hover:bg-white/20 text-white shrink-0 cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              </button>
            )}
            <div className="min-w-0">
              <p className="text-xs text-[#E8D5B8]">
                {step === 'details' ? 'Langkah 1 dari 2' : 'Langkah 2 dari 2 · Pembayaran Online'}
              </p>
              <h2
                id="checkout-modal-title"
                className="font-display font-bold text-2xl leading-tight truncate"
              >
                {step === 'details' ? 'Data Pemesan & Metode Bayar' : `Bayar ${paymentInfo.shortLabel}`}
              </h2>
            </div>
          </div>
          <button
            type="button"
            disabled={processing}
            onClick={onClose}
            aria-label="Tutup pembayaran"
            className="w-9 h-9 flex items-center justify-center bg-white/10 hover:bg-white/20 disabled:opacity-50 text-white shrink-0 cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Step 1: Details & Method Selection */}
        {step === 'details' ? (
          <form onSubmit={handleContinueToPay} noValidate className="overflow-y-auto flex-1 p-5 space-y-5">
            {/* Order type selector */}
            <fieldset>
              <legend className="text-xs font-semibold text-[#5A4636] mb-2">Tipe Pesanan</legend>
              <div className="grid grid-cols-3 gap-2">
                {(
                  [
                    ['dine-in', 'Makan di Tempat'],
                    ['takeaway', 'Bawa Pulang'],
                    ['delivery', 'Delivery'],
                  ] as const
                ).map(([id, label]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => onChangeOrderType(id)}
                    aria-pressed={orderType === id}
                    className={`py-2 px-2 text-xs font-semibold border transition-colors cursor-pointer ${
                      orderType === id
                        ? 'bg-[#013B20] text-white border-[#013B20]'
                        : 'bg-[#FAF9F6] text-[#3D2314] border-[#DDD5C8] hover:border-[#A87539]'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </fieldset>

            {/* Customer inputs */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="cust-name" className="block text-xs font-semibold text-[#013B20] mb-1.5">
                  Nama Pemesan *
                </label>
                <input
                  id="cust-name"
                  type="text"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (errors.name) setErrors((p) => ({ ...p, name: '' }));
                  }}
                  placeholder="Contoh: Budi Santoso"
                  aria-invalid={Boolean(errors.name)}
                  className={`w-full px-3 py-2.5 text-sm border bg-white ${
                    errors.name ? 'border-[#991B1B]' : 'border-[#CFC7B9]'
                  }`}
                />
                {errors.name && (
                  <p className="mt-1 text-xs text-[#991B1B]" role="alert">
                    {errors.name}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="cust-phone" className="block text-xs font-semibold text-[#013B20] mb-1.5">
                  No. WhatsApp / HP *
                </label>
                <input
                  id="cust-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => {
                    setPhone(e.target.value);
                    if (errors.phone) setErrors((p) => ({ ...p, phone: '' }));
                  }}
                  placeholder="081234567890"
                  aria-invalid={Boolean(errors.phone)}
                  className={`w-full px-3 py-2.5 text-sm border bg-white ${
                    errors.phone ? 'border-[#991B1B]' : 'border-[#CFC7B9]'
                  }`}
                />
                {errors.phone && (
                  <p className="mt-1 text-xs text-[#991B1B]" role="alert">
                    {errors.phone}
                  </p>
                )}
              </div>
            </div>

            {orderType === 'dine-in' && (
              <div>
                <label htmlFor="cust-table" className="block text-xs font-semibold text-[#013B20] mb-1.5">
                  Nomor Meja *
                </label>
                <input
                  id="cust-table"
                  type="text"
                  value={tableNumber}
                  onChange={(e) => {
                    setTableNumber(e.target.value);
                    if (errors.tableNumber) setErrors((p) => ({ ...p, tableNumber: '' }));
                  }}
                  placeholder="Contoh: 12"
                  aria-invalid={Boolean(errors.tableNumber)}
                  className={`w-full px-3 py-2.5 text-sm border bg-white ${
                    errors.tableNumber ? 'border-[#991B1B]' : 'border-[#CFC7B9]'
                  }`}
                />
                {errors.tableNumber && (
                  <p className="mt-1 text-xs text-[#991B1B]" role="alert">
                    {errors.tableNumber}
                  </p>
                )}
              </div>
            )}

            {orderType === 'delivery' && (
              <div>
                <label htmlFor="cust-address" className="block text-xs font-semibold text-[#013B20] mb-1.5">
                  Alamat Pengantaran Lengkap *
                </label>
                <textarea
                  id="cust-address"
                  rows={2}
                  value={address}
                  onChange={(e) => {
                    setAddress(e.target.value);
                    if (errors.address) setErrors((p) => ({ ...p, address: '' }));
                  }}
                  placeholder="Nama jalan, nomor rumah/kost, patokan..."
                  aria-invalid={Boolean(errors.address)}
                  className={`w-full px-3 py-2.5 text-sm border bg-white ${
                    errors.address ? 'border-[#991B1B]' : 'border-[#CFC7B9]'
                  }`}
                />
                {errors.address && (
                  <p className="mt-1 text-xs text-[#991B1B]" role="alert">
                    {errors.address}
                  </p>
                )}
              </div>
            )}

            {/* Payment Method */}
            <fieldset>
              <legend className="text-xs font-semibold text-[#013B20] mb-2.5">
                Pilih Pembayaran Online
              </legend>
              <div className="divide-y divide-[#E8E3D9] border border-[#DDD5C8]">
                {PAYMENT_OPTIONS.map((opt) => {
                  const selected = paymentMethod === opt.id;
                  const Icon =
                    opt.group === 'qris'
                      ? QrCode
                      : opt.group === 'va'
                        ? CreditCard
                        : Wallet;
                  return (
                    <label
                      key={opt.id}
                      className={`flex items-center justify-between gap-3 px-4 py-3 cursor-pointer transition-colors ${
                        selected ? 'bg-[#F4F2EC]' : 'bg-white hover:bg-[#FAF9F6]'
                      }`}
                    >
                      <span className="flex items-center gap-3 min-w-0">
                        <input
                          type="radio"
                          name="paymentMethod"
                          value={opt.id}
                          checked={selected}
                          onChange={() => setPaymentMethod(opt.id)}
                          className="accent-[#013B20]"
                        />
                        <Icon className="w-4 h-4 text-[#A87539] shrink-0" aria-hidden="true" />
                        <span className="min-w-0">
                          <span className="block text-sm font-semibold text-[#013B20] truncate">
                            {opt.name}
                          </span>
                          <span className="block text-xs text-[#6F6255] truncate">
                            {opt.subtitle}
                          </span>
                        </span>
                      </span>
                    </label>
                  );
                })}
              </div>
            </fieldset>

            {/* Auto-print receipt option */}
            <label className="flex items-start gap-3 bg-[#F4F2EC] px-4 py-3 cursor-pointer border border-[#E2DBD0]">
              <input
                type="checkbox"
                checked={autoPrint}
                onChange={(e) => setAutoPrint(e.target.checked)}
                className="mt-0.5 w-4 h-4 accent-[#013B20]"
              />
              <span className="text-xs leading-relaxed text-[#3D2314]">
                <span className="font-semibold text-[#013B20] inline-flex items-center gap-1.5">
                  <Printer className="w-3.5 h-3.5" aria-hidden="true" />
                  Cetak struk otomatis setelah pembayaran berhasil
                </span>
                <span className="block text-[#6F6255] mt-0.5">
                  Struk termal 80 mm akan langsung ditampilkan dan memicu dialog cetak browser.
                </span>
              </span>
            </label>

            <div className="pt-2 flex items-center justify-between gap-4 border-t border-[#E2DBD0]">
              <div>
                <p className="text-xs text-[#6F6255]">Total Tagihan</p>
                <p className="font-mono font-bold text-xl text-[#013B20] tabular-nums">
                  {formatRupiah(totals.grandTotal)}
                </p>
              </div>
              <button
                type="submit"
                className="bg-[#013B20] hover:bg-[#054D2B] text-white font-bold text-sm px-6 py-3 transition-colors cursor-pointer whitespace-nowrap"
              >
                Lanjut Bayar Online
              </button>
            </div>
          </form>
        ) : (
          /* Step 2: Online Payment Gateway Simulation */
          <div className="overflow-y-auto flex-1 p-5 space-y-5">
            <div className="bg-[#F4F2EC] px-4 py-3 flex items-center justify-between gap-3 border border-[#E2DBD0]">
              <div>
                <p className="text-xs text-[#6F6255]">Total Pembayaran</p>
                <p className="font-mono font-bold text-2xl text-[#013B20] tabular-nums">
                  {formatRupiah(totals.grandTotal)}
                </p>
              </div>
              <div className="text-right">
                <p className="text-xs text-[#6F6255]">Batas waktu</p>
                <p className="font-mono font-semibold text-base text-[#A87539] tabular-nums">
                  {mins}:{secs}
                </p>
              </div>
            </div>

            {paymentMethod === 'qris' ? (
              <div className="flex flex-col items-center text-center py-2 space-y-3">
                <p className="text-xs font-semibold text-[#013B20]">{paymentInfo.label}</p>
                <div className="p-3 bg-white border-2 border-[#013B20]">
                  <QrCodeSvg
                    value={`QRIS-NGOPIIN-${totals.grandTotal}-${name}`}
                    size={190}
                    label="Kode QRIS pembayaran NGOPIIN ajaa"
                  />
                </div>
                <p className="font-mono text-xs text-[#5A4636]">{paymentInfo.accountInfo}</p>
                <p className="text-xs text-[#6F6255] max-w-[38ch]">{paymentInfo.bankHint}</p>
              </div>
            ) : (
              <div className="bg-[#FAF9F6] border border-[#DDD5C8] p-4 space-y-3">
                <p className="text-sm font-semibold text-[#013B20]">{paymentInfo.label}</p>
                <div className="flex items-center justify-between gap-3 bg-white border border-[#CFC7B9] px-3.5 py-3">
                  <span className="font-mono font-semibold text-base text-[#013B20] tabular-nums truncate">
                    {paymentInfo.accountInfo}
                  </span>
                  <button
                    type="button"
                    onClick={handleCopyAccount}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#013B20] hover:text-[#A87539] shrink-0 cursor-pointer"
                  >
                    {copied ? (
                      <>
                        <Check className="w-4 h-4" aria-hidden="true" />
                        <span>Tersalin</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4" aria-hidden="true" />
                        <span>Salin</span>
                      </>
                    )}
                  </button>
                </div>
                <p className="text-xs text-[#5A4636]">{paymentInfo.bankHint}</p>
              </div>
            )}

            <p className="text-xs text-[#5A4636] bg-[#FAF9F6] border border-[#E8E3D9] px-3.5 py-2.5">
              Mode demo Vercel: tidak ada saldo sungguhan yang dipotong. Klik tombol di bawah untuk
              menyelesaikan simulasi pembayaran online dan mencetak struk.
            </p>

            <button
              type="button"
              disabled={processing}
              onClick={handleConfirmPayment}
              className="w-full inline-flex items-center justify-center gap-2 bg-[#A87539] hover:bg-[#7D5324] disabled:opacity-75 text-white font-bold text-sm py-3.5 transition-colors cursor-pointer"
            >
              {processing ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                  <span>Memverifikasi Pembayaran...</span>
                </>
              ) : (
                <span>Saya Sudah Bayar — Terbitkan Struk</span>
              )}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
