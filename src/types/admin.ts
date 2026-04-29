// Admin-specific type extensions and constants

export interface AdminProduct {
  id: string;
  name: string;
  price: number;           // integer centavos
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
  updated_at: string;
}

export type OrderStatus =
  | 'awaiting_payment'
  | 'pending'
  | 'confirmed'
  | 'payment_failed'
  | 'shipped'
  | 'delivered'
  | 'cancelled';

// State machine: maps each status to its VALID next statuses.
// Terminal states (delivered, cancelled) map to empty arrays.
export const VALID_STATUS_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  awaiting_payment: ['pending', 'cancelled'],
  pending:          ['confirmed', 'cancelled'],
  confirmed:        ['shipped', 'cancelled'],
  payment_failed:   ['pending', 'cancelled'],
  shipped:          ['delivered', 'cancelled'],
  delivered:        [],
  cancelled:        [],
};

// OrderItem shape stored in orders.items JSONB column
export interface OrderItem {
  product_id: string;
  name: string;
  price: number;      // centavos at time of order
  quantity: number;
  image?: string;
}

export interface AdminOrder {
  id: string;
  user_id: string;
  customer_info: Record<string, unknown>;
  items: OrderItem[];
  subtotal: number;
  delivery_fee: number;
  total_amount: number;
  status: OrderStatus;
  delivery_address_id: string | null;
  payment_method: string;
  payment_id: string | null;
  created_at: string;
  updated_at: string;
  profiles?: { display_name: string; phone: string };
  payments?: AdminPayment;
}

export interface AdminPayment {
  id: string;
  method: string;
  status: string;
  xendit_invoice_id: string | null;
  xendit_external_id: string | null;
  paid_at: string | null;
}

export interface AdminOrderDetail extends AdminOrder {
  address?: {
    recipient_name: string;
    phone: string;
    street: string;
    barangay: string;
    city_municipality: string;
    province: string;
    postal_code: string;
  };
  profile?: { display_name: string; phone: string };
}

export const VALID_PRODUCT_TAGS = ['New', 'Best Seller', 'Sale'] as const;
export type ProductTag = typeof VALID_PRODUCT_TAGS[number];

export const VALID_CATEGORY_SLUGS = [
  'skincare', 'makeup', 'haircare', 'bodycare',
  'fragrances', 'nailcare', 'tools-accessories',
] as const;
export type CategorySlug = typeof VALID_CATEGORY_SLUGS[number];
