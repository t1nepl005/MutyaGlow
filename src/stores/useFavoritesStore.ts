import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import { api } from '../services/api';

interface FavoritesState {
  favoriteIds: string[];
  loading: boolean;
  fetchFavorites: () => Promise<void>;
  toggleFavorite: (productId: string) => Promise<void>;
}

export const useFavoritesStore = create<FavoritesState>()(
  devtools(
    (set, get) => ({
      favoriteIds: [],
      loading: false,

      fetchFavorites: async () => {
        set({ loading: true }, false, 'favorites/fetchStart');
        try {
          const { data } = await api.get('/favorites');
          set({ favoriteIds: data.data || [], loading: false }, false, 'favorites/fetchSuccess');
        } catch (error) {
          console.error('Failed to fetch favorites', error);
          set({ loading: false }, false, 'favorites/fetchError');
        }
      },

      toggleFavorite: async (productId: string) => {
        const { favoriteIds } = get();
        const isFavorite = favoriteIds.includes(productId);
        
        // Optimistic update
        set({
          favoriteIds: isFavorite 
            ? favoriteIds.filter(id => id !== productId)
            : [...favoriteIds, productId]
        }, false, 'favorites/toggleOptimistic');

        try {
          if (isFavorite) {
            await api.delete(`/favorites/${productId}`);
          } else {
            await api.post('/favorites', { productId });
          }
        } catch (error) {
          console.error('Failed to toggle favorite', error);
          // Revert on error
          set({ favoriteIds }, false, 'favorites/toggleRevert');
        }
      }
    }),
    { name: 'FavoritesStore' }
  )
);
