import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildCartSignature,
  calculateOrderTotals,
  DELIVERY_FEE,
  evaluatePromoCode,
  formatReceiptText,
  formatRupiah,
  generateOrderIdentifiers,
  getCartItemLineTotal,
  getCartItemUnitPrice,
  validateCustomerForm,
} from './orderMath';
import type { CartItem, CompletedOrder } from '../types';

const sampleDrink: CartItem = {
  cartId: 'c1',
  menuItemId: 'kopi-aren',
  name: 'Kopi Gula Aren Priangan',
  image: '/test.jpg',
  basePrice: 18000,
  qty: 2,
  mode: 'drink-level',
  level: 4,
  levelLabel: 'Nendang',
  levelExtraPrice: 4000,
  temperature: 'Es',
  sugar: 'Sedikit Manis (50%)',
  addons: [{ id: 'jahe', name: 'Sirup Jahe Pedas', price: 3000 }],
  notes: 'Es sedikit',
};

const sampleBeans: CartItem = {
  cartId: 'c2',
  menuItemId: 'biji-pangalengan',
  name: 'Biji Single Origin 200 g',
  image: '/test.jpg',
  basePrice: 75000,
  qty: 1,
  mode: 'beans-roast',
  roastLabel: 'Medium-Dark',
  roastExtraPrice: 0,
  grindLabel: 'Sedang (V60 / Pour Over)',
  addons: [],
  notes: '',
};

test('formatRupiah formats Indonesian currency without decimals', () => {
  assert.equal(formatRupiah(75000), 'Rp75.000');
  assert.equal(formatRupiah(0), 'Rp0');
  assert.equal(formatRupiah(18500.4), 'Rp18.500');
});

test('getCartItemUnitPrice and line total include level and addon surcharges', () => {
  assert.equal(getCartItemUnitPrice(sampleDrink), 25000);
  assert.equal(getCartItemLineTotal(sampleDrink), 50000);
  assert.equal(getCartItemUnitPrice(sampleBeans), 75000);
  assert.equal(getCartItemLineTotal(sampleBeans), 75000);
});

test('buildCartSignature differentiates levels and notes', () => {
  const sigA = buildCartSignature(sampleDrink);
  const sigB = buildCartSignature({ ...sampleDrink, level: 6 });
  const sigC = buildCartSignature({ ...sampleDrink, notes: 'ES SEDIKIT' });
  assert.notEqual(sigA, sigB);
  assert.equal(sigA, sigC);
});

test('evaluatePromoCode validates codes, minimum spend, and max cap', () => {
  assert.equal(evaluatePromoCode('', 50000).valid, false);
  assert.equal(evaluatePromoCode('INVALID', 50000).valid, false);
  assert.equal(evaluatePromoCode('NGOPIIN10', 10000).valid, false);

  const ok10 = evaluatePromoCode('ngopiin10', 100000);
  assert.equal(ok10.valid, true);
  assert.equal(ok10.discountAmount, 10000);

  const capped = evaluatePromoCode('NGOPIIN10', 500000);
  assert.equal(capped.discountAmount, 25000);

  const ok20 = evaluatePromoCode('PRIANGAN20', 100000);
  assert.equal(ok20.valid, true);
  assert.equal(ok20.discountAmount, 20000);
});

test('calculateOrderTotals computes subtotal, discount, PPN 10%, and delivery fee', () => {
  const dineIn = calculateOrderTotals([sampleDrink, sampleBeans], 'dine-in', 'NGOPIIN10');
  // subtotal = 50000 + 75000 = 125000
  // discount 10% = 12500
  // taxable = 112500
  // tax 10% = 11250
  // grandTotal = 123750
  assert.equal(dineIn.itemCount, 3);
  assert.equal(dineIn.subtotal, 125000);
  assert.equal(dineIn.discountAmount, 12500);
  assert.equal(dineIn.taxAmount, 11250);
  assert.equal(dineIn.deliveryFee, 0);
  assert.equal(dineIn.grandTotal, 123750);

  const delivery = calculateOrderTotals([sampleDrink], 'delivery', null);
  assert.equal(delivery.deliveryFee, DELIVERY_FEE);
  assert.equal(delivery.grandTotal, 50000 + 5000 + DELIVERY_FEE);
});

test('validateCustomerForm enforces required fields per order type', () => {
  const emptyDineIn = validateCustomerForm({
    name: '',
    phone: '123',
    orderType: 'dine-in',
    tableNumber: '',
  });
  assert.ok(emptyDineIn.name);
  assert.ok(emptyDineIn.phone);
  assert.ok(emptyDineIn.tableNumber);

  const validTakeaway = validateCustomerForm({
    name: 'Budi Santoso',
    phone: '081234567890',
    orderType: 'takeaway',
  });
  assert.deepEqual(validTakeaway, {});

  const invalidDelivery = validateCustomerForm({
    name: 'Budi Santoso',
    phone: '081234567890',
    orderType: 'delivery',
    address: 'Pendek',
  });
  assert.ok(invalidDelivery.address);
});

test('generateOrderIdentifiers builds predictable order, queue, and QR trace codes', () => {
  const ids = generateOrderIdentifiers(42, new Date('2026-12-18T10:00:00Z'));
  assert.equal(ids.orderNumber, 'NGP-261218-042');
  assert.equal(ids.queueNumber, 'A-42');
  assert.equal(ids.traceCode, 'PRG-2612-042K');
});

test('formatReceiptText outputs full thermal receipt content including level and LUNAS status', () => {
  const totals = calculateOrderTotals([sampleDrink], 'dine-in', 'NGOPIIN10');
  const order: CompletedOrder = {
    orderNumber: 'NGP-261218-001',
    queueNumber: 'A-01',
    createdAt: '2026-12-18T10:00:00Z',
    customer: {
      name: 'Dara Nurmala',
      phone: '081298765432',
      orderType: 'dine-in',
      tableNumber: '07',
    },
    payment: {
      method: 'qris',
      methodLabel: 'QRIS Instan',
      accountInfo: 'NMID: ID1026889900412',
    },
    items: [sampleDrink],
    totals,
    autoPrintTriggered: true,
    traceCode: 'PRG-2612-001K',
  };
  const txt = formatReceiptText(order);
  assert.match(txt, /NGOPIIN ajaa/);
  assert.match(txt, /NGP-261218-001/);
  assert.match(txt, /Level 4 \(Nendang\)/);
  assert.match(txt, /LUNAS/);
  assert.match(txt, /PRG-2612-001K/);
});
