import React, { useState, useEffect } from 'react';
import { IonPage, IonContent, IonSearchbar, useIonToast } from '@ionic/react';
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
  const [presentToast] = useIonToast();
  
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
      presentToast({
        message: 'Failed to load products',
        duration: 3000,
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
        presentToast({
          message: `${product.name} added to cart`,
          duration: 2000,
          color: 'success'
        });
      } else {
        presentToast({
          message: 'Insufficient stock',
          duration: 2000,
          color: 'danger'
        });
      }
    } catch (error) {
      presentToast({
        message: 'Failed to add to cart',
        duration: 2000,
        color: 'danger'
      });
    }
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
                  onToggleFavorite={toggleFavorite} 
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