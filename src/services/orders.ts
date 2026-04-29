import { api } from './api';
import type { Order, Payment } from '../models';

export interface OrderItem {
  product_id: string;
  product_name: string;
  price: number;
  quantity: number;
  image: string;
}

export interface OrderWithDetails {
  order: Order;
  items: OrderItem[];
  address: Record<string, any> | null;
  payment: Pick<Payment, 'id' | 'method' | 'status' | 'paid_at' | 'created_at'> | null;
}

export async function fetchOrderHistory(): Promise<Order[]> {
  const { data } = await api.get('/orders');
  return data.data;
}

export async function fetchOrderDetails(orderId: string): Promise<OrderWithDetails> {
  const { data } = await api.get(`/orders/${orderId}`);
  return data.data;
}
