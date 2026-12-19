export type Locale = "en" | "ar" | "fr";
export type L10n = Record<Locale, string>;

export type Category = {
  id: string;
  slug: string;
  name: L10n;
  desc: L10n;
  image: string;
};

export type Product = {
  id: string;
  slug: string;
  name: L10n;
  tagline: L10n;
  desc: L10n;
  notes: { top: L10n; heart: L10n; base: L10n };
  price: number;
  compareAt: number | null;
  category: string;
  family: string;
  concentration: string;
  size: string;
  sizeMl: number;
  image: string;
  gallery: string[];
  stock: number;
  rating: number;
  reviewCount: number;
  badges: string[];
  dealEndsAt: string | null;
  sku: string;
  longevity: string;
  sillage: string;
  madeIn: string;
  createdAt: string;
  active: boolean;
};

export type Review = {
  id: string;
  productId: string;
  author: string;
  rating: number;
  date: string;
  text: L10n;
};

export type User = {
  id: string;
  name: string;
  email: string;
  phone: string;
  passwordHash: string;
  role: "admin" | "customer";
  createdAt: string;
};

export type Address = {
  id: string;
  userId: string;
  label: string;
  city: string;
  line: string;
  phone: string;
  isDefault: boolean;
};

export type OrderItem = {
  productId: string;
  slug: string;
  name: L10n;
  image: string;
  size: string;
  price: number;
  qty: number;
};

export type OrderStatus = "pending" | "paid" | "shipped" | "delivered" | "cancelled";

export type PaymentMethod = "cod" | "card" | "paypal" | "rib";

export type Order = {
  id: string;
  number: string;
  userId: string | null;
  customer: { name: string; email: string; phone: string };
  address: { city: string; line: string; note: string };
  items: OrderItem[];
  subtotal: number;
  discount: number;
  coupon: string | null;
  shipping: number;
  total: number;
  payment: PaymentMethod;
  status: OrderStatus;
  createdAt: string;
  locale: Locale;
};

export type Coupon = {
  code: string;
  percent: number;
  minSubtotal: number;
  active: boolean;
};

export type Message = {
  id: string;
  name: string;
  email: string;
  subject: string;
  body: string;
  createdAt: string;
};

export type TableMap = {
  products: Product;
  categories: Category;
  reviews: Review;
  users: User;
  addresses: Address;
  orders: Order;
  coupons: Coupon;
  messages: Message;
};

export type TableName = keyof TableMap;
