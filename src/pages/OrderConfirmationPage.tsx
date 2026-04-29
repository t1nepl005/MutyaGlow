import React, { useEffect, useState } from 'react';
import { 
  IonPage, 
  IonHeader, 
  IonToolbar, 
  IonTitle, 
  IonContent,
  IonButton,
  IonSpinner
} from '@ionic/react';
import { useParams, useHistory } from 'react-router-dom';
import { CheckCircle2, ArrowRight, Clock } from 'lucide-react';
import { fetchOrder } from '../services/checkout';
import { formatPrice } from '../utils/formatPrice';
import type { Order, Payment } from '../models';

interface OrderPageData {
  order: Order;
  items: { product_id: string; quantity: number; price: number; name?: string }[];
  payment: Payment | null;
}

const OrderConfirmationPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const history = useHistory();
  const [orderData, setOrderData] = useState<OrderPageData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadOrder = async () => {
      try {
        const data = await fetchOrder(id);
        setOrderData(data);
        return data;
      } catch (error) {
        console.error(error);
        return null;
      } finally {
        setLoading(false);
      }
    };

    let intervalId: NodeJS.Timeout;
    let attempts = 0;

    const initialLoad = async () => {
      const data = await loadOrder();
      
      if (data?.order?.status === 'awaiting_payment') {
        intervalId = setInterval(async () => {
          attempts++;
          const newData = await loadOrder();
          if (newData?.order?.status !== 'awaiting_payment' || attempts >= 3) {
            clearInterval(intervalId);
          }
        }, 5000);
      }
    };
    
    initialLoad();

    return () => {
      if (intervalId) clearInterval(intervalId);
    };
  }, [id]);

  return (
    <IonPage>
      <IonHeader className="ion-no-border">
        <IonToolbar>
          <IonTitle className="font-serif text-xl font-medium text-on-surface text-center">
            Order Complete
          </IonTitle>
        </IonToolbar>
      </IonHeader>

      <IonContent color="background">
        {loading ? (
          <div className="flex justify-center items-center h-full">
            <IonSpinner name="crescent" />
          </div>
        ) : !orderData ? (
          <div className="flex flex-col justify-center items-center h-full px-4 text-center">
            <h2 className="font-serif text-2xl mb-2 text-on-surface">Order Not Found</h2>
            <p className="text-on-surface-variant mb-6">We couldn't find the details for this order.</p>
            <IonButton onClick={() => history.replace('/tabs/home')}>Go Home</IonButton>
          </div>
        ) : (
          <div className="max-w-lg mx-auto px-4 py-8 flex flex-col items-center">
            {orderData.order.status === 'awaiting_payment' ? (
              <>
                <div className="w-20 h-20 bg-amber-50 rounded-full flex items-center justify-center mb-6">
                  <Clock className="w-10 h-10 text-amber-600" />
                </div>
                <h1 className="font-serif text-3xl font-medium text-on-surface mb-2 text-center">
                  Awaiting Payment
                </h1>
                <p className="text-on-surface-variant text-center mb-8">
                  Your order has been placed. Please complete your e-wallet payment.<br/>
                  Order ID: <span className="font-mono text-xs ml-1 bg-surface-variant px-1.5 py-0.5 rounded">{id}</span>
                </p>
              </>
            ) : (
              <>
                <div className="w-20 h-20 bg-green-50 rounded-full flex items-center justify-center mb-6">
                  <CheckCircle2 className="w-10 h-10 text-green-600" />
                </div>
                <h1 className="font-serif text-3xl font-medium text-on-surface mb-2 text-center">
                  Thank you!
                </h1>
                <p className="text-on-surface-variant text-center mb-8">
                  {orderData.order.payment_method === 'cod' 
                    ? "Your order has been successfully placed." 
                    : "Your payment has been confirmed and your order is being processed."}<br/>
                  Order ID: <span className="font-mono text-xs ml-1 bg-surface-variant px-1.5 py-0.5 rounded">{id}</span>
                </p>
              </>
            )}

            <div className="w-full bg-surface border border-outline-variant rounded-xl p-6 mb-8">
              <div className="text-center mb-6">
                <div className="text-sm text-on-surface-variant mb-1">
                  {orderData.order.status === 'awaiting_payment' 
                    ? 'Total Amount' 
                    : orderData.order.payment_method === 'cod' 
                      ? 'Total Amount to Pay (COD)' 
                      : 'Total Amount Paid'}
                </div>
                <div className="font-serif text-4xl text-primary font-medium">
                  {formatPrice(orderData.order.total_amount)}
                </div>
              </div>

              <div className="space-y-4">
                <h3 className="font-medium text-on-surface text-sm uppercase tracking-wider">Items Ordered</h3>
                <div className="space-y-3">
                  {orderData.items.map((item: any, idx: number) => (
                    <div key={idx} className="flex justify-between text-sm">
                      <div className="flex">
                        <span className="font-medium mr-2 text-on-surface-variant">{item.quantity}x</span>
                        <span className="text-on-surface truncate max-w-[200px]">{item.name || 'Product'}</span>
                      </div>
                      <span className="font-medium">{formatPrice(item.price * item.quantity)}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <IonButton 
              className="w-full h-12 mb-4" 
              color="primary"
              onClick={() => history.replace('/tabs/account')}
            >
              View Order History
              <ArrowRight className="w-4 h-4 ml-2" />
            </IonButton>
            
            <IonButton 
              className="w-full h-12" 
              fill="clear"
              color="medium"
              onClick={() => history.replace('/tabs/home')}
            >
              Continue Shopping
            </IonButton>
          </div>
        )}
      </IonContent>
    </IonPage>
  );
};

export default OrderConfirmationPage;
