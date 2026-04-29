import React, { useEffect, useState } from 'react';
import { IonPage, IonContent, IonButton, IonSpinner } from '@ionic/react';
import { useLocation, useHistory } from 'react-router-dom';
import { CheckCircle } from 'lucide-react';
import { useCartStore } from '../stores/useCartStore';

const CheckoutSuccessPage: React.FC = () => {
  const location = useLocation();
  const history = useHistory();
  const [orderId, setOrderId] = useState<string | null>(null);
  const { clearCart } = useCartStore();

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const id = params.get('order_id');
    if (id) {
      setOrderId(id);
      clearCart();
    }
  }, [location, clearCart]);

  return (
    <IonPage>
      <IonContent className="ion-padding">
        <div className="flex flex-col justify-center items-center h-full space-y-6">
          <CheckCircle className="w-24 h-24 text-green-500" />
          <h2 className="text-2xl font-serif text-on-surface">Payment Successful</h2>
          <p className="text-on-surface-variant text-center px-6">
            Your payment has been successfully processed. Thank you for your purchase.
          </p>
          {orderId ? (
            <IonButton expand="block" onClick={() => history.replace(`/order-confirmation/${orderId}`)}>
              View Order
            </IonButton>
          ) : (
            <>
              <p className="text-on-surface-variant text-sm">Could not retrieve your order ID.</p>
              <IonButton expand="block" fill="clear" onClick={() => history.replace('/tabs/home')}>
                Go to Home
              </IonButton>
            </>
          )}
        </div>
      </IonContent>
    </IonPage>
  );
};

export default CheckoutSuccessPage;
