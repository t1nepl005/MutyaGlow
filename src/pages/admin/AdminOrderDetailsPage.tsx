import React, { useState } from 'react';
import {
  IonPage, IonHeader, IonToolbar, IonTitle, IonContent, IonButtons, IonBackButton,
  IonCard, IonCardHeader, IonCardTitle, IonCardContent, IonItem, IonLabel, IonNote, IonList,
  IonButton, IonSpinner, useIonViewWillEnter, useIonAlert, IonIcon
} from '@ionic/react';
import { personOutline, locationOutline, cartOutline, receiptOutline, cardOutline, timeOutline } from 'ionicons/icons';
import { useParams, useHistory } from 'react-router-dom';
import { getAdminOrder, updateOrderStatus } from '../../services/adminOrdersApi';
import type { AdminOrderDetail, OrderStatus, OrderItem } from '../../types/admin';
import { VALID_STATUS_TRANSITIONS } from '../../types/admin';
import { formatPrice, formatDateTime } from '../../utils/format';
import { STATUS_COLORS, STATUS_LABELS } from './AdminOrdersPage';
import { useFeedback } from '../../hooks/useFeedback';

const METHOD_LABELS: Record<string, string> = {
  cod: 'Cash on Delivery',
  ewallet: 'E-Wallet (Xendit)',
  gcash: 'GCash',
};

const ACTION_LABELS: Partial<Record<OrderStatus, string>> = {
  pending:   'Mark as Pending',
  confirmed: 'Confirm Order',
  shipped:   'Mark as Shipped',
  delivered: 'Mark as Delivered',
  cancelled: 'Cancel Order',
};

const AdminOrderDetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const history = useHistory();
  const [presentAlert] = useIonAlert();
  const { showFeedback } = useFeedback();

  const [order, setOrder] = useState<AdminOrderDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState<OrderStatus | null>(null);

  const loadOrder = async () => {
    try {
      setLoading(true);
      const data = await getAdminOrder(id);
      setOrder(data);
    } catch (err: any) {
      presentAlert({
        header: 'Error',
        message: err.response?.data?.error || err.message || 'Failed to load order',
        buttons: ['OK'],
      });
      history.goBack();
    } finally {
      setLoading(false);
    }
  };

  useIonViewWillEnter(() => {
    loadOrder();
  });

  const handleUpdateStatus = (newStatus: OrderStatus) => {
    if (newStatus === 'cancelled') {
      presentAlert({
        header: 'Cancel Order',
        message: 'Are you sure you want to cancel this order?',
        buttons: [
          { text: 'No', role: 'cancel' },
          {
            text: 'Yes, Cancel',
            role: 'destructive',
            handler: () => performUpdate(newStatus)
          }
        ]
      });
    } else {
      performUpdate(newStatus);
    }
  };

  const performUpdate = async (newStatus: OrderStatus) => {
    try {
      setUpdating(newStatus);
      await updateOrderStatus(id, newStatus);
      showFeedback({
        message: `Status updated to ${STATUS_LABELS[newStatus]}`,
        color: 'success',
        haptic: 'success'
      });
      await loadOrder();
    } catch (err: any) {
      presentAlert({
        header: 'Update Failed',
        message: err.response?.data?.error || err.message,
        buttons: ['OK']
      });
    } finally {
      setUpdating(null);
    }
  };

  if (loading || !order) {
    return (
      <IonPage>
        <IonHeader><IonToolbar><IonTitle>Loading...</IonTitle></IonToolbar></IonHeader>
        <IonContent className="ion-text-center"><IonSpinner style={{ marginTop: '40vh' }} /></IonContent>
      </IonPage>
    );
  }

  const address = order.address;
  const items = (order.items as any) as OrderItem[];
  const payments = Array.isArray(order.payments) ? order.payments : [];
  const activePayment = payments.length > 0 ? payments[0] : null;

  const currentColors = STATUS_COLORS[order.status] || { bg: '#e0e0e0', text: '#424242' };
  const nextStatuses = VALID_STATUS_TRANSITIONS[order.status] || [];

  return (
    <IonPage>
      <IonHeader className="ion-no-border">
        <IonToolbar>
          <IonButtons slot="start">
            <IonBackButton defaultHref="/admin/orders" />
          </IonButtons>
          <IonTitle style={{ fontFamily: 'var(--font-serif)', color: 'var(--color-rosemary-gold)' }}>
            Order Details
          </IonTitle>
        </IonToolbar>
      </IonHeader>

      <IonContent className="bg-alabaster">
        <div className="max-w-3xl mx-auto p-4 space-y-4">
          
          {/* Metadata */}
          <div className="text-center mb-4">
            <h2 className="text-xl font-mono font-bold text-gray-800">#{order.id}</h2>
            <p className="text-xs text-gray-500 flex items-center justify-center gap-1 mt-1">
              <IonIcon icon={timeOutline} />
              Placed on {formatDateTime(order.created_at)}
            </p>
          </div>

          {/* F. Status & Actions */}
          <IonCard className="m-0 shadow-sm border">
            <IonCardContent className="text-center">
              <div className="mb-4">
                <span className="text-sm text-gray-500 block mb-2">Current Status</span>
                <span 
                  className="px-4 py-2 rounded-full font-bold text-base shadow-sm inline-block"
                  style={{ backgroundColor: currentColors.bg, color: currentColors.text }}
                >
                  {STATUS_LABELS[order.status] || order.status}
                </span>
              </div>
              
              <div className="flex flex-wrap gap-2 justify-center mt-6">
                {nextStatuses.length === 0 ? (
                  <p className="text-sm text-gray-500 italic">
                    {order.status === 'cancelled' ? 'This order was cancelled.' : 'This order is complete.'}
                  </p>
                ) : (
                  nextStatuses.map(status => (
                    <IonButton 
                      key={status}
                      color={status === 'cancelled' ? 'danger' : 'primary'}
                      fill={status === 'cancelled' ? 'outline' : 'solid'}
                      onClick={() => handleUpdateStatus(status)}
                      disabled={updating !== null}
                    >
                      {updating === status ? <IonSpinner name="dots" /> : (ACTION_LABELS[status] || status)}
                    </IonButton>
                  ))
                )}
              </div>
            </IonCardContent>
          </IonCard>

          {/* A. Customer Information */}
          <IonCard className="m-0 shadow-sm border">
            <IonCardHeader className="pb-0">
              <IonCardTitle className="text-base flex items-center gap-2">
                <IonIcon icon={personOutline} /> Customer Information
              </IonCardTitle>
            </IonCardHeader>
            <IonCardContent className="pt-2">
              <p className="font-medium text-gray-900">{order.profile?.display_name || 'N/A'}</p>
              <p className="text-gray-600">{order.profile?.phone || 'N/A'}</p>
            </IonCardContent>
          </IonCard>

          {/* B. Delivery Address */}
          {address && (
            <IonCard className="m-0 shadow-sm border">
              <IonCardHeader className="pb-0">
                <IonCardTitle className="text-base flex items-center gap-2">
                  <IonIcon icon={locationOutline} /> Delivery Address
                </IonCardTitle>
              </IonCardHeader>
              <IonCardContent className="pt-2">
                <p className="font-medium text-gray-900">{address.recipient_name} — {address.phone}</p>
                <p className="text-gray-600">{address.street}, {address.barangay}</p>
                <p className="text-gray-600">{address.city_municipality}, {address.province} {address.postal_code}</p>
              </IonCardContent>
            </IonCard>
          )}

          {/* C. Order Items */}
          <IonCard className="m-0 shadow-sm border">
            <IonCardHeader className="pb-0">
              <IonCardTitle className="text-base flex items-center gap-2">
                <IonIcon icon={cartOutline} /> Order Items
              </IonCardTitle>
            </IonCardHeader>
            <IonCardContent className="p-0">
              <IonList lines="full" className="py-0">
                {items?.map((item) => (
                  <IonItem key={item.product_id}>
                    <IonLabel>
                      <h3 className="font-bold text-gray-900">{item.name}</h3>
                      <p className="text-gray-600">Qty: {item.quantity} × {formatPrice(item.price)}</p>
                    </IonLabel>
                    <IonNote slot="end" color="dark" className="font-medium">
                      {formatPrice(item.price * item.quantity)}
                    </IonNote>
                  </IonItem>
                ))}
              </IonList>
            </IonCardContent>
          </IonCard>

          {/* D. Order Summary */}
          <IonCard className="m-0 shadow-sm border bg-gray-50">
            <IonCardHeader className="pb-0">
              <IonCardTitle className="text-base flex items-center gap-2">
                <IonIcon icon={receiptOutline} /> Order Summary
              </IonCardTitle>
            </IonCardHeader>
            <IonCardContent className="pt-4">
              <div className="space-y-2">
                <div className="flex justify-between text-gray-600">
                  <span>Subtotal</span>
                  <span>{formatPrice(order.subtotal)}</span>
                </div>
                <div className="flex justify-between text-gray-600 pb-2 border-b">
                  <span>Delivery Fee</span>
                  <span>{formatPrice(order.delivery_fee)}</span>
                </div>
                <div className="flex justify-between text-lg font-bold text-gray-900 pt-2">
                  <span>Total</span>
                  <span style={{ color: 'var(--color-rosemary-gold)' }}>{formatPrice(order.total_amount)}</span>
                </div>
              </div>
            </IonCardContent>
          </IonCard>

          {/* E. Payment Details */}
          {activePayment && (
            <IonCard className="m-0 shadow-sm border">
              <IonCardHeader className="pb-0">
                <IonCardTitle className="text-base flex items-center gap-2">
                  <IonIcon icon={cardOutline} /> Payment Details
                </IonCardTitle>
              </IonCardHeader>
              <IonCardContent className="pt-2">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <span className="text-xs text-gray-500 block">Method</span>
                    <span className="font-medium">{METHOD_LABELS[activePayment.method] || activePayment.method}</span>
                  </div>
                  <div>
                    <span className="text-xs text-gray-500 block">Status</span>
                    <span 
                      className="px-2 py-0.5 rounded-full text-xs font-medium"
                      style={{ 
                        backgroundColor: STATUS_COLORS[activePayment.status]?.bg || '#eee', 
                        color: STATUS_COLORS[activePayment.status]?.text || '#333' 
                      }}
                    >
                      {activePayment.status.toUpperCase()}
                    </span>
                  </div>
                  {(activePayment.xendit_external_id || activePayment.xendit_invoice_id) && (
                    <div className="col-span-2">
                      <span className="text-xs text-gray-500 block">Xendit Reference</span>
                      <span className="font-mono text-sm break-all">
                        {activePayment.xendit_external_id || activePayment.xendit_invoice_id}
                      </span>
                    </div>
                  )}
                  <div className="col-span-2">
                    <span className="text-xs text-gray-500 block">Paid At</span>
                    <span className="text-sm">
                      {activePayment.paid_at ? formatDateTime(activePayment.paid_at) : 'Not yet paid'}
                    </span>
                  </div>
                </div>
              </IonCardContent>
            </IonCard>
          )}
          
        </div>
      </IonContent>
    </IonPage>
  );
};

export default AdminOrderDetailsPage;
