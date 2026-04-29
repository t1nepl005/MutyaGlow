import React, { useEffect, useState } from 'react';
import { 
  IonPage, 
  IonContent, 
  IonSpinner, 
  useIonToast,
  IonActionSheet
} from '@ionic/react';
import { useParams, useHistory } from 'react-router-dom';
import { AppHeader } from '../components/AppHeader';
import { useWishlistStore } from '../stores/useWishlistStore';
import { useAuthStore } from '../stores/useAuthStore';
import { useCartStore } from '../stores/useCartStore';
import { fetchSharedWishlist, SharedWishlist } from '../services/wishlists';
import { ProductCard } from '../components/ProductCard';
import { useFavoritesStore } from '../stores/useFavoritesStore';

const SharedWishlistPage: React.FC = () => {
  const { token } = useParams<{ token: string }>();
  const history = useHistory();
  const { isAuthenticated } = useAuthStore();
  const { wishlists, loadWishlists, addToWishlist, createWishlist } = useWishlistStore();
  const { favoriteIds, toggleFavorite } = useFavoritesStore();
  const addItem = useCartStore((s) => s.addItem);
  
  const [presentToast] = useIonToast();
  const [wishlist, setWishlist] = useState<SharedWishlist | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // Action sheet state
  const [showActionSheet, setShowActionSheet] = useState(false);
  const [selectedProductId, setSelectedProductId] = useState<string | null>(null);

  useEffect(() => {
    const loadShared = async () => {
      try {
        const data = await fetchSharedWishlist(token);
        setWishlist(data);
      } catch (err: any) {
        setError('This wishlist is not available or has been made private.');
      } finally {
        setLoading(false);
      }
    };
    loadShared();
  }, [token]);

  useEffect(() => {
    if (isAuthenticated) {
      loadWishlists();
    }
  }, [isAuthenticated]);

  const handleAddToCart = (product: any) => {
    if (!isAuthenticated) {
      presentToast({
        message: 'Log in to add items to your cart',
        duration: 2000,
        buttons: [{ text: 'Login', handler: () => history.push('/login') }]
      });
      return;
    }
    addItem(product);
    presentToast({ message: `${product.name} added to cart`, duration: 2000, color: 'success' });
  };

  const handleSaveToWishlist = (productId: string) => {
    if (!isAuthenticated) {
      presentToast({
        message: 'Log in to save items to your wishlist',
        duration: 2000,
        buttons: [{ text: 'Login', handler: () => history.push('/login') }]
      });
      return;
    }
    setSelectedProductId(productId);
    setShowActionSheet(true);
  };

  // Generate action sheet buttons dynamically based on user's wishlists
  const getActionSheetButtons = () => {
    const buttons = wishlists.map(w => ({
      text: w.name,
      handler: () => {
        if (selectedProductId) {
          addToWishlist(w.id, selectedProductId).then(() => {
            presentToast({ message: `Added to ${w.name}`, duration: 2000, color: 'success' });
          });
        }
      }
    }));

    // Add create new wishlist option
    buttons.push({
      text: '+ Create New Wishlist',
      handler: () => {
        const name = prompt('New Wishlist Name:');
        if (name && name.trim() && selectedProductId) {
          createWishlist(name.trim()).then((newWishlist) => {
            addToWishlist(newWishlist.id, selectedProductId).then(() => {
              presentToast({ message: `Added to ${newWishlist.name}`, duration: 2000, color: 'success' });
            });
          });
        }
      }
    } as any);

    // Cancel
    buttons.push({
      text: 'Cancel',
      role: 'cancel'
    } as any);

    return buttons;
  };

  if (loading) {
    return (
      <IonPage>
        <AppHeader title="Shared Wishlist" />
        <IonContent>
          <div className="flex justify-center items-center h-full">
            <IonSpinner name="crescent" color="primary" />
          </div>
        </IonContent>
      </IonPage>
    );
  }

  if (error || !wishlist) {
    return (
      <IonPage>
        <AppHeader title="Wishlist Not Found" />
        <IonContent>
          <div className="flex flex-col items-center justify-center h-full px-6 text-center">
            <h2 className="font-serif text-2xl text-on-surface mb-2">Oops!</h2>
            <p className="font-body text-on-surface-variant mb-6">{error}</p>
            <button 
              className="bg-primary text-on-primary px-6 py-2 rounded-soft font-medium shadow-btn"
              onClick={() => history.replace('/tabs/home')}
            >
              Browse Products
            </button>
          </div>
        </IonContent>
      </IonPage>
    );
  }

  return (
    <IonPage>
      <AppHeader title="Shared Wishlist" />
      <IonContent className="bg-background">
        <div className="px-margin-mobile md:px-margin-desktop py-6">
          <div className="text-center mb-8">
            <h1 className="font-serif text-3xl font-medium text-on-surface mb-2">{wishlist.name}</h1>
            <p className="font-body text-on-surface-variant">
              A curated collection shared with you ({wishlist.items.length} items)
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {wishlist.items.map((item) => (
              <div key={item.id} className="flex flex-col h-full bg-surface rounded-soft shadow-card overflow-hidden">
                <ProductCard 
                  product={item.products as any} 
                  isFavorite={favoriteIds.includes(item.product_id)} 
                  onToggleFavorite={toggleFavorite} 
                  onAddToCart={(p) => handleAddToCart(p)} 
                />
                <button
                  onClick={() => handleSaveToWishlist(item.product_id)}
                  className="w-full py-2 bg-surface-dim text-primary font-medium text-sm border-t border-outline-variant hover:bg-surface-dim/80"
                >
                  Save to My Wishlist
                </button>
              </div>
            ))}
          </div>
        </div>

        <IonActionSheet
          isOpen={showActionSheet}
          onDidDismiss={() => setShowActionSheet(false)}
          header="Add to Wishlist"
          buttons={getActionSheetButtons()}
        />
      </IonContent>
    </IonPage>
  );
};

export default SharedWishlistPage;
