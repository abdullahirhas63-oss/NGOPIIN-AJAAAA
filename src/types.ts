export type OrderType = 'dine-in' | 'takeaway' | 'delivery';

export type MenuCategory = 'semua' | 'kopi' | 'biji' | 'non-kopi' | 'camilan';

export type CustomizationMode = 'drink-level' | 'beans-roast' | 'snack';

export type Temperature = 'Es' | 'Panas';

export type SugarLevel = 'Normal (100%)' | 'Sedikit Manis (50%)' | 'Tanpa Gula (0%)';

export type PaymentMethodId = 'qris' | 'va-bca' | 'va-mandiri' | 'va-bri' | 'gopay' | 'ovo' | 'dana';

export interface CoffeeLevelOption {
  level: number;
  label: string;
  tagline: string;
  detail: string;
  extraPrice: number;
  /** Visual heat/intensity bar count out of 5 */
  strength: number;
}

export interface RoastOption {
  id: string;
  label: string;
  detail: string;
  extraPrice: number;
}

export interface GrindOption {
  id: string;
  label: string;
  detail: string;
}

export interface AddonOption {
  id: string;
  name: string;
  price: number;
}

export interface MenuItem {
  id: string;
  name: string;
  category: Exclude<MenuCategory, 'semua'>;
  categoryLabel: string;
  price: number;
  description: string;
  originNote?: string;
  image: string;
  /** Round crop framing for circular extracted PDF coffee cups */
  circularCrop?: boolean;
  /** Dark surface alternating style inspired by the PDF deck */
  accentTone?: 'light' | 'forest';
  mode: CustomizationMode;
  availableTemps?: Temperature[];
  defaultTemp?: Temperature;
  farmerName?: string;
  harvestRegion?: string;
  highlightLabel?: string;
  /** Asal kebun, tingkat sangrai, dan nada rasa (Tabel 2.3a makalah) */
  flavorProfile?: string;
  /** Konsep dan peruntukan produk (Tabel 2.3a makalah) */
  suitableFor?: string;
  /** Tingkat sangrai bawaan produk (id dari ROAST_OPTIONS) */
  defaultRoastId?: string;
  /** Sembunyikan pilihan gilingan (mis. drip bag yang sudah berupa sachet) */
  noGrind?: boolean;
}

export interface CartItem {
  cartId: string;
  menuItemId: string;
  name: string;
  image: string;
  circularCrop?: boolean;
  basePrice: number;
  qty: number;
  mode: CustomizationMode;
  // Drink-level options (Gacoan-style)
  level?: number;
  levelLabel?: string;
  levelExtraPrice?: number;
  temperature?: Temperature;
  sugar?: SugarLevel;
  // Beans/roast options
  roastLabel?: string;
  roastExtraPrice?: number;
  grindLabel?: string;
  // Shared extras
  addons: AddonOption[];
  notes: string;
  farmerName?: string;
  harvestRegion?: string;
}

export interface OrderCustomer {
  name: string;
  phone: string;
  orderType: OrderType;
  tableNumber?: string;
  address?: string;
}

export interface PaymentSelection {
  method: PaymentMethodId;
  methodLabel: string;
  accountInfo: string;
}

export interface OrderTotals {
  itemCount: number;
  subtotal: number;
  discountCode: string | null;
  discountAmount: number;
  taxableAmount: number;
  taxAmount: number;
  deliveryFee: number;
  grandTotal: number;
}

export interface CompletedOrder {
  orderNumber: string;
  queueNumber: string;
  createdAt: string;
  customer: OrderCustomer;
  payment: PaymentSelection;
  items: CartItem[];
  totals: OrderTotals;
  autoPrintTriggered: boolean;
  traceCode: string;
}
