import React, { useState, useEffect } from 'react';
import { IonPage, IonContent, IonButton } from '@ionic/react';
import { useParams } from 'react-router-dom';
import { Heart, Minus, Plus } from 'lucide-react';
import { api } from '../services/api';
import { Product } from '../models';
import { formatPrice } from '../utils/formatPrice';
import { formatCount } from '../utils/formatCount';
import { AppHeader } from '../components/AppHeader';
import { useCartStore } from '../stores/useCartStore';
import { useFavoritesStore } from '../stores/useFavoritesStore';
import { useFeedback } from '../hooks/useFeedback';

const ProductDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const { showFeedback } = useFeedback();

  const { favoriteIds, toggleFavorite } = useFavoritesStore();
  const addItem = useCartStore((s) => s.addItem);
  const isFavorite = id ? favoriteIds.includes(id) : false;

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const { data } = await api.get(`/products/${id}`);
        setProduct(data.data);
      } catch (error) {
        showFeedback({ message: 'Product not found', haptic: 'error', color: 'danger' });
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
  }, [id]);

  const handleAddToCart = () => {
    if (!product) return;
    if (product.stock < quantity) {
      showFeedback({ message: 'Insufficient stock', haptic: 'warning', color: 'warning' });
      return;
    }
    addItem(product, quantity);
    showFeedback({ message: `Added ${quantity} to cart`, haptic: 'cartAdd', color: 'success' });
  };

  const handleToggleFavorite = () => {
    if (!product) return;
    const isFav = favoriteIds.includes(product.id);
    toggleFavorite(product.id);
    showFeedback({ haptic: isFav ? 'favoriteOff' : 'favoriteOn' });
  };

  if (loading) {
    return (
      <IonPage>
        <AppHeader backButton />
        <IonContent>
          <div className="p-4 text-center">Loading...</div>
        </IonContent>
      </IonPage>
    );
  }

  if (!product) {
    return (
      <IonPage>
        <AppHeader backButton />
        <IonContent>
          <div className="p-4 text-center">Product not found</div>
        </IonContent>
      </IonPage>
    );
  }

  const hasSpecialTags = product.tags.some(t => ['New', 'Best Seller', 'Sale'].includes(t));

  return (
    <IonPage>
      <AppHeader backButton />
      <IonContent>
        <div className="max-w-container-max mx-auto md:px-margin-desktop md:py-8 md:grid md:grid-cols-2 md:gap-12 pb-24">
          {/* Image */}
          <div className="w-full aspect-square bg-surface-dim relative">
            <img 
              src={product.image || 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="800" height="800" fill="%23e1d8d4"><rect width="800" height="800" /></svg>'} 
              alt={product.name} 
              className="w-full h-full object-cover"
              onError={(e) => { e.currentTarget.src = 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="800" height="800" fill="%23e1d8d4"><rect width="800" height="800" /></svg>' }}
            />
            {hasSpecialTags && (
              <div className="absolute top-4 left-4 flex flex-col gap-2">
                {product.tags.filter(t => ['New', 'Best Seller', 'Sale'].includes(t)).map(tag => (
                  <span key={tag} className="bg-secondary text-on-secondary text-xs font-semibold uppercase tracking-widest px-3 py-1 rounded-full">
                    {tag}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Details */}
          <div className="p-6 md:p-0">
            <div className="flex justify-between items-start mb-2">
              <span className="label-sm text-outline uppercase">{product.category}</span>
              <button 
                onClick={handleToggleFavorite}
                className="flex items-center gap-1.5 p-2 -mr-2 rounded-full hover:bg-surface-container transition-colors"
              >
                <Heart size={24} className={isFavorite ? "fill-primary text-primary" : "text-outline"} />
                {product.favorite_count > 0 && (
                  <span className="text-sm font-medium text-outline">{formatCount(product.favorite_count)}</span>
                )}
              </button>
            </div>

            <h1 className="font-serif text-3xl font-medium text-on-surface mb-2">{product.name}</h1>
            <div className="text-2xl font-semibold text-primary mb-6">{formatPrice(product.price)}</div>

            <div className="mb-8">
              <p className="text-on-surface-variant font-body leading-relaxed whitespace-pre-wrap">
                {product.description || 'No description available.'}
              </p>
            </div>

            <div className="flex items-center gap-4 mb-6">
              <div className="flex items-center border border-outline-variant rounded-soft h-14">
                <button 
                  className="p-4 text-on-surface-variant hover:text-primary transition-colors disabled:opacity-50"
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  disabled={quantity <= 1}
                >
                  <Minus size={20} />
                </button>
                <span className="w-8 text-center font-semibold text-lg">{quantity}</span>
                <button 
                  className="p-4 text-on-surface-variant hover:text-primary transition-colors disabled:opacity-50"
                  onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                  disabled={quantity >= product.stock}
                >
                  <Plus size={20} />
                </button>
              </div>
              
              <IonButton 
                className="flex-grow m-0 h-14 font-body text-lg shadow-luxe"
                onClick={handleAddToCart}
                disabled={product.stock === 0}
              >
                {product.stock === 0 ? 'Out of Stock' : 'Add to Cart'}
              </IonButton>
            </div>
            
            {product.stock > 0 && product.stock <= 5 && (
              <p className="text-error text-sm font-medium">Only {product.stock} left in stock!</p>
            )}
          </div>
        </div>
      </IonContent>
    </IonPage>
  );
};

export default ProductDetailPage;
