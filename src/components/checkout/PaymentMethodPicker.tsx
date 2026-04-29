import React from 'react';
import { 
  IonItem, 
  IonRadioGroup, 
  IonRadio 
} from '@ionic/react';
import { Smartphone, Wallet } from 'lucide-react';

export type PaymentMethod = 'cod' | 'GCASH' | 'MAYA' | 'GRABPAY' | 'SHOPEEPAY';

export const EWALLET_OPTIONS = [
  { code: 'GCASH', label: 'GCash' },
  { code: 'MAYA', label: 'Maya' },
  { code: 'GRABPAY', label: 'GrabPay' },
  { code: 'SHOPEEPAY', label: 'ShopeePay' }
] as const;

interface PaymentMethodPickerProps {
  selectedMethod: PaymentMethod;
  onSelect: (method: PaymentMethod) => void;
}

const PaymentMethodPicker: React.FC<PaymentMethodPickerProps> = ({ selectedMethod, onSelect }) => {
  return (
    <div className="bg-surface border border-outline-variant rounded-xl overflow-hidden mt-6">
      <IonRadioGroup 
        value={selectedMethod} 
        onIonChange={e => {
          onSelect(e.detail.value as PaymentMethod);
        }}
      >
        <div className="flex items-center p-4 border-b border-outline-variant bg-surface-variant/30">
          <Wallet className="w-5 h-5 text-primary mr-2" />
          <h3 className="font-medium font-serif text-on-surface">Pay on Delivery</h3>
        </div>
        <IonItem lines="full" className="[--background:transparent] [--padding-start:16px]">
          <IonRadio value="cod" justify="start" className="w-full py-3">
            <div className="ml-3 flex flex-col justify-center w-full pr-4">
              <div className="font-medium text-on-surface">Cash on Delivery</div>
              <div className="text-sm text-on-surface-variant mt-0.5">
                Pay with cash upon delivery
              </div>
            </div>
          </IonRadio>
        </IonItem>

        <div className="flex items-center p-4 border-y border-outline-variant bg-surface-variant/30">
          <Smartphone className="w-5 h-5 text-primary mr-2" />
          <h3 className="font-medium font-serif text-on-surface">E-Wallets</h3>
        </div>
        {EWALLET_OPTIONS.map(option => (
          <IonItem key={option.code} lines="full" className="[--background:transparent] [--padding-start:16px]">
            <IonRadio value={option.code} justify="start" className="w-full py-3">
              <div className="ml-3 flex flex-col justify-center w-full pr-4">
                <div className="font-medium text-on-surface">{option.label}</div>
                <div className="text-sm text-on-surface-variant mt-0.5">
                  Pay via {option.label} e-wallet
                </div>
              </div>
            </IonRadio>
          </IonItem>
        ))}
      </IonRadioGroup>
    </div>
  );
};

export default PaymentMethodPicker;
