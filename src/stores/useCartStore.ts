import { create } from 'zustand';
import { persist, devtools } from 'zustand/middleware';
import type { CartItem, Product } from '../models/index';

// We extend CartItem for the client to store the image, 
// since the DB cart_items doesn't have image, but the UI needs it.
export interface ClientCartItem extends Omit<CartItem, 'id' | 'user_id' | 'created_at'> {
  image: string;
}

interface CartState {
  items: ClientCartItem[];
  itemCount: number;
  subtotal: number;

  addItem: (product: Product, quantity?: number) => void;
  removeItem: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
}

export const useCartStore = create<CartState>()(
  devtools(
    persist(
      (set, get) => ({
        items: [],
        
        get itemCount() {
          return get().items.reduce((total, item) => total + item.quantity, 0);
        },
        
        get subtotal() {
          return get().items.reduce((total, item) => total + (item.price * item.quantity), 0);
        },

        addItem: (product: Product, quantity = 1) => {
          set((state) => {
            const existingItemIndex = state.items.findIndex(
              (item) => item.product_id === product.id
            );

            if (existingItemIndex >= 0) {
              const newItems = [...state.items];
              newItems[existingItemIndex].quantity += quantity;
              return { items: newItems };
            }

            return {
              items: [
                ...state.items,
                {
                  product_id: product.id,
                  name: product.name,
                  price: product.price,
                  quantity,
                  image: product.image,
                },
              ],
            };
          });
        },

        removeItem: (productId: string) => {
          set((state) => ({
            items: state.items.filter((item) => item.product_id !== productId),
          }));
        },

        updateQuantity: (productId: string, quantity: number) => {
          if (quantity <= 0) {
            get().removeItem(productId);
            return;
          }
          
          set((state) => ({
            items: state.items.map((item) =>
              item.product_id === productId ? { ...item, quantity } : item
            ),
          }));
        },

        clearCart: () => {
          set({ items: [] });
        },
      }),
      {
        name: 'mutyaglow-cart-storage',
      }
    ),
    { name: 'CartStore' }
  )
);
