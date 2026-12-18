import type {
  CartItem,
  CompletedOrder,
  OrderCustomer,
  OrderTotals,
  OrderType,
  PaymentMethodId,
} from '../types';

export const TAX_RATE = 0.1; // PPN 10%
export const DELIVERY_FEE = 10000;

export interface PromoDefinition {
  code: string;
  label: string;
  discountPercent: number;
  maxDiscount: number;
  minSubtotal: number;
}

export const PROMO_CODES: PromoDefinition[] = [
  {
    code: 'NGOPIIN10',
    label: 'Diskon 10% (maks. Rp25.000)',
    discountPercent: 10,
    maxDiscount: 25000,
    minSubtotal: 20000,
  },
  {
    code: 'PRIANGAN20',
    label: 'Diskon 20% khusus kopi (min. Rp50.000)',
    discountPercent: 20,
    maxDiscount: 40000,
    minSubtotal: 50000,
  },
];

export function formatRupiah(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.round(amount) : 0;
  return `Rp${safe.toLocaleString('id-ID')}`;
}

export function getCartItemUnitPrice(item: CartItem): number {
  const levelExtra = item.levelExtraPrice ?? 0;
  const roastExtra = item.roastExtraPrice ?? 0;
  const addonsTotal = item.addons.reduce((sum, addon) => sum + addon.price, 0);
  return item.basePrice + levelExtra + roastExtra + addonsTotal;
}

export function getCartItemLineTotal(item: CartItem): number {
  return getCartItemUnitPrice(item) * Math.max(0, item.qty);
}

export function buildCartSignature(item: Omit<CartItem, 'cartId' | 'qty'>): string {
  const addonIds = item.addons
    .map((a) => a.id)
    .sort()
    .join(',');
  return [
    item.menuItemId,
    item.level ?? '',
    item.temperature ?? '',
    item.sugar ?? '',
    item.roastLabel ?? '',
    item.grindLabel ?? '',
    addonIds,
    item.notes.trim().toLowerCase(),
  ].join('|');
}

export function evaluatePromoCode(
  rawCode: string,
  subtotal: number
): { valid: boolean; code: string | null; discountAmount: number; message: string } {
  const normalized = rawCode.trim().toUpperCase();
  if (!normalized) {
    return { valid: false, code: null, discountAmount: 0, message: 'Masukkan kode promo terlebih dahulu.' };
  }
  const promo = PROMO_CODES.find((p) => p.code === normalized);
  if (!promo) {
    return {
      valid: false,
      code: null,
      discountAmount: 0,
      message: 'Kode promo tidak ditemukan. Coba NGOPIIN10 atau PRIANGAN20.',
    };
  }
  if (subtotal < promo.minSubtotal) {
    return {
      valid: false,
      code: null,
      discountAmount: 0,
      message: `Minimal belanja ${formatRupiah(promo.minSubtotal)} untuk kode ${promo.code}.`,
    };
  }
  const rawDiscount = Math.round((subtotal * promo.discountPercent) / 100);
  const discountAmount = Math.min(rawDiscount, promo.maxDiscount);
  return {
    valid: true,
    code: promo.code,
    discountAmount,
    message: `Promo ${promo.code} berhasil diterapkan (${promo.label}).`,
  };
}

export function calculateOrderTotals(
  items: CartItem[],
  orderType: OrderType,
  promoCode: string | null
): OrderTotals {
  const itemCount = items.reduce((sum, item) => sum + item.qty, 0);
  const subtotal = items.reduce((sum, item) => sum + getCartItemLineTotal(item), 0);

  let discountCode: string | null = null;
  let discountAmount = 0;

  if (promoCode && subtotal > 0) {
    const promoResult = evaluatePromoCode(promoCode, subtotal);
    if (promoResult.valid) {
      discountCode = promoResult.code;
      discountAmount = promoResult.discountAmount;
    }
  }

  const taxableAmount = Math.max(0, subtotal - discountAmount);
  const taxAmount = Math.round(taxableAmount * TAX_RATE);
  const deliveryFee = orderType === 'delivery' && subtotal > 0 ? DELIVERY_FEE : 0;
  const grandTotal = taxableAmount + taxAmount + deliveryFee;

  return {
    itemCount,
    subtotal,
    discountCode,
    discountAmount,
    taxableAmount,
    taxAmount,
    deliveryFee,
    grandTotal,
  };
}

export function validateCustomerForm(customer: OrderCustomer): Record<string, string> {
  const errors: Record<string, string> = {};
  if (!customer.name.trim() || customer.name.trim().length < 2) {
    errors.name = 'Nama pemesan wajib diisi (minimal 2 karakter).';
  }
  const cleanedPhone = customer.phone.replace(/\D/g, '');
  if (cleanedPhone.length < 9 || cleanedPhone.length > 15) {
    errors.phone = 'Nomor WhatsApp/HP tidak valid (9–15 digit).';
  }
  if (customer.orderType === 'dine-in') {
    const table = (customer.tableNumber ?? '').trim();
    if (!table) {
      errors.tableNumber = 'Nomor meja wajib diisi untuk makan di tempat.';
    }
  }
  if (customer.orderType === 'delivery') {
    const addr = (customer.address ?? '').trim();
    if (addr.length < 8) {
      errors.address = 'Alamat lengkap pengantaran wajib diisi.';
    }
  }
  return errors;
}

export function generateOrderIdentifiers(sequence: number, now: Date = new Date()): {
  orderNumber: string;
  queueNumber: string;
  traceCode: string;
} {
  const yy = String(now.getFullYear()).slice(-2);
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  const seqPad = String(Math.max(1, sequence)).padStart(3, '0');
  const queueNum = ((Math.max(1, sequence) - 1) % 99) + 1;
  return {
    orderNumber: `NGP-${yy}${mm}${dd}-${seqPad}`,
    queueNumber: `A-${String(queueNum).padStart(2, '0')}`,
    traceCode: `PRG-${yy}${mm}-${seqPad}K`,
  };
}

export function getPaymentMethodInfo(method: PaymentMethodId): {
  label: string;
  shortLabel: string;
  accountInfo: string;
  bankHint: string;
} {
  switch (method) {
    case 'qris':
      return {
        label: 'QRIS Instan (Semua E-Wallet & Mobile Banking)',
        shortLabel: 'QRIS',
        accountInfo: 'NMID: ID1026889900412 · NGOPIIN ajaa Bandung',
        bankHint: 'Scan menggunakan GoPay, OVO, DANA, ShopeePay, BCA Mobile, Livin, atau BRImo.',
      };
    case 'va-bca':
      return {
        label: 'BCA Virtual Account',
        shortLabel: 'BCA VA',
        accountInfo: '88019 0812 3456 7890',
        bankHint: 'Transfer sesuai nominal tepat melalui m-BCA atau ATM BCA.',
      };
    case 'va-mandiri':
      return {
        label: 'Mandiri Virtual Account',
        shortLabel: 'Mandiri VA',
        accountInfo: '89508 0812 3456 7890',
        bankHint: 'Pilih menu Bayar > Multipayment di Livin by Mandiri.',
      };
    case 'va-bri':
      return {
        label: 'BRI Virtual Account (BRIVA)',
        shortLabel: 'BRIVA',
        accountInfo: '12889 0812 3456 7890',
        bankHint: 'Masukkan kode BRIVA melalui aplikasi BRImo.',
      };
    case 'gopay':
      return {
        label: 'GoPay Instan',
        shortLabel: 'GoPay',
        accountInfo: '0812-3456-7890 · a.n. NGOPIIN ajaa',
        bankHint: 'Konfirmasi tagihan langsung dari aplikasi Gojek.',
      };
    case 'ovo':
      return {
        label: 'OVO Cash',
        shortLabel: 'OVO',
        accountInfo: '0812-3456-7890 · a.n. NGOPIIN ajaa',
        bankHint: 'Cek notifikasi push pada aplikasi OVO Anda.',
      };
    case 'dana':
      return {
        label: 'DANA Dompet Digital',
        shortLabel: 'DANA',
        accountInfo: '0812-3456-7890 · a.n. NGOPIIN ajaa',
        bankHint: 'Bayar cepat tanpa biaya admin tambahan.',
      };
  }
}

export function formatReceiptText(order: CompletedOrder): string {
  const line = '--------------------------------';
  const orderTypeLabel =
    order.customer.orderType === 'dine-in'
      ? `Makan di Tempat (Meja ${order.customer.tableNumber ?? '-'})`
      : order.customer.orderType === 'takeaway'
        ? 'Bawa Pulang (Takeaway)'
        : 'Kirim / Delivery';

  const dateStr = new Date(order.createdAt).toLocaleString('id-ID', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });

  const rows: string[] = [
    '          NGOPIIN ajaa          ',
    '  Kopi Spesialti Priangan, Bdg  ',
    'Jl. Turangga No. 43, Bandung    ',
    line,
    `No. Order : ${order.orderNumber}`,
    `Antrian   : ${order.queueNumber}`,
    `Waktu     : ${dateStr}`,
    `Tipe      : ${orderTypeLabel}`,
    `Pemesan   : ${order.customer.name}`,
    `No. HP    : ${order.customer.phone}`,
  ];

  if (order.customer.orderType === 'delivery' && order.customer.address) {
    rows.push(`Alamat    : ${order.customer.address}`);
  }

  rows.push(line);

  for (const item of order.items) {
    const lineTotal = getCartItemLineTotal(item);
    rows.push(`${item.qty}x ${item.name}`);
    if (item.mode === 'drink-level' && item.level !== undefined) {
      rows.push(`   Level ${item.level} (${item.levelLabel ?? ''}) · ${item.temperature ?? 'Es'}`);
      if (item.sugar) rows.push(`   Gula: ${item.sugar}`);
    } else if (item.mode === 'beans-roast') {
      if (item.roastLabel) rows.push(`   Sangrai: ${item.roastLabel}`);
      if (item.grindLabel) rows.push(`   Gilingan: ${item.grindLabel}`);
    }
    if (item.addons.length > 0) {
      rows.push(`   + ${item.addons.map((a) => a.name).join(', ')}`);
    }
    if (item.notes.trim()) {
      rows.push(`   Catatan: ${item.notes.trim()}`);
    }
    rows.push(`   ${formatRupiah(getCartItemUnitPrice(item))} x ${item.qty} = ${formatRupiah(lineTotal)}`);
  }

  rows.push(line);
  rows.push(`Subtotal  : ${formatRupiah(order.totals.subtotal)}`);
  if (order.totals.discountAmount > 0 && order.totals.discountCode) {
    rows.push(`Promo ${order.totals.discountCode}: -${formatRupiah(order.totals.discountAmount)}`);
  }
  rows.push(`PPN (10%) : ${formatRupiah(order.totals.taxAmount)}`);
  if (order.totals.deliveryFee > 0) {
    rows.push(`Ongkir    : ${formatRupiah(order.totals.deliveryFee)}`);
  }
  rows.push(`TOTAL     : ${formatRupiah(order.totals.grandTotal)}`);
  rows.push(line);
  rows.push(`Bayar     : ${order.payment.methodLabel}`);
  rows.push('Status    : LUNAS (DEMO)');
  rows.push(`Kode QR   : ${order.traceCode}`);
  rows.push(line);
  rows.push('  Ngopiin Aja, Kenal Petaninya  ');
  rows.push('    Terima kasih! #NgopiinAja   ');
  return rows.join('\n');
}
