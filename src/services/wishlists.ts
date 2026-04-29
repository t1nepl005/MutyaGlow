import { api } from './api';
import type { Wishlist, WishlistItem, Product } from '../models';

export interface WishlistWithCount extends Wishlist {
  item_count: number;
}

export interface SharedWishlistItem extends WishlistItem {
  products: Pick<Product, 'id' | 'name' | 'price' | 'image' | 'category' | 'category_slug'>;
}

export interface SharedWishlist extends Wishlist {
  items: SharedWishlistItem[];
}

export async function fetchWishlists(): Promise<WishlistWithCount[]> {
  const { data } = await api.get('/wishlists');
  return data.data;
}

export async function createWishlist(name: string): Promise<WishlistWithCount> {
  const { data } = await api.post('/wishlists', { name });
  return data.data;
}

export async function updateWishlist(id: string, updates: Partial<Pick<Wishlist, 'name' | 'is_public'>>): Promise<Wishlist> {
  const { data } = await api.put(`/wishlists/${id}`, updates);
  return data.data;
}

export async function deleteWishlist(id: string): Promise<void> {
  await api.delete(`/wishlists/${id}`);
}

export async function fetchWishlistItems(wishlistId: string): Promise<SharedWishlistItem[]> {
  const { data } = await api.get(`/wishlists/${wishlistId}/items`);
  return data.data;
}

export async function addToWishlist(wishlistId: string, productId: string): Promise<WishlistItem> {
  const { data } = await api.post(`/wishlists/${wishlistId}/items`, { product_id: productId });
  return data.data;
}

export async function removeFromWishlist(wishlistId: string, productId: string): Promise<void> {
  await api.delete(`/wishlists/${wishlistId}/items/${productId}`);
}

export async function fetchSharedWishlist(token: string): Promise<SharedWishlist> {
  const { data } = await api.get(`/wishlists/shared/${token}`);
  return data.data;
}
