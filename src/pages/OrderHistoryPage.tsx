import React, { useEffect } from 'react';
import {
  IonPage,
  IonContent,
  IonRefresher,
  IonRefresherContent,
  IonSpinner,
  IonIcon,
  IonItemGroup,
  IonItemDivider,
} from '@ionic/react';
import { bagHandleOutline } from 'ionicons/icons';
import AppHeader from '../components/AppHeader';
import { useOrderStore } from '../stores/useOrderStore';
import { useHistory } from 'react-router-dom';

const OrderHistoryPage: React.FC = () => {
  const { orders, loadOrders, loading } = useOrderStore();
  const history = useHistory();

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  const handleRefresh = async (e: any) => {
    await loadOrders();
    e.detail.complete();
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'awaiting_payment': return 'bg-amber-100 text-amber-800 border-amber-200';
      case 'pending': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'confirmed': return 'bg-teal-100 text-teal-800 border-teal-200';
      case 'payment_failed': return 'bg-red-100 text-red-800 border-red-200';
      case 'shipped': return 'bg-[#755848]/10 text-[#755848] border-[#755848]/20';
      case 'delivered': return 'bg-green-100 text-green-800 border-green-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const formatStatus = (status: string) => {
    return status.split('_').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
  };

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('en-US', {
      month: 'short', day: 'numeric', year: 'numeric'
    });
  };

  if (loading && orders.length === 0) {
    return (
      <IonPage>
        <AppHeader title="My Orders" />
        <IonContent>
          <div className="flex h-full items-center justify-center">
            <IonSpinner name="crescent" />
          </div>
        </IonContent>
      </IonPage>
    );
  }

  return (
    <IonPage>
      <AppHeader title="My Orders" />
      <IonContent className="ion-padding bg-surface">
        <IonRefresher slot="fixed" onIonRefresh={handleRefresh}>
          <IonRefresherContent />
        </IonRefresher>

        <div className="max-w-xl mx-auto pb-8">
          {orders.length === 0 ? (
            <div className="text-center py-16 px-4">
              <div className="w-16 h-16 rounded-full bg-surface-variant/50 flex items-center justify-center mx-auto mb-4 text-on-surface-variant">
                <IonIcon icon={bagHandleOutline} className="w-8 h-8" />
              </div>
              <h3 className="font-serif text-xl font-medium text-on-surface mb-2">No orders yet</h3>
              <p className="text-on-surface-variant font-sans text-sm">
                When you place orders, they will appear here.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {orders.map((order) => (
                <div 
                  key={order.id} 
                  className="bg-surface border border-outline-variant rounded-xl p-4 flex flex-col gap-3 active:bg-surface-variant/30 cursor-pointer"
                  onClick={() => history.push(`/tabs/account/orders/${order.id}`)}
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <span className="text-xs text-on-surface-variant font-sans uppercase tracking-wider block mb-1">
                        {formatDate(order.created_at)}
                      </span>
                      <span className="font-medium font-sans text-on-surface">
                        ORD-{order.id.split('-')[0].toUpperCase()}
                      </span>
                    </div>
                    <span className={`text-xs font-bold uppercase tracking-wider px-2.5 py-1 rounded-full border ${getStatusColor(order.status)}`}>
                      {formatStatus(order.status)}
                    </span>
                  </div>
                  
                  <div className="flex justify-between items-end border-t border-outline-variant pt-3 mt-1">
                    <span className="text-on-surface-variant text-sm font-sans">
                      Tap to view details
                    </span>
                    <div className="text-right">
                      <span className="block text-xs text-on-surface-variant mb-0.5 uppercase tracking-widest">Total</span>
                      <span className="font-serif font-medium text-lg text-[#755848]">
                        ₱{(order.total_amount / 100).toFixed(2)}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </IonContent>
    </IonPage>
  );
};

export default OrderHistoryPage;
