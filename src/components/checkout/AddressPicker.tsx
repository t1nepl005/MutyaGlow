import React, { useEffect, useState } from 'react';
import { 
  IonSpinner, 
  IonButton, 
  IonInput, 
  IonItem, 
  IonRadioGroup, 
  IonRadio 
} from '@ionic/react';
import { MapPin, Plus } from 'lucide-react';
import { useAddressStore } from '../../stores/useAddressStore';

interface AddressPickerProps {
  selectedAddressId: string | null;
  onSelect: (addressId: string) => void;
}

const AddressPicker: React.FC<AddressPickerProps> = ({ selectedAddressId, onSelect }) => {
  const { addresses, loadAddresses, addAddress, loading } = useAddressStore();
  const [initLoading, setInitLoading] = useState(true);
  const [isAdding, setIsAdding] = useState(false);
  const [formData, setFormData] = useState({
    recipient_name: '',
    phone: '',
    street: '',
    barangay: '',
    city_municipality: '',
    province: '',
    postal_code: '',
  });

  const initLoad = async () => {
    try {
      setInitLoading(true);
      await loadAddresses();
      setInitLoading(false);
    } catch (err) {
      console.error(err);
      setInitLoading(false);
    }
  };

  useEffect(() => {
    initLoad();
  }, []);

  useEffect(() => {
    if (!initLoading && addresses.length > 0 && !selectedAddressId) {
      const def = addresses.find(a => a.is_default) || addresses[0];
      onSelect(def.id);
    }
  }, [initLoading, addresses, selectedAddressId, onSelect]);

  const handleAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const newAddr = await addAddress({
        ...formData,
        label: 'Home',
        is_default: addresses.length === 0,
      });
      await loadAddresses();
      onSelect(newAddr.id);
      setIsAdding(false);
    } catch (err) {
      console.error(err);
    }
  };

  if (initLoading || loading) {
    return <div className="p-4 flex justify-center"><IonSpinner name="crescent" /></div>;
  }

  if (isAdding || addresses.length === 0) {
    return (
      <div className="bg-surface border border-outline-variant rounded-xl p-4">
        <h3 className="font-serif font-medium mb-4 text-on-surface">Add Delivery Address</h3>
        <form onSubmit={handleAddSubmit} className="space-y-4">
          <IonInput label="Full Name" labelPlacement="stacked" fill="outline" value={formData.recipient_name} onIonInput={e => setFormData({...formData, recipient_name: e.detail.value!})} required />
          <IonInput label="Phone Number" labelPlacement="stacked" fill="outline" value={formData.phone} onIonInput={e => setFormData({...formData, phone: e.detail.value!})} required />
          <IonInput label="Street Address" labelPlacement="stacked" fill="outline" value={formData.street} onIonInput={e => setFormData({...formData, street: e.detail.value!})} required />
          <IonInput label="Barangay" labelPlacement="stacked" fill="outline" value={formData.barangay} onIonInput={e => setFormData({...formData, barangay: e.detail.value!})} required />
          <div className="flex gap-2">
            <IonInput label="City/Municipality" labelPlacement="stacked" fill="outline" value={formData.city_municipality} onIonInput={e => setFormData({...formData, city_municipality: e.detail.value!})} required className="flex-1" />
            <IonInput label="Province" labelPlacement="stacked" fill="outline" value={formData.province} onIonInput={e => setFormData({...formData, province: e.detail.value!})} required className="flex-1" />
          </div>
          <IonInput label="Postal Code" labelPlacement="stacked" fill="outline" value={formData.postal_code} onIonInput={e => setFormData({...formData, postal_code: e.detail.value!})} required />
          
          <div className="flex gap-2 pt-2">
            {addresses.length > 0 && (
              <IonButton fill="clear" color="medium" onClick={() => setIsAdding(false)} className="flex-1">Cancel</IonButton>
            )}
            <IonButton type="submit" color="primary" className="flex-1">Save Address</IonButton>
          </div>
        </form>
      </div>
    );
  }

  return (
    <div className="bg-surface border border-outline-variant rounded-xl overflow-hidden">
      <div className="flex items-center justify-between p-4 border-b border-outline-variant bg-surface-variant/30">
        <div className="flex items-center gap-2 text-on-surface">
          <MapPin className="w-5 h-5 text-primary" />
          <h3 className="font-medium font-serif">Delivery Address</h3>
        </div>
        <button onClick={() => setIsAdding(true)} className="text-primary text-sm font-medium flex items-center gap-1">
          <Plus className="w-4 h-4" /> Add New
        </button>
      </div>
      
      <IonRadioGroup value={selectedAddressId} onIonChange={e => onSelect(e.detail.value)}>
        {addresses.map(address => (
          <IonItem key={address.id} lines="full" className="[--background:transparent] [--padding-start:16px]">
            <IonRadio value={address.id} justify="start" className="w-full py-3">
              <div className="ml-3">
                <div className="font-medium text-on-surface">
                  {address.recipient_name} <span className="text-on-surface-variant font-normal text-sm ml-2">{address.phone}</span>
                </div>
                <div className="text-sm text-on-surface-variant mt-1 leading-relaxed whitespace-normal">
                  {address.street}, {address.barangay}<br/>
                  {address.city_municipality}, {address.province} {address.postal_code}
                </div>
              </div>
            </IonRadio>
          </IonItem>
        ))}
      </IonRadioGroup>
    </div>
  );
};

export default AddressPicker;
