import React, { useState, useEffect } from 'react';
import { IonPage, IonContent, IonSearchbar } from '@ionic/react';
import { useLocation } from 'react-router-dom';
import { AppHeader } from '../../components/AppHeader';
import { CategoryFilter } from '../../components/CategoryFilter';
import { ProductCard } from '../../components/ProductCard';
import { ProductSkeleton } from '../../components/ProductSkeleton';
import { api } from '../../services/api';
import { Product } from '../../models';
import { useDebounce } from '../../hooks/useDebounce';
import { useRealtimeProducts } from '../../hooks/useRealtimeProducts';
import { useCartStore } from '../../stores/useCartStore';
import { useFavoritesStore } from '../../stores/useFavoritesStore';
import { useFeedback } from '../../hooks/useFeedback';

const HomePage: React.FC = () => {
  const location = useLocation();
  const queryParams = new URLSearchParams(location.search);
  const urlCategory = queryParams.get('category') || 'all';

  const [products, setProducts] = useState<Product[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState(urlCategory);
  
  useEffect(() => {
    setActiveCategory(urlCategory);
  }, [urlCategory]);
  
  const [loading, setLoading] = useState(true);
  const debouncedSearch = useDebounce(searchQuery, 300);
  const { showFeedback } = useFeedback();
  
  const { favoriteIds, toggleFavorite } = useFavoritesStore();
  const addItem = useCartStore((s) => s.addItem);

  const fetchProducts = async () => {
    try {
      const params: any = {};
      if (debouncedSearch) params.search = debouncedSearch;
      if (activeCategory !== 'all') params.category = activeCategory;
      
      const { data } = await api.get('/products', { params });
      setProducts(data.data || []);
    } catch (error) {
      console.error('Error fetching products:', error);
      showFeedback({
        message: 'Failed to load products',
        haptic: 'error',
        color: 'danger'
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setLoading(true);
    fetchProducts();
  }, [debouncedSearch, activeCategory]);

  useRealtimeProducts({ onUpdate: fetchProducts });

  const handleAddToCart = async (product: Product) => {
    try {
      const { data } = await api.get(`/products/${product.id}/stock`);
      if (data.data.stock > 0) {
        addItem(product);
        showFeedback({
          message: `${product.name} added to cart`,
          haptic: 'cartAdd',
          color: 'success'
        });
      } else {
        showFeedback({
          message: 'Insufficient stock',
          haptic: 'warning',
          color: 'warning'
        });
      }
    } catch (error) {
      showFeedback({
        message: 'Failed to add to cart',
        haptic: 'error',
        color: 'danger'
      });
    }
  };

  const handleToggleFavorite = (productId: string) => {
    const isFav = favoriteIds.includes(productId);
    toggleFavorite(productId);
    showFeedback({ haptic: isFav ? 'favoriteOff' : 'favoriteOn' });
  };

  return (
    <IonPage>
      <AppHeader title="MutyaGlow" />
      <IonContent>
        <div className="bg-surface sticky top-0 z-10 pt-2 pb-1">
          <IonSearchbar 
            placeholder="Search products..." 
            value={searchQuery} 
            onIonInput={(e) => setSearchQuery(e.detail.value!)} 
            className="font-body px-margin-mobile md:px-margin-desktop" 
          />
          <CategoryFilter activeCategory={activeCategory} onSelect={setActiveCategory} />
        </div>

        <div className="px-margin-mobile md:px-margin-desktop pb-24 pt-4">
          {loading ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              <ProductSkeleton />
            </div>
          ) : products.length === 0 ? (
            <div className="text-center py-12 text-outline">No products found</div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {products.map((p) => (
                <ProductCard 
                  key={p.id} 
                  product={p} 
                  isFavorite={favoriteIds.includes(p.id)} 
                  onToggleFavorite={handleToggleFavorite} 
                  onAddToCart={handleAddToCart} 
                />
              ))}
            </div>
          )}
        </div>
      </IonContent>
    </IonPage>
  );
};

export default HomePage;