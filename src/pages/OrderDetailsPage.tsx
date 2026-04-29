import React, { useEffect } from 'react';
import {
  IonPage,
  IonContent,
  IonSpinner,
  IonIcon,
  IonButton,
} from '@ionic/react';
import { checkmarkCircle } from 'ionicons/icons';
import AppHeader from '../components/AppHeader';
import { useOrderStore } from '../stores/useOrderStore';
import { useCartStore } from '../stores/useCartStore';
import { useParams, useHistory } from 'react-router-dom';

const OrderDetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { currentOrder, loadOrderDetails, loading } = useOrderStore();
  const { addItem } = useCartStore();
  const history = useHistory();

  useEffect(() => {
    if (id) {
      loadOrderDetails(id);
    }
  }, [id, loadOrderDetails]);

  if (loading || !currentOrder) {
    return (
      <IonPage>
        <AppHeader title="Order Details" />
        <IonContent>
          <div className="flex h-full items-center justify-center">
            <IonSpinner name="crescent" />
          </div>
        </IonContent>
      </IonPage>
    );
  }

  const { order, items, address, payment } = currentOrder;

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleString('en-US', {
      month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit'
    });
  };

  const getStatusIndex = (status: string) => {
    if (status === 'awaiting_payment') return 0;
    if (status === 'pending') return 1;
    if (status === 'confirmed') return 2;
    if (status === 'shipped') return 3;
    if (status === 'delivered') return 4;
    return -1;
  };

  const statusIndex = getStatusIndex(order.status);
  
  const handleReorder = () => {
    items.forEach(item => {
      addItem({
        id: item.product_id,
        name: item.product_name,
        price: item.price,
        image: item.image
      }, item.quantity);
    });
    history.push('/tabs/cart');
  };

  return (
    <IonPage>
      <AppHeader title="Order Details" />
      <IonContent className="ion-padding bg-surface">
        <div className="max-w-xl mx-auto pb-24 space-y-6">
          
          <div className="text-center mb-6 mt-2">
            <p className="text-xs uppercase tracking-widest text-on-surface-variant mb-1">Order ID</p>
            <h2 className="font-sans font-bold text-xl text-on-surface">{order.id}</h2>
            <p className="text-sm text-on-surface-variant mt-1">{formatDate(order.created_at)}</p>
          </div>

          {/* Timeline */}
          {order.status !== 'payment_failed' && order.status !== 'cancelled' && (
            <div className="bg-surface-container-low rounded-xl p-6">
              <h3 className="font-serif text-lg font-medium text-on-surface mb-6">Status</h3>
              <div className="relative border-l-2 border-outline-variant ml-3 space-y-8">
                {order.payment_method === 'ewallet' && (
                  <div className="relative pl-6">
                    <div className={`absolute -left-[9px] w-4 h-4 rounded-full ${statusIndex >= 0 ? 'bg-primary' : 'bg-outline-variant'} border-4 border-surface`}></div>
                    <p className={`text-sm font-bold uppercase tracking-wider ${statusIndex >= 0 ? 'text-primary' : 'text-on-surface-variant'}`}>Awaiting Payment</p>
                  </div>
                )}
                <div className="relative pl-6">
                  <div className={`absolute -left-[9px] w-4 h-4 rounded-full ${statusIndex >= 1 ? 'bg-primary' : 'bg-outline-variant'} border-4 border-surface`}></div>
                  <p className={`text-sm font-bold uppercase tracking-wider ${statusIndex >= 1 ? 'text-primary' : 'text-on-surface-variant'}`}>Pending</p>
                </div>
                <div className="relative pl-6">
                  <div className={`absolute -left-[9px] w-4 h-4 rounded-full ${statusIndex >= 2 ? 'bg-primary' : 'bg-outline-variant'} border-4 border-surface`}></div>
                  <p className={`text-sm font-bold uppercase tracking-wider ${statusIndex >= 2 ? 'text-primary' : 'text-on-surface-variant'}`}>Confirmed</p>
                </div>
                <div className="relative pl-6">
                  <div className={`absolute -left-[9px] w-4 h-4 rounded-full ${statusIndex >= 3 ? 'bg-primary' : 'bg-outline-variant'} border-4 border-surface`}></div>
                  <p className={`text-sm font-bold uppercase tracking-wider ${statusIndex >= 3 ? 'text-primary' : 'text-on-surface-variant'}`}>Shipped</p>
                </div>
                <div className="relative pl-6">
                  <div className={`absolute -left-[9px] w-4 h-4 rounded-full ${statusIndex >= 4 ? 'bg-primary' : 'bg-outline-variant'} border-4 border-surface`}></div>
                  <p className={`text-sm font-bold uppercase tracking-wider ${statusIndex >= 4 ? 'text-primary' : 'text-on-surface-variant'}`}>Delivered</p>
                </div>
              </div>
            </div>
          )}

          {/* Items */}
          <div className="bg-surface-container-low rounded-xl p-6">
            <h3 className="font-serif text-lg font-medium text-on-surface mb-4">Items Ordered</h3>
            <div className="space-y-4">
              {items.map((item, idx) => (
                <div key={idx} className="flex gap-4 items-center">
                  <img src={item.image || '/placeholder-product.jpg'} alt={item.product_name} className="w-16 h-16 object-cover rounded bg-white" />
                  <div className="flex-1">
                    <h4 className="font-sans font-medium text-on-surface text-sm">{item.product_name}</h4>
                    <p className="text-sm text-on-surface-variant">Qty: {item.quantity}</p>
                  </div>
                  <div className="font-sans font-medium text-on-surface">
                    ₱{((item.price * item.quantity) / 100).toFixed(2)}
                  </div>
                </div>
              ))}
            </div>
            <div className="border-t border-outline-variant mt-4 pt-4 space-y-2">
              <div className="flex justify-between text-sm text-on-surface-variant">
                <span>Subtotal</span>
                <span>₱{(order.subtotal / 100).toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-sm text-on-surface-variant">
                <span>Delivery Fee</span>
                <span>₱{(order.delivery_fee / 100).toFixed(2)}</span>
              </div>
              <div className="flex justify-between font-bold text-lg text-[#755848] pt-2">
                <span>Total</span>
                <span>₱{(order.total_amount / 100).toFixed(2)}</span>
              </div>
            </div>
          </div>

          {/* Address */}
          <div className="bg-surface-container-low rounded-xl p-6">
            <h3 className="font-serif text-lg font-medium text-on-surface mb-4">Delivery Details</h3>
            {address ? (
              <>
                <p className="font-medium font-sans text-on-surface">{address.recipient_name}</p>
                <p className="text-sm text-on-surface-variant mt-1">{address.phone}</p>
                <p className="text-sm text-on-surface-variant mt-1 leading-relaxed">
                  {address.street}, {address.barangay}<br />
                  {address.city_municipality}, {address.province} {address.postal_code}
                </p>
              </>
            ) : (
              <p className="text-sm text-on-surface-variant italic">Address details unavailable.</p>
            )}
          </div>

          {/* Payment */}
          <div className="bg-surface-container-low rounded-xl p-6">
            <h3 className="font-serif text-lg font-medium text-on-surface mb-4">Payment Information</h3>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-sm text-on-surface-variant">Method</span>
                <span className="text-sm font-medium text-on-surface uppercase">{order.payment_method === 'cod' ? 'Cash on Delivery' : 'E-Wallet'}</span>
              </div>
              {payment && (
                <div className="flex justify-between">
                  <span className="text-sm text-on-surface-variant">Status</span>
                  <span className={`text-sm font-bold uppercase tracking-wider ${payment.status === 'paid' ? 'text-green-600' : payment.status === 'failed' ? 'text-red-600' : 'text-amber-600'}`}>
                    {payment.status}
                  </span>
                </div>
              )}
            </div>
          </div>

          {order.status === 'delivered' && (
            <IonButton
              expand="block"
              onClick={handleReorder}
              style={{
                '--background': '#755848',
                fontFamily: "'Manrope', system-ui, sans-serif",
                fontWeight: 600,
                textTransform: 'uppercase' as const,
                letterSpacing: '0.1em',
              }}
              className="mt-8"
            >
              Reorder Items
            </IonButton>
          )}

        </div>
      </IonContent>
    </IonPage>
  );
};

export default OrderDetailsPage;
