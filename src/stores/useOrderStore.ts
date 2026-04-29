import { create } from 'zustand';
import type { Order } from '../models';
import type { OrderWithDetails } from '../services/orders';
import * as orderService from '../services/orders';

interface OrderState {
  orders: Order[];
  currentOrder: OrderWithDetails | null;
  loading: boolean;
  error: string | null;

  loadOrders: () => Promise<void>;
  loadOrderDetails: (orderId: string) => Promise<void>;
}

export const useOrderStore = create<OrderState>((set) => ({
  orders: [],
  currentOrder: null,
  loading: false,
  error: null,

  loadOrders: async () => {
    set({ loading: true, error: null });
    try {
      const orders = await orderService.fetchOrderHistory();
      set({ orders, loading: false });
    } catch (error: any) {
      set({ error: error.message, loading: false });
    }
  },

  loadOrderDetails: async (orderId) => {
    set({ loading: true, error: null });
    try {
      const currentOrder = await orderService.fetchOrderDetails(orderId);
      set({ currentOrder, loading: false });
    } catch (error: any) {
      set({ error: error.message, loading: false });
    }
  },
}));
