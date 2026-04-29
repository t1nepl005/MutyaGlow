import React from 'react';
import { 
  IonPage, 
  IonHeader, 
  IonToolbar, 
  IonTitle, 
  IonContent,
  IonButton
} from '@ionic/react';
import { Plus, Minus, Trash2, ShoppingBag } from 'lucide-react';
import { useHistory } from 'react-router-dom';
import { useCartStore } from '../../stores/useCartStore';
import { formatPrice } from '../../utils/formatPrice';
import { useFeedback } from '../../hooks/useFeedback';

const CartPage: React.FC = () => {
  const { items, subtotal, updateQuantity, removeItem } = useCartStore();
  const history = useHistory();
  const { showFeedback } = useFeedback();

  return (
    <IonPage>
      <IonHeader className="ion-no-border border-b border-outline-variant">
        <IonToolbar>
          <IonTitle className="font-serif text-xl font-medium text-on-surface">Your Cart</IonTitle>
        </IonToolbar>
      </IonHeader>

      <IonContent color="background">
        {items.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full px-4 text-center">
            <div className="w-20 h-20 bg-surface-variant rounded-full flex items-center justify-center mb-6">
              <ShoppingBag className="w-10 h-10 text-on-surface-variant" />
            </div>
            <h2 className="font-serif text-2xl font-medium text-on-surface mb-2">Your cart is empty</h2>
            <p className="text-on-surface-variant mb-8 text-sm">Looks like you haven't added anything to your cart yet.</p>
            <IonButton 
              className="w-full max-w-xs h-12" 
              color="primary"
              onClick={() => history.push('/tabs/home')}
            >
              Start Shopping
            </IonButton>
          </div>
        ) : (
          <div className="flex flex-col h-full">
            <div className="flex-1 px-4 py-6 space-y-6">
              {items.map((item) => (
                <div key={item.product_id} className="flex gap-4 items-start">
                  <div className="w-24 h-24 bg-surface-variant rounded-xl overflow-hidden flex-shrink-0">
                    <img 
                      src={item.image || '/placeholder-product.jpg'} 
                      alt={item.name} 
                      className="w-full h-full object-cover"
                    />
                  </div>
                  
                  <div className="flex-1 min-w-0 flex flex-col justify-between min-h-[6rem]">
                    <div className="flex justify-between items-start gap-2">
                      <h3 className="font-medium text-on-surface text-base line-clamp-2 leading-tight">{item.name}</h3>
                      <button 
                        onClick={() => {
                          removeItem(item.product_id);
                          showFeedback({ message: 'Removed from cart', haptic: 'cartRemove', color: 'danger' });
                        }}
                        className="text-on-surface-variant hover:text-error transition-colors p-1 flex-shrink-0"
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                    </div>
                    
                    <div className="text-primary font-medium">
                      {formatPrice(item.price)}
                    </div>
                    
                    <div className="flex items-center gap-4 mt-auto">
                      <div className="flex items-center bg-surface-variant rounded-full p-1">
                        <button 
                          onClick={() => {
                            updateQuantity(item.product_id, item.quantity - 1);
                            if (item.quantity - 1 === 0) {
                              showFeedback({ message: 'Removed from cart', haptic: 'cartRemove', color: 'danger' });
                            } else {
                              showFeedback({ haptic: 'quantityDown' });
                            }
                          }}
                          className="w-8 h-8 flex items-center justify-center rounded-full text-on-surface hover:bg-surface transition-colors"
                        >
                          <Minus className="w-4 h-4" />
                        </button>
                        <span className="w-8 text-center font-medium text-sm">{item.quantity}</span>
                        <button 
                          onClick={() => {
                            updateQuantity(item.product_id, item.quantity + 1);
                            showFeedback({ haptic: 'quantityUp' });
                          }}
                          className="w-8 h-8 flex items-center justify-center rounded-full text-on-surface hover:bg-surface transition-colors"
                        >
                          <Plus className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </IonContent>
      
      {items.length > 0 && (
        <div className="bg-surface border-t border-outline-variant p-4 pb-safe space-y-4 shadow-[0_-4px_24px_rgba(0,0,0,0.02)]">
          <div className="flex justify-between items-center px-1">
            <span className="text-on-surface-variant">Subtotal</span>
            <span className="font-medium text-on-surface text-lg">{formatPrice(subtotal)}</span>
          </div>
          <IonButton 
            className="w-full h-12" 
            color="primary"
            onClick={() => history.push('/checkout')}
          >
            Proceed to Checkout
          </IonButton>
        </div>
      )}
    </IonPage>
  );
};

export default CartPage;