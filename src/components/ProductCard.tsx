import React from 'react';
import { IonCard, IonCardContent, IonButton } from '@ionic/react';
import { Heart } from 'lucide-react';
import { Product } from '../models';
import { formatPrice } from '../utils/formatPrice';
import { formatCount } from '../utils/formatCount';
import { useHistory } from 'react-router-dom';
import { IonActionSheet, useIonAlert } from '@ionic/react';
import { useWishlistStore } from '../stores/useWishlistStore';
import { useAuthStore } from '../stores/useAuthStore';
import { BookmarkPlus } from 'lucide-react';
import { useFeedback } from '../hooks/useFeedback';

interface ProductCardProps {
  product: Product;
  isFavorite: boolean;
  onToggleFavorite: (productId: string) => void;
  onAddToCart: (product: Product) => void;
  isLoading?: boolean;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  isFavorite,
  onToggleFavorite,
  onAddToCart,
  isLoading
}) => {
  const history = useHistory();
  const [showActionSheet, setShowActionSheet] = React.useState(false);
  const { showFeedback } = useFeedback();
  const [presentAlert] = useIonAlert();
  const { wishlists, addToWishlist, createWishlist } = useWishlistStore();
  const { user } = useAuthStore();

  const handleNavigate = () => {
    history.push(`/product/${product.id}`);
  };

  const hasSpecialTags = product.tags.some(t => ['New', 'Best Seller', 'Sale'].includes(t));

  return (
    <IonCard className="rounded-soft shadow-card hover:shadow-luxe transition-shadow duration-200 m-0 cursor-pointer overflow-hidden relative">
      <div className="relative">
        <img 
          src={product.image || 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" fill="%23e1d8d4"><rect width="400" height="400" /></svg>'} 
          alt={product.name}
          onClick={handleNavigate}
          className="aspect-square object-cover w-full bg-surface-dim"
          onError={(e) => { e.currentTarget.src = 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" fill="%23e1d8d4"><rect width="400" height="400" /></svg>' }}
        />
        
        {hasSpecialTags && (
          <div className="absolute top-2 left-2 flex flex-col gap-1">
            {product.tags.filter(t => ['New', 'Best Seller', 'Sale'].includes(t)).map(tag => (
              <span key={tag} className="bg-secondary text-on-secondary text-[10px] font-semibold uppercase tracking-widest px-2 py-0.5 rounded-full inline-block w-fit">
                {tag}
              </span>
            ))}
          </div>
        )}

        <div className="absolute top-2 right-2 flex flex-col gap-2 z-10">
          <button 
            onClick={(e) => { e.stopPropagation(); onToggleFavorite(product.id); }}
            className="p-1.5 rounded-full bg-white/50 backdrop-blur-sm hover:bg-white/80 transition-colors shadow-sm"
          >
            <Heart 
              size={18} 
              className={isFavorite ? "fill-primary text-primary" : "text-outline"} 
            />
          </button>
          {user && (
            <button 
              onClick={(e) => { e.stopPropagation(); setShowActionSheet(true); }}
              className="p-1.5 rounded-full bg-white/50 backdrop-blur-sm hover:bg-white/80 transition-colors shadow-sm"
            >
              <BookmarkPlus size={18} className="text-outline hover:text-primary transition-colors" />
            </button>
          )}
        </div>
      </div>

      <IonCardContent className="p-3 flex flex-col h-[140px]">
        <div onClick={handleNavigate} className="flex-grow">
          <div className="flex justify-between items-center mb-1">
            <span className="label-sm text-outline uppercase">{product.category}</span>
            {product.favorite_count > 0 && (
              <span className="text-[10px] text-outline">{formatCount(product.favorite_count)} love this</span>
            )}
          </div>
          <h3 className="font-serif font-medium text-on-surface line-clamp-2 text-sm leading-tight mb-1 h-10">{product.name}</h3>
          <span className="text-base font-semibold text-on-surface">{formatPrice(product.price)}</span>
        </div>

        <IonButton 
          fill="clear" 
          className="text-primary text-sm font-body w-full m-0 h-8 mt-1" 
          onClick={(e) => { e.stopPropagation(); onAddToCart(product); }}
          disabled={isLoading}
        >
          {isLoading ? 'Adding...' : 'Add to Cart'}
        </IonButton>
      </IonCardContent>

      <IonActionSheet
        isOpen={showActionSheet}
        onDidDismiss={() => setShowActionSheet(false)}
        header="Add to Wishlist"
        buttons={[
          ...wishlists.map(w => ({
            text: w.name,
            handler: () => {
              addToWishlist(w.id, product.id).then(() => {
                showFeedback({ message: `Added to ${w.name}`, haptic: 'wishlistAdd', color: 'success' });
              });
            }
          })),
          {
            text: '+ Create New Wishlist',
            handler: () => {
              presentAlert({
                header: 'New Wishlist',
                inputs: [{ name: 'name', type: 'text', placeholder: 'Wishlist Name' }],
                buttons: [
                  { text: 'Cancel', role: 'cancel' },
                  {
                    text: 'Create & Add',
                    handler: (data) => {
                      if (data.name && data.name.trim()) {
                        createWishlist(data.name.trim()).then((newW) => {
                          addToWishlist(newW.id, product.id).then(() => {
                            showFeedback({ message: `Added to ${newW.name}`, haptic: 'wishlistAdd', color: 'success' });
                          });
                        });
                      }
                    }
                  }
                ]
              });
            }
          },
          {
            text: 'Cancel',
            role: 'cancel'
          }
        ]}
      />
    </IonCard>
  );
};
