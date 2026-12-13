export interface ProductSize {
  size: string;
  stock: number;
}

export interface ProductSpecs {
  upper?: string;
  sole?: string;
  weight?: string;
  origin?: string;
  fit?: string;
}

export interface Product {
  id: number;
  slug: string;
  name: string;
  brand: string;
  category: "san-co-nhan-tao" | "futsal-ic" | "san-co-tu-nhien" | "phu-kien";
  sole_type: "TF" | "IC" | "FG" | "ACC";
  price: number;
  original_price: number;
  discount_percent: number;
  badge: string | null;
  is_flash_sale: boolean;
  is_featured: boolean;
  description: string;
  specs: ProductSpecs;
  images: string[];
  sizes: ProductSize[];
  created_at: string;
}

export interface CartItem {
  productId: number;
  slug: string;
  name: string;
  brand: string;
  sole_type: string;
  size: string;
  price: number;
  original_price: number;
  image: string;
  quantity: number;
  maxStock?: number;
}

export type OrderStatus =
  | "pending"
  | "confirmed"
  | "shipping"
  | "completed"
  | "cancelled"
  | "return_requested"
  | "returned"
  | "refunded";

export type PaymentMethod = "COD" | "BANK_TRANSFER" | "FUNDIIN";

export interface Order {
  id: number;
  order_code: string;
  customer_name: string;
  customer_phone: string;
  customer_email: string | null;
  shipping_address: string;
  city: string;
  note: string | null;
  payment_method: PaymentMethod;
  coupon_code: string | null;
  subtotal: number;
  discount_amount: number;
  shipping_fee: number;
  total: number;
  status: OrderStatus;
  return_reason?: string | null;
  items: CartItem[];
  created_at: string;
}

export type UserRole = "admin" | "staff" | "customer";

export interface User {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  phone?: string | null;
  shipping_address?: string | null;
  city?: string | null;
  created_at: string;
}

export interface Coupon {
  code: string;
  discount_type: "percent" | "fixed";
  discount_value: number;
  min_order: number;
  active: boolean;
}

export interface CustomerReview {
  id: number;
  user_id: number | null;
  author_name: string;
  rating: number;
  product_name: string;
  comment: string;
  created_at: string;
}
