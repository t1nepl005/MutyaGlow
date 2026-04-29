export interface User {
  id: string;
  email: string;
  display_name: string;
  phone: string;
  avatar_url: string;
  is_admin: boolean;
}

export interface Product {
  id: string;
  name: string;
  price: number;
  description: string;
  image: string;
  category: string;
  category_slug: string;
  available: boolean;
  rating: number;
  stock: number;
  tags: string[];
  favorite_count: number;
  created_at: string;
}

export interface Category {
  id: string;
  slug: string;
  name: string;
  display_order: number;
  created_at: string;
}

export interface CartItem {
  id: string;
  user_id: string;
  product_id: string;
  name: string;
  price: number;
  quantity: number;
  created_at: string;
}

export interface Order {
  id: string;
  user_id: string;
  customer_info: Record<string, unknown>;
  items: Record<string, unknown>[];
  subtotal: number;
  delivery_fee: number;
  total_amount: number;
  status: 'awaiting_payment' | 'pending' | 'confirmed' | 'payment_failed' | 'shipped' | 'delivered' | 'cancelled';
  delivery_address_id: string | null;
  payment_method: string;
  payment_id: string | null;
  created_at: string;
}

export interface Address {
  id: string;
  user_id: string;
  label: string;
  recipient_name: string;
  phone: string;
  street: string;
  barangay: string;
  city_municipality: string;
  province: string;
  postal_code: string;
  is_default: boolean;
  created_at: string;
}

export interface Wishlist {
  id: string;
  user_id: string;
  name: string;
  share_token: string;
  is_public: boolean;
  item_count?: number;
  created_at: string;
  updated_at: string;
}

export interface WishlistItem {
  id: string;
  wishlist_id: string;
  product_id: string;
  added_at: string;
}

export interface Favorite {
  id: string;
  user_id: string;
  product_id: string;
  created_at: string;
}

export interface Payment {
  id: string;
  order_id: string;
  method: string;
  xendit_invoice_id: string | null;
  xendit_external_id: string | null;
  status: string;
  paid_at: string | null;
  created_at: string;
}

export interface DeliveryService {
  id: string;
  name: string;
  description: string;
  coverage_areas: string[];
  pricing: number;
  estimated_time: string;
  rating: number;
  image: string;
  available: boolean;
  created_at: string;
}