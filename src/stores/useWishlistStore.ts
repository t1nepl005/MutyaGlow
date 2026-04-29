import { create } from 'zustand';
import type { Wishlist, WishlistItem, Product } from '../models';
import * as wishlistService from '../services/wishlists';
import { WishlistWithCount, SharedWishlistItem } from '../services/wishlists';

interface WishlistState {
  wishlists: WishlistWithCount[];
  activeWishlistItems: SharedWishlistItem[];
  loading: boolean;
  error: string | null;

  loadWishlists: () => Promise<void>;
  createWishlist: (name: string) => Promise<WishlistWithCount>;
  updateWishlist: (id: string, updates: Partial<Pick<Wishlist, 'name' | 'is_public'>>) => Promise<void>;
  deleteWishlist: (id: string) => Promise<void>;
  loadWishlistItems: (wishlistId: string) => Promise<void>;
  addToWishlist: (wishlistId: string, productId: string) => Promise<void>;
  removeFromWishlist: (wishlistId: string, productId: string) => Promise<void>;
}

export const useWishlistStore = create<WishlistState>((set, get) => ({
  wishlists: [],
  activeWishlistItems: [],
  loading: false,
  error: null,

  loadWishlists: async () => {
    set({ loading: true, error: null });
    try {
      const wishlists = await wishlistService.fetchWishlists();
      set({ wishlists, loading: false });
    } catch (error: any) {
      set({ error: error.message, loading: false });
    }
  },

  createWishlist: async (name) => {
    try {
      const wishlist = await wishlistService.createWishlist(name);
      set((state) => ({ wishlists: [wishlist, ...state.wishlists] }));
      return wishlist;
    } catch (error: any) {
      set({ error: error.message });
      throw error;
    }
  },

  updateWishlist: async (id, updates) => {
    try {
      const updated = await wishlistService.updateWishlist(id, updates);
      set((state) => ({
        wishlists: state.wishlists.map((w) => (w.id === id ? { ...w, ...updated } : w)),
      }));
    } catch (error: any) {
      set({ error: error.message });
      throw error;
    }
  },

  deleteWishlist: async (id) => {
    try {
      await wishlistService.deleteWishlist(id);
      set((state) => ({
        wishlists: state.wishlists.filter((w) => w.id !== id),
        activeWishlistItems: state.activeWishlistItems.length > 0 && state.wishlists.find(w => w.id === id) ? [] : state.activeWishlistItems,
      }));
    } catch (error: any) {
      set({ error: error.message });
      throw error;
    }
  },

  loadWishlistItems: async (wishlistId) => {
    set({ loading: true, error: null });
    try {
      const items = await wishlistService.fetchWishlistItems(wishlistId);
      set({ activeWishlistItems: items, loading: false });
    } catch (error: any) {
      set({ error: error.message, loading: false });
    }
  },

  addToWishlist: async (wishlistId, productId) => {
    try {
      await wishlistService.addToWishlist(wishlistId, productId);
      // Refresh items list to show the new item
      await get().loadWishlistItems(wishlistId);
      // Update item_count in wishlists
      set((state) => ({
        wishlists: state.wishlists.map((w) =>
          w.id === wishlistId ? { ...w, item_count: (w.item_count ?? 0) + 1 } : w
        ),
      }));
    } catch (error: any) {
      if (error.response?.status === 409) {
        // Duplicate item - already in wishlist, not an error
        return;
      }
      set({ error: error.message });
      throw error;
    }
  },

  removeFromWishlist: async (wishlistId, productId) => {
    try {
      await wishlistService.removeFromWishlist(wishlistId, productId);
      set((state) => ({
        activeWishlistItems: state.activeWishlistItems.filter((i) => i.product_id !== productId),
        wishlists: state.wishlists.map((w) =>
          w.id === wishlistId ? { ...w, item_count: Math.max(0, (w.item_count ?? 1) - 1) } : w
        ),
      }));
    } catch (error: any) {
      set({ error: error.message });
      throw error;
    }
  },
}));
