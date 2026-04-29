import React, { useEffect, useState } from 'react';
import { IonPage, IonContent, IonButton } from '@ionic/react';
import { useLocation, useHistory } from 'react-router-dom';
import { XCircle } from 'lucide-react';

const CheckoutCancelPage: React.FC = () => {
  const location = useLocation();
  const history = useHistory();
  const [orderId, setOrderId] = useState<string | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const id = params.get('order_id');
    if (id) setOrderId(id);
  }, [location]);

  return (
    <IonPage>
      <IonContent className="ion-padding">
        <div className="flex flex-col justify-center items-center h-full space-y-6">
          <XCircle className="w-24 h-24 text-red-500" />
          <h2 className="text-2xl font-serif text-on-surface">Payment Cancelled</h2>
          <p className="text-on-surface-variant text-center px-6">
            Your payment was not completed. You can try again or use a different payment method.
          </p>
          {orderId && (
            <IonButton expand="block" onClick={() => history.replace(`/order-confirmation/${orderId}`)}>
              View Order to Retry
            </IonButton>
          )}
          <IonButton expand="block" fill="clear" onClick={() => history.replace('/tabs/home')}>
            Return to Home
          </IonButton>
        </div>
      </IonContent>
    </IonPage>
  );
};

export default CheckoutCancelPage;
