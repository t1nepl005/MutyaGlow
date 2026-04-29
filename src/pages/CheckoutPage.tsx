import React, { useState } from 'react';
import { 
  IonPage, 
  IonHeader, 
  IonToolbar, 
  IonTitle, 
  IonContent,
  IonButton,
  IonButtons,
  IonBackButton
} from '@ionic/react';
import { useHistory } from 'react-router-dom';
import { useCartStore } from '../stores/useCartStore';
import { formatPrice } from '../utils/formatPrice';
import AddressPicker from '../components/checkout/AddressPicker';
import DeliveryPicker from '../components/checkout/DeliveryPicker';
import PaymentMethodPicker, { PaymentMethod, EWALLET_OPTIONS } from '../components/checkout/PaymentMethodPicker';
import type { DeliveryService } from '../models';
import { placeOrderCod, placeOrderEwallet, EWalletChannelCode } from '../services/checkout';
import { useFeedback } from '../hooks/useFeedback';

const CheckoutPage: React.FC = () => {
  const history = useHistory();
  const { items, subtotal, clearCart } = useCartStore();
  const [selectedAddressId, setSelectedAddressId] = useState<string | null>(null);
  const [selectedDelivery, setSelectedDelivery] = useState<DeliveryService | null>(null);
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<PaymentMethod>('cod');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { showFeedback } = useFeedback();

  // If cart is empty, redirect back to cart
  if (items.length === 0) {
    history.replace('/tabs/cart');
    return null;
  }

  const deliveryFee = selectedDelivery?.pricing || 0;
  const total = subtotal + deliveryFee;

  const handlePlaceOrder = async () => {
    if (!selectedAddressId) {
      showFeedback({ message: 'Please select a delivery address', haptic: 'error', color: 'danger' });
      return;
    }
    if (!selectedDelivery) {
      showFeedback({ message: 'Please select a delivery method', haptic: 'error', color: 'danger' });
      return;
    }

    setIsSubmitting(true);
    try {
      if (selectedPaymentMethod === 'cod') {
        const { orderId } = await placeOrderCod({
          addressId: selectedAddressId,
          deliveryFee,
          items: items.map(i => ({ product_id: i.product_id, quantity: i.quantity }))
        });
        clearCart();
        showFeedback({ message: 'Order placed!', haptic: 'success', color: 'success' });
        history.replace(`/order-confirmation/${orderId}`);
        setIsSubmitting(false);
      } else {
        const { checkoutUrl } = await placeOrderEwallet({
          addressId: selectedAddressId,
          deliveryFee,
          items: items.map(i => ({ product_id: i.product_id, quantity: i.quantity })),
          channelCode: selectedPaymentMethod as EWalletChannelCode
        });
        // DO NOT clearCart() here - will clear on successful return
        window.location.href = checkoutUrl;
        return; // exit before finally runs
      }
    } catch (error: any) {
      console.error(error);
      showFeedback({ 
        message: error.response?.data?.error || error.message || 'Failed to place order. Please try again.', 
        haptic: 'error', 
        color: 'danger' 
      });
      setIsSubmitting(false);
    }
  };

  return (
    <IonPage>
      <IonHeader className="ion-no-border border-b border-outline-variant">
        <IonToolbar>
          <IonButtons slot="start">
            <IonBackButton defaultHref="/tabs/cart" />
          </IonButtons>
          <IonTitle className="font-serif text-xl font-medium text-on-surface">Checkout</IonTitle>
        </IonToolbar>
      </IonHeader>

      <IonContent color="background" className="ion-padding">
        <div className="max-w-lg mx-auto space-y-6 pb-24">
          <AddressPicker 
            selectedAddressId={selectedAddressId} 
            onSelect={setSelectedAddressId} 
          />

          <DeliveryPicker 
            selectedService={selectedDelivery} 
            onSelect={setSelectedDelivery} 
          />

          <PaymentMethodPicker
            selectedMethod={selectedPaymentMethod}
            onSelect={setSelectedPaymentMethod}
          />

          <div className="bg-surface border border-outline-variant rounded-xl overflow-hidden mt-6">
            <div className="p-4 border-b border-outline-variant bg-surface-variant/30">
              <h3 className="font-medium font-serif text-on-surface">Order Summary</h3>
            </div>
            <div className="p-4 space-y-3">
              {items.map(item => (
                <div key={item.product_id} className="flex justify-between text-sm">
                  <div className="flex text-on-surface">
                    <span className="font-medium mr-2">{item.quantity}x</span>
                    <span className="truncate max-w-[180px]">{item.name}</span>
                  </div>
                  <span className="text-on-surface-variant">{formatPrice(item.price * item.quantity)}</span>
                </div>
              ))}
              
              <div className="border-t border-outline-variant pt-3 mt-3 space-y-2">
                <div className="flex justify-between text-sm text-on-surface-variant">
                  <span>Subtotal</span>
                  <span>{formatPrice(subtotal)}</span>
                </div>
                <div className="flex justify-between text-sm text-on-surface-variant">
                  <span>Delivery Fee</span>
                  <span>{formatPrice(deliveryFee)}</span>
                </div>
                <div className="flex justify-between font-medium text-lg text-on-surface pt-2">
                  <span>Total</span>
                  <span className="text-primary">{formatPrice(total)}</span>
                </div>
              </div>
            </div>
          </div>
          
          <div className="bg-primary/10 rounded-xl p-4 mt-6 border border-primary/20">
            <p className="text-sm text-on-surface text-center">
              {selectedPaymentMethod === 'cod' 
                ? 'You will pay in cash upon delivery. Please prepare the exact amount.'
                : `You will be redirected to ${
                    EWALLET_OPTIONS?.find(o => o.code === selectedPaymentMethod)?.label || selectedPaymentMethod
                  } to complete your payment.`}
            </p>
          </div>
        </div>
      </IonContent>

      <div className="fixed bottom-0 left-0 right-0 bg-surface border-t border-outline-variant p-4 pb-safe z-50">
        <div className="max-w-lg mx-auto flex gap-4 items-center">
          <div className="flex-1">
            <div className="text-sm text-on-surface-variant">Total Amount</div>
            <div className="font-serif text-xl font-medium text-primary">{formatPrice(total)}</div>
          </div>
          <IonButton 
            className="flex-1 h-12 m-0" 
            color="primary"
            onClick={handlePlaceOrder}
            disabled={isSubmitting || !selectedAddressId || !selectedDelivery}
          >
            {isSubmitting ? 'Processing...' : 'Place Order'}
          </IonButton>
        </div>
      </div>
    </IonPage>
  );
};

export default CheckoutPage;
