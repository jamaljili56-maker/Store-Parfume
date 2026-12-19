export type PlaceOrderInput = {
  name: string;
  email: string;
  phone: string;
  city: string;
  address: string;
  note: string;
  payment: "cod" | "card" | "paypal" | "rib";
  coupon: string | null;
  items: { id: string; qty: number }[];
  card?: { number: string; expiry: string; cvc: string; name: string };
  rib?: { number: string; name: string };
};

export type PlaceOrderResult = {
  ok: boolean;
  orderNumber?: string;
  error?: "fields" | "email" | "phone" | "card" | "rib" | "empty" | "stock";
};

export type FormState = { ok: boolean; error?: string; message?: string };
