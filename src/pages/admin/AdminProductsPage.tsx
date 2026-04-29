import React, { useState, useRef } from 'react';
import {
  IonPage,
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonList,
  IonItem,
  IonItemSliding,
  IonItemOptions,
  IonItemOption,
  IonLabel,
  IonSearchbar,
  IonSelect,
  IonSelectOption,
  IonSegment,
  IonSegmentButton,
  IonButton,
  IonIcon,
  IonFab,
  IonFabButton,
  IonRefresher,
  IonRefresherContent,
  IonSkeletonText,
  IonCard,
  IonCardContent,
  useIonViewWillEnter,
  useIonAlert,
} from '@ionic/react';
import { add, create, eyeOff } from 'ionicons/icons';
import { useHistory } from 'react-router-dom';
import { getAdminProducts, softDeleteProduct, seedProducts, ProductListParams } from '../../services/adminProductsApi';
import type { AdminProduct } from '../../types/admin';
import { VALID_CATEGORY_SLUGS } from '../../types/admin';
import { formatPrice } from '../../utils/format';
import { useFeedback } from '../../hooks/useFeedback';

const AdminProductsPage: React.FC = () => {
  const history = useHistory();
  const [presentAlert] = useIonAlert();
  const { showFeedback } = useFeedback();

  const [products, setProducts] = useState<AdminProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filters
  const [searchText, setSearchText] = useState('');
  const [category, setCategory] = useState<string>('all');
  const [available, setAvailable] = useState<'all' | 'true' | 'false'>('all');

  const searchTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const loadProducts = async (
    search = searchText,
    cat = category,
    avail = available,
    isRefresh = false
  ) => {
    if (!isRefresh) setLoading(true);
    setError(null);
    try {
      const params: ProductListParams = {};
      if (search) params.search = search;
      if (cat !== 'all') params.category = cat;
      if (avail !== 'all') params.available = avail;

      const data = await getAdminProducts(params);
      setProducts(data);
    } catch (err: any) {
      console.error(err);
      setError(err.response?.data?.error || err.message || 'Failed to load products');
    } finally {
      if (!isRefresh) setLoading(false);
    }
  };

  useIonViewWillEnter(() => {
    loadProducts();
  });

  const handleRefresh = async (e: CustomEvent) => {
    await loadProducts(searchText, category, available, true);
    e.detail.complete();
  };

  const handleSearchChange = (value: string | undefined | null) => {
    const val = value || '';
    setSearchText(val);
    
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }
    searchTimeoutRef.current = setTimeout(() => {
      loadProducts(val, category, available);
    }, 300);
  };

  const handleCategoryChange = (val: string) => {
    setCategory(val);
    loadProducts(searchText, val, available);
  };

  const handleAvailableChange = (val: 'all' | 'true' | 'false') => {
    setAvailable(val);
    loadProducts(searchText, category, val);
  };

  const handleDelete = (id: string) => {
    presentAlert({
      header: 'Confirm Hide',
      message: 'This hides the product from the catalog.',
      buttons: [
        { text: 'Cancel', role: 'cancel' },
        {
          text: 'Hide',
          role: 'destructive',
          handler: async () => {
            try {
              await softDeleteProduct(id);
              showFeedback({ message: 'Product hidden', haptic: 'success' });
              loadProducts();
            } catch (err: any) {
              showFeedback({ message: err.message, color: 'danger', haptic: 'error' });
            }
          },
        },
      ],
    });
  };

  const handleSeed = () => {
    presentAlert({
      header: 'Seed Products',
      message: 'This will insert the default product catalog. Continue?',
      buttons: [
        { text: 'Cancel', role: 'cancel' },
        {
          text: 'Continue',
          handler: async () => {
            try {
              const res = await seedProducts();
              showFeedback({ message: `${res.count} products seeded.`, haptic: 'success' });
              loadProducts();
            } catch (err: any) {
              if (err.response?.status === 409) {
                showFeedback({ message: 'Products already seeded.', color: 'warning', haptic: 'warning' });
              } else {
                showFeedback({ message: err.message, color: 'danger', haptic: 'error' });
              }
            }
          },
        },
      ],
    });
  };

  return (
    <IonPage>
      <IonHeader className="ion-no-border">
        <IonToolbar>
          <IonTitle style={{ fontFamily: 'var(--font-serif)', color: 'var(--color-rosemary-gold)' }}>
            Products
          </IonTitle>
          <IonButton slot="end" fill="clear" onClick={handleSeed}>
            Seed
          </IonButton>
        </IonToolbar>
      </IonHeader>

      <IonContent className="bg-alabaster">
        <IonRefresher slot="fixed" onIonRefresh={handleRefresh}>
          <IonRefresherContent />
        </IonRefresher>

        <div className="p-4 bg-white shadow-sm mb-4">
          <IonSearchbar
            value={searchText}
            onIonInput={(e) => handleSearchChange(e.detail.value)}
            placeholder="Search products..."
            className="mb-2"
          />
          <div className="flex gap-2">
            <IonSelect
              value={category}
              onIonChange={(e) => handleCategoryChange(e.detail.value)}
              className="flex-1 border rounded-md px-2"
              interface="popover"
            >
              <IonSelectOption value="all">All Categories</IonSelectOption>
              {VALID_CATEGORY_SLUGS.map((slug) => (
                <IonSelectOption key={slug} value={slug}>{slug}</IonSelectOption>
              ))}
            </IonSelect>
            <IonSegment
              value={available}
              onIonChange={(e) => handleAvailableChange(e.detail.value as any)}
              className="flex-1"
            >
              <IonSegmentButton value="all"><IonLabel>All</IonLabel></IonSegmentButton>
              <IonSegmentButton value="true"><IonLabel>Avail</IonLabel></IonSegmentButton>
              <IonSegmentButton value="false"><IonLabel>Unavail</IonLabel></IonSegmentButton>
            </IonSegment>
          </div>
        </div>

        {error ? (
          <IonCard color="danger">
            <IonCardContent>
              <p>{error}</p>
              <IonButton fill="outline" color="light" onClick={() => loadProducts()} className="mt-2">
                Retry
              </IonButton>
            </IonCardContent>
          </IonCard>
        ) : loading ? (
          <IonList>
            {[1, 2, 3, 4, 5].map((i) => (
              <IonItem key={i}>
                <IonSkeletonText animated style={{ width: '40px', height: '40px', borderRadius: '4px' }} slot="start" />
                <IonLabel>
                  <h3><IonSkeletonText animated style={{ width: '60%' }} /></h3>
                  <p><IonSkeletonText animated style={{ width: '40%' }} /></p>
                </IonLabel>
              </IonItem>
            ))}
          </IonList>
        ) : products.length === 0 ? (
          <div className="text-center p-8 text-gray-500">
            <p className="mb-4">No products found.</p>
            <IonButton onClick={() => history.push('/admin/products/new')}>
              Add Product
            </IonButton>
          </div>
        ) : (
          <IonList>
            {products.map((product) => (
              <IonItemSliding key={product.id}>
                <IonItem button onClick={() => history.push(`/admin/products/${product.id}`)}>
                  <div
                    slot="start"
                    className="w-10 h-10 bg-gray-200 rounded object-cover flex-shrink-0 bg-cover bg-center"
                    style={{ backgroundImage: `url(${product.image || 'https://via.placeholder.com/40'})` }}
                  />
                  <IonLabel>
                    <h3 className="font-bold text-gray-900" style={{ fontFamily: 'var(--font-sans)' }}>
                      {product.name}
                    </h3>
                    <p className="text-sm text-gray-600">
                      {formatPrice(product.price)} • Stock: {product.stock}
                    </p>
                  </IonLabel>
                  <div slot="end" className="flex flex-col items-end gap-1">
                    <span className="text-xs text-gray-500">{product.category_slug}</span>
                    <span className={`text-xs px-2 py-0.5 rounded-full ${
                      product.available 
                        ? 'bg-[#e8f5e9] text-green-800' 
                        : 'bg-[#ffebee] text-red-800'
                    }`}>
                      {product.available ? 'Available' : 'Hidden'}
                    </span>
                  </div>
                </IonItem>
                <IonItemOptions slot="end">
                  <IonItemOption color="primary" onClick={() => history.push(`/admin/products/${product.id}`)}>
                    <IonIcon slot="icon-only" icon={create} />
                  </IonItemOption>
                  <IonItemOption color="danger" onClick={() => handleDelete(product.id)}>
                    <IonIcon slot="icon-only" icon={eyeOff} />
                  </IonItemOption>
                </IonItemOptions>
              </IonItemSliding>
            ))}
          </IonList>
        )}

        <IonFab vertical="bottom" horizontal="end" slot="fixed" className="mb-14">
          <IonFabButton color="primary" onClick={() => history.push('/admin/products/new')}>
            <IonIcon icon={add} />
          </IonFabButton>
        </IonFab>
      </IonContent>
    </IonPage>
  );
};

export default AdminProductsPage;
