import React, { useEffect } from 'react';
import { 
  IonPage, 
  IonContent, 
  useIonAlert, 
  IonToggle,
  IonIcon
} from '@ionic/react';
import { useParams, useHistory } from 'react-router-dom';
import { copyOutline, createOutline, trashOutline } from 'ionicons/icons';
import { AppHeader } from '../components/AppHeader';
import { useWishlistStore } from '../stores/useWishlistStore';
import { ProductCard } from '../components/ProductCard';
import { ProductSkeleton } from '../components/ProductSkeleton';
import { useFavoritesStore } from '../stores/useFavoritesStore';
import { useCartStore } from '../stores/useCartStore';
import { useFeedback } from '../hooks/useFeedback';

const WishlistDetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const history = useHistory();
  const { wishlists, activeWishlistItems, loading, loadWishlistItems, updateWishlist, deleteWishlist, removeFromWishlist } = useWishlistStore();
  const { favoriteIds, toggleFavorite } = useFavoritesStore();
  const addItem = useCartStore((s) => s.addItem);
  
  const [presentAlert] = useIonAlert();
  const { showFeedback } = useFeedback();

  const wishlist = wishlists.find((w) => w.id === id);

  useEffect(() => {
    if (id) {
      loadWishlistItems(id);
    }
  }, [id]);

  const handleRename = () => {
    if (!wishlist) return;
    presentAlert({
      header: 'Rename Wishlist',
      inputs: [
        {
          name: 'name',
          type: 'text',
          value: wishlist.name,
          placeholder: 'Wishlist Name'
        }
      ],
      buttons: [
        { text: 'Cancel', role: 'cancel' },
        {
          text: 'Save',
          handler: (data) => {
            if (data.name && data.name.trim()) {
              updateWishlist(id, { name: data.name.trim() });
            }
          }
        }
      ]
    });
  };

  const handleTogglePublic = (e: any) => {
    const is_public = e.detail.checked;
    updateWishlist(id, { is_public });
  };

  const handleCopyLink = () => {
    if (!wishlist) return;
    const url = `${window.location.origin}/shared-wishlist/${wishlist.share_token}`;
    navigator.clipboard.writeText(url)
      .then(() => {
        showFeedback({
          message: 'Link copied to clipboard!',
          haptic: 'success',
          color: 'success'
        });
      })
      .catch(() => {
        showFeedback({
          message: 'Failed to copy link',
          haptic: 'error',
          color: 'danger'
        });
      });
  };

  const handleDeleteWishlist = () => {
    presentAlert({
      header: 'Delete Wishlist',
      message: 'Delete wishlist? This cannot be undone.',
      buttons: [
        { text: 'Cancel', role: 'cancel' },
        {
          text: 'Delete',
          role: 'destructive',
          handler: async () => {
            await deleteWishlist(id);
            history.replace('/tabs/wishlists');
          }
        }
      ]
    });
  };

  const handleRemoveItem = async (productId: string) => {
    await removeFromWishlist(id, productId);
    showFeedback({
      message: 'Removed from wishlist',
      haptic: 'wishlistAdd'
    });
  };

  const handleToggleFavorite = (productId: string) => {
    const isFav = favoriteIds.includes(productId);
    toggleFavorite(productId);
    showFeedback({ haptic: isFav ? 'favoriteOff' : 'favoriteOn' });
  };

  const handleAddToCart = (product: any) => {
    addItem(product);
    showFeedback({
      message: `${product.name} added to cart`,
      haptic: 'cartAdd',
      color: 'success'
    });
  };

  if (!wishlist && !loading) {
    return (
      <IonPage>
        <AppHeader title="Wishlist Not Found" />
        <IonContent>
          <div className="flex flex-col items-center justify-center h-full px-6 text-center">
            <h2 className="font-serif text-2xl text-on-surface mb-2">Wishlist Not Found</h2>
            <button 
              className="mt-4 bg-primary text-on-primary px-6 py-2 rounded-soft font-medium shadow-btn"
              onClick={() => history.replace('/tabs/wishlists')}
            >
              Back to Wishlists
            </button>
          </div>
        </IonContent>
      </IonPage>
    );
  }

  return (
    <IonPage>
      <AppHeader title={wishlist?.name || 'Wishlist'} showBackButton={true} />
      <IonContent className="bg-background">
        <div className="px-margin-mobile md:px-margin-desktop py-4 space-y-6">
          
          {/* Header & Settings Section */}
          <div className="bg-surface rounded-soft p-4 shadow-card">
            <div className="flex justify-between items-center mb-4">
              <h2 className="font-serif text-2xl font-medium text-on-surface flex items-center gap-2" onClick={handleRename}>
                {wishlist?.name}
                <IonIcon icon={createOutline} className="text-outline text-lg cursor-pointer" />
              </h2>
            </div>
            
            <div className="flex items-center justify-between py-2 border-b border-outline-variant">
              <span className="font-body text-on-surface">Share publicly</span>
              <IonToggle checked={wishlist?.is_public} onIonChange={handleTogglePublic} color="primary" />
            </div>

            {wishlist?.is_public && (
              <div className="mt-4 bg-surface-dim p-3 rounded-soft border border-outline-variant flex justify-between items-center">
                <span className="text-sm font-body text-on-surface-variant truncate mr-2">
                  {window.location.origin}/shared-wishlist/{wishlist.share_token}
                </span>
                <button onClick={handleCopyLink} className="text-primary whitespace-nowrap text-sm font-medium flex items-center gap-1">
                  <IonIcon icon={copyOutline} /> Copy
                </button>
              </div>
            )}

            <div className="mt-4 pt-2 flex justify-end">
              <button onClick={handleDeleteWishlist} className="text-danger flex items-center gap-1 text-sm font-medium">
                <IonIcon icon={trashOutline} /> Delete Wishlist
              </button>
            </div>
          </div>

          {/* Products Grid */}
          <div>
            <h3 className="font-serif text-lg font-medium text-on-surface mb-4">Products</h3>
            
            {loading ? (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                <ProductSkeleton />
                <ProductSkeleton />
              </div>
            ) : activeWishlistItems.length === 0 ? (
              <div className="text-center py-12 bg-surface rounded-soft border border-outline-variant border-dashed">
                <p className="font-body text-on-surface-variant mb-4">This wishlist is empty.</p>
                <button 
                  className="bg-primary text-on-primary px-6 py-2 rounded-soft font-medium shadow-btn"
                  onClick={() => history.push('/tabs/categories')}
                >
                  Browse Products
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {activeWishlistItems.map((item) => (
                  <div key={item.id} className="relative group">
                    <ProductCard 
                      product={item.products as any} 
                      isFavorite={favoriteIds.includes(item.product_id)} 
                      onToggleFavorite={handleToggleFavorite} 
                      onAddToCart={(p) => handleAddToCart(p)} 
                    />
                    <button 
                      onClick={(e) => { e.stopPropagation(); handleRemoveItem(item.product_id); }}
                      className="absolute top-2 left-2 p-1.5 rounded-full bg-white/80 text-danger shadow-sm z-10 hover:bg-red-50 transition-colors"
                      title="Remove from wishlist"
                    >
                      <IonIcon icon={trashOutline} size="small" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>
      </IonContent>
    </IonPage>
  );
};

export default WishlistDetailsPage;
