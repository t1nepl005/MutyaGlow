import React, { useEffect } from 'react';
import { 
  IonPage, 
  IonContent, 
  IonRefresher, 
  IonRefresherContent, 
  IonSpinner,
  useIonAlert,
  IonFab,
  IonFabButton,
  IonIcon,
  IonCard,
  IonCardContent,
  IonItemSliding,
  IonItem,
  IonItemOptions,
  IonItemOption
} from '@ionic/react';
import { add, listOutline, trash, heart, lockClosed, globe } from 'ionicons/icons';
import { useHistory } from 'react-router-dom';
import { AppHeader } from '../components/AppHeader';
import { useWishlistStore } from '../stores/useWishlistStore';
import { Heart } from 'lucide-react';

const WishlistsPage: React.FC = () => {
  const { wishlists, loading, error, loadWishlists, createWishlist, deleteWishlist } = useWishlistStore();
  const [presentAlert] = useIonAlert();
  const history = useHistory();

  useEffect(() => {
    loadWishlists();
  }, []);

  const handleRefresh = async (event: CustomEvent) => {
    await loadWishlists();
    event.detail.complete();
  };

  const handleCreate = () => {
    presentAlert({
      header: 'New Wishlist',
      inputs: [
        {
          name: 'name',
          type: 'text',
          placeholder: 'Wishlist Name (e.g. Summer Skincare)'
        }
      ],
      buttons: [
        { text: 'Cancel', role: 'cancel' },
        { 
          text: 'Create', 
          handler: (data) => {
            if (data.name && data.name.trim()) {
              createWishlist(data.name.trim());
            }
          }
        }
      ]
    });
  };

  const handleDelete = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    presentAlert({
      header: 'Delete Wishlist',
      message: 'Are you sure you want to delete this wishlist? This cannot be undone.',
      buttons: [
        { text: 'Cancel', role: 'cancel' },
        { 
          text: 'Delete', 
          role: 'destructive',
          handler: () => deleteWishlist(id)
        }
      ]
    });
  };

  return (
    <IonPage>
      <AppHeader title="My Wishlists" />
      <IonContent className="bg-background">
        <IonRefresher slot="fixed" onIonRefresh={handleRefresh}>
          <IonRefresherContent />
        </IonRefresher>

        {loading && wishlists.length === 0 ? (
          <div className="flex justify-center items-center h-full">
            <IonSpinner name="crescent" color="primary" />
          </div>
        ) : error ? (
          <div className="p-4 text-center text-danger">{error}</div>
        ) : wishlists.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full px-6 text-center">
            <Heart className="w-16 h-16 text-outline mb-4" />
            <h2 className="font-serif text-2xl text-on-surface mb-2">No wishlists yet</h2>
            <p className="font-body text-on-surface-variant mb-6">Create a wishlist to save products for later or to share with friends.</p>
            <button 
              className="bg-primary text-on-primary px-6 py-3 rounded-soft font-medium shadow-btn w-full"
              onClick={handleCreate}
            >
              Create your first wishlist
            </button>
          </div>
        ) : (
          <div className="p-4 space-y-4">
            {wishlists.map((w) => (
              <IonItemSliding key={w.id}>
                <IonItem 
                  button 
                  detail={false} 
                  lines="none" 
                  className="--background-transparent p-0 m-0"
                  onClick={() => history.push(`/tabs/wishlists/${w.id}`)}
                >
                  <IonCard className="w-full m-0 shadow-card rounded-soft hover:shadow-luxe transition-shadow bg-surface">
                    <IonCardContent className="flex justify-between items-center p-4">
                      <div>
                        <h3 className="font-serif text-lg font-medium text-on-surface mb-1">{w.name}</h3>
                        <p className="font-body text-sm text-on-surface-variant flex items-center gap-1">
                          <span>{w.item_count} items</span>
                          <span className="mx-1">•</span>
                          {w.is_public ? (
                            <span className="flex items-center gap-1 text-primary"><IonIcon icon={globe} /> Public</span>
                          ) : (
                            <span className="flex items-center gap-1"><IonIcon icon={lockClosed} /> Private</span>
                          )}
                        </p>
                      </div>
                      <IonIcon icon={listOutline} className="text-outline text-xl" />
                    </IonCardContent>
                  </IonCard>
                </IonItem>
                <IonItemOptions side="end">
                  <IonItemOption color="danger" onClick={(e: any) => handleDelete(w.id, e)}>
                    <IonIcon slot="icon-only" icon={trash} />
                  </IonItemOption>
                </IonItemOptions>
              </IonItemSliding>
            ))}
          </div>
        )}

        <IonFab vertical="bottom" horizontal="end" slot="fixed" className="mb-4 mr-4">
          <IonFabButton color="primary" onClick={handleCreate}>
            <IonIcon icon={add} />
          </IonFabButton>
        </IonFab>
      </IonContent>
    </IonPage>
  );
};

export default WishlistsPage;
