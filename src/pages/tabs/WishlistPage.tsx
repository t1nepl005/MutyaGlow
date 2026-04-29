import React, { useState, useEffect } from 'react';
import { IonPage, IonContent, useIonToast, IonRefresher, IonRefresherContent } from '@ionic/react';
import { AppHeader } from '../../components/AppHeader';
import { ProductCard } from '../../components/ProductCard';
import { ProductSkeleton } from '../../components/ProductSkeleton';
import { Product } from '../../models';
import { api } from '../../services/api';
import { useCartStore } from '../../stores/useCartStore';
import { useFavoritesStore } from '../../stores/useFavoritesStore';

const WishlistPage: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [presentToast] = useIonToast();
  
  const { favoriteIds, toggleFavorite, fetchFavorites } = useFavoritesStore();
  const addItem = useCartStore((s) => s.addItem);

  const fetchFavoriteProducts = async () => {
    try {
      const { data } = await api.get('/favorites/products');
      setProducts(data.data || []);
    } catch (error) {
      console.error('Error fetching favorites:', error);
      presentToast({
        message: 'Failed to load favorites',
        duration: 3000,
        color: 'danger'
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFavoriteProducts();
  }, [favoriteIds.length]); // Refresh when favorites change

  const handleRefresh = async (event: CustomEvent) => {
    await fetchFavorites();
    await fetchFavoriteProducts();
    event.detail.complete();
  };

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
      <AppHeader title="Favorites" />
      <IonContent>
        <IonRefresher slot="fixed" onIonRefresh={handleRefresh}>
          <IonRefresherContent />
        </IonRefresher>

        <div className="px-margin-mobile md:px-margin-desktop py-4">
          {loading ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              <ProductSkeleton />
            </div>
          ) : products.length === 0 ? (
            <div className="text-center py-20">
              <div className="text-4xl mb-4">💔</div>
              <h2 className="font-serif text-xl font-medium text-on-surface mb-2">No favorites yet</h2>
              <p className="text-on-surface-variant font-body">Tap the heart on products you love to save them here.</p>
            </div>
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

export default WishlistPage;