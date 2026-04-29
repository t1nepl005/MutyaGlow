import { describe, it, expect, vi, beforeEach } from 'vitest';
import { useFavoritesStore } from './useFavoritesStore';
import { api } from '../services/api';

vi.mock('../services/api', () => ({
  api: {
    get: vi.fn(),
    post: vi.fn(),
    delete: vi.fn()
  }
}));

describe('Favorites Store', () => {
  beforeEach(() => {
    useFavoritesStore.setState({ favoriteIds: [], loading: false });
    vi.clearAllMocks();
  });

  it('Favorite toggle updates local state and calls backend', async () => {
    // Setup mock
    (api.post as any).mockResolvedValue({ data: { productId: '1' } });
    
    // Initial state
    expect(useFavoritesStore.getState().favoriteIds).not.toContain('1');
    
    // Toggle
    const togglePromise = useFavoritesStore.getState().toggleFavorite('1');
    
    // Optimistic update should be immediate
    expect(useFavoritesStore.getState().favoriteIds).toContain('1');
    
    await togglePromise;
    expect(api.post).toHaveBeenCalledWith('/favorites', { productId: '1' });
  });
});
