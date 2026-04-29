import React, { useState } from 'react';
import {
  IonPage, IonHeader, IonToolbar, IonTitle, IonContent,
  IonList, IonItem, IonLabel, IonSegment, IonSegmentButton,
  IonRefresher, IonRefresherContent, IonSkeletonText,
  useIonViewWillEnter, IonButton, IonCard, IonCardContent
} from '@ionic/react';
import { useHistory } from 'react-router-dom';
import { getAdminOrders } from '../../services/adminOrdersApi';
import type { AdminOrder, OrderStatus } from '../../types/admin';
import { formatPrice, formatDate, truncateId } from '../../utils/format';

export const STATUS_COLORS: Record<string, { bg: string; text: string }> = {
  awaiting_payment: { bg: '#fff3e0', text: '#e65100' },
  payment_failed:   { bg: '#fff3e0', text: '#e65100' },
  pending:          { bg: '#fffde7', text: '#f57f17' },
  confirmed:        { bg: '#e3f2fd', text: '#1565c0' },
  shipped:          { bg: '#f3e5f5', text: '#6a1b9a' },
  delivered:        { bg: '#e8f5e9', text: '#1b5e20' },
  cancelled:        { bg: '#ffebee', text: '#b71c1c' },
};

export const STATUS_LABELS: Record<string, string> = {
  awaiting_payment: 'Awaiting Payment',
  payment_failed:   'Payment Failed',
  pending:          'Pending',
  confirmed:        'Confirmed',
  shipped:          'Shipped',
  delivered:        'Delivered',
  cancelled:        'Cancelled',
};

const AdminOrdersPage: React.FC = () => {
  const history = useHistory();

  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [selectedStatus, setSelectedStatus] = useState<OrderStatus | 'all'>('all');
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadOrders = async (
    status = selectedStatus,
    targetPage = 1,
    isRefresh = false
  ) => {
    if (!isRefresh && targetPage === 1) setLoading(true);
    setError(null);
    try {
      const params = {
        limit: 20,
        page: targetPage,
        ...(status !== 'all' && { status }),
      };
      
      const res = await getAdminOrders(params as any);
      
      if (targetPage === 1) {
        setOrders(res.data);
      } else {
        setOrders(prev => [...prev, ...res.data]);
      }
      
      setPage(res.page);
      setHasMore(res.has_more);
    } catch (err: any) {
      console.error(err);
      setError(err.response?.data?.error || err.message || 'Failed to load orders');
    } finally {
      if (!isRefresh) setLoading(false);
      setLoadingMore(false);
    }
  };

  useIonViewWillEnter(() => {
    loadOrders('all', 1);
  });

  const handleRefresh = async (e: CustomEvent) => {
    await loadOrders(selectedStatus, 1, true);
    e.detail.complete();
  };

  const handleStatusChange = (status: OrderStatus | 'all') => {
    setSelectedStatus(status);
    loadOrders(status, 1);
  };

  const handleLoadMore = () => {
    if (loadingMore || !hasMore) return;
    setLoadingMore(true);
    loadOrders(selectedStatus, page + 1);
  };

  return (
    <IonPage>
      <IonHeader className="ion-no-border">
        <IonToolbar>
          <IonTitle style={{ fontFamily: 'var(--font-serif)', color: 'var(--color-rosemary-gold)' }}>
            Orders
          </IonTitle>
        </IonToolbar>
      </IonHeader>

      <IonContent className="bg-alabaster">
        <IonRefresher slot="fixed" onIonRefresh={handleRefresh}>
          <IonRefresherContent />
        </IonRefresher>

        <div className="bg-white p-2 border-b">
          <IonSegment 
            scrollable 
            value={selectedStatus} 
            onIonChange={e => handleStatusChange(e.detail.value as any)}
          >
            <IonSegmentButton value="all">
              <IonLabel>All</IonLabel>
            </IonSegmentButton>
            {Object.keys(STATUS_LABELS).map(status => (
              <IonSegmentButton key={status} value={status}>
                <IonLabel>{STATUS_LABELS[status]}</IonLabel>
              </IonSegmentButton>
            ))}
          </IonSegment>
        </div>

        {error ? (
          <IonCard color="danger">
            <IonCardContent>
              <p>{error}</p>
              <IonButton fill="outline" color="light" onClick={() => loadOrders(selectedStatus, 1)} className="mt-2">
                Retry
              </IonButton>
            </IonCardContent>
          </IonCard>
        ) : loading ? (
          <IonList>
            {[1, 2, 3, 4, 5].map(i => (
              <IonItem key={i}>
                <IonLabel>
                  <h3><IonSkeletonText animated style={{ width: '40%' }} /></h3>
                  <p><IonSkeletonText animated style={{ width: '60%' }} /></p>
                </IonLabel>
              </IonItem>
            ))}
          </IonList>
        ) : orders.length === 0 ? (
          <div className="text-center p-8 text-gray-500">
            <p>No {selectedStatus !== 'all' ? STATUS_LABELS[selectedStatus].toLowerCase() : ''} orders found.</p>
          </div>
        ) : (
          <IonList>
            {orders.map((order) => {
              const colors = STATUS_COLORS[order.status] || { bg: '#e0e0e0', text: '#424242' };
              const label = STATUS_LABELS[order.status] || order.status;
              
              return (
                <IonItem key={order.id} button onClick={() => history.push(`/admin/orders/${order.id}`)}>
                  <IonLabel>
                    <div className="flex justify-between items-start mb-1">
                      <h3 className="font-mono text-sm font-bold text-gray-800">
                        #{truncateId(order.id)}
                      </h3>
                      <span 
                        className="text-xs px-2 py-0.5 rounded-full font-medium"
                        style={{ backgroundColor: colors.bg, color: colors.text }}
                      >
                        {label}
                      </span>
                    </div>
                    <div className="flex justify-between items-center text-sm">
                      <span className="text-gray-900 font-medium">
                        {order.profiles?.display_name || 'Unknown Customer'}
                      </span>
                      <span className="text-gray-900 font-bold">
                        {formatPrice(order.total_amount)}
                      </span>
                    </div>
                    <p className="text-xs text-gray-500 mt-1">
                      {formatDate(order.created_at)}
                    </p>
                  </IonLabel>
                </IonItem>
              );
            })}
          </IonList>
        )}

        {hasMore && !loading && !error && (
          <div className="p-4 flex justify-center">
            <IonButton fill="outline" onClick={handleLoadMore} disabled={loadingMore}>
              {loadingMore ? 'Loading...' : 'Load More'}
            </IonButton>
          </div>
        )}
      </IonContent>
    </IonPage>
  );
};

export default AdminOrdersPage;
