export interface CafeInfo {
  name: string;
  subtitle: string;
  tagline: string;
  location: string;
  phone: string;
  whatsappNumber: string; // digits with country code, e.g. 919914994135
  hours: string;
  instagram: string;
  gstPercent: number;
  currency: string;
  tableCount: number;
}

export interface MenuVariant {
  label: string;
  price: number;
}

export interface MenuAddOn {
  label: string;
  price: number;
}

export interface MenuItem {
  id: string;
  name: string;
  description: string;
  category: string;
  group: string; // e.g., "Coffee & Tea", "Shakes, Burgers & More", "Pizza, Pasta & Comfort", "Bites & Sweets"
  price: number; // base price (or first variant price)
  variants?: MenuVariant[];
  addOns?: MenuAddOn[];
  optionLabel?: string; // e.g., "Choose your pasta"
  options?: string[]; // e.g., ["Spaghetti", "Farfalle", "Penne", "Mix"]
  isVeg: boolean;
  isSignature?: boolean;
  isAvailable: boolean;
  image?: string;
}

export interface CartItem {
  cartKey: string;
  itemId: string;
  name: string;
  category: string;
  variantLabel?: string;
  selectedOption?: string;
  selectedAddOns: MenuAddOn[];
  unitPrice: number;
  qty: number;
}

export interface CafeOrder {
  id: string;
  createdAt: string;
  tableNumber: string;
  customerName: string;
  customerPhone: string;
  notes: string;
  items: CartItem[];
  subtotal: number;
  gstPercent: number;
  gstAmount: number;
  total: number;
  status: 'Sent to WhatsApp' | 'Preparing' | 'Served';
  whatsappUrl: string;
}

export interface ParkingRecord {
  id: string;
  vehicleNumber: string;
  mobileNumber: string;
  ownerName: string;
  vehicleType: 'Car' | 'SUV' | 'Bike / EV';
  slotNumber: string;
  tableNumber: string;
  notes: string;
  photoDataUrl?: string;
  createdAt: string;
  status: 'Parked' | 'Requested' | 'Released';
}

export type AppView = 'menu' | 'parking' | 'qr' | 'admin';
