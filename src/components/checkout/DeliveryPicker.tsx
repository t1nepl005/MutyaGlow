import React, { useEffect, useState } from 'react';
import { 
  IonSpinner, 
  IonItem, 
  IonRadioGroup, 
  IonRadio 
} from '@ionic/react';
import { Truck } from 'lucide-react';
import type { DeliveryService } from '../../models';
import { fetchDeliveryServices } from '../../services/checkout';
import { formatPrice } from '../../utils/formatPrice';

interface DeliveryPickerProps {
  selectedService: DeliveryService | null;
  onSelect: (service: DeliveryService) => void;
}

const DeliveryPicker: React.FC<DeliveryPickerProps> = ({ selectedService, onSelect }) => {
  const [services, setServices] = useState<DeliveryService[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadServices = async () => {
      try {
        const data = await fetchDeliveryServices();
        setServices(data);
        if (data.length > 0 && !selectedService) {
          onSelect(data[0]);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    loadServices();
  }, []);

  if (loading) {
    return <div className="p-4 flex justify-center"><IonSpinner name="crescent" /></div>;
  }

  return (
    <div className="bg-surface border border-outline-variant rounded-xl overflow-hidden mt-6">
      <div className="flex items-center p-4 border-b border-outline-variant bg-surface-variant/30">
        <Truck className="w-5 h-5 text-primary mr-2" />
        <h3 className="font-medium font-serif text-on-surface">Delivery Method</h3>
      </div>
      
      <IonRadioGroup 
        value={selectedService?.id} 
        onIonChange={e => {
          const srv = services.find(s => s.id === e.detail.value);
          if (srv) onSelect(srv);
        }}
      >
        {services.map(service => (
          <IonItem key={service.id} lines="full" className="[--background:transparent] [--padding-start:16px]">
            <IonRadio value={service.id} justify="start" className="w-full py-3">
              <div className="ml-3 flex justify-between items-start w-full pr-4">
                <div>
                  <div className="font-medium text-on-surface">{service.name}</div>
                  <div className="text-sm text-on-surface-variant mt-0.5">{service.estimated_time}</div>
                </div>
                <div className="font-medium text-primary">
                  {formatPrice(service.pricing)}
                </div>
              </div>
            </IonRadio>
          </IonItem>
        ))}
      </IonRadioGroup>
    </div>
  );
};

export default DeliveryPicker;
