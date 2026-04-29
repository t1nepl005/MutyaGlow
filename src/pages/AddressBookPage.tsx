import React, { useEffect, useState } from 'react';
import {
  IonPage,
  IonContent,
  IonRefresher,
  IonRefresherContent,
  IonSpinner,
  IonButton,
  IonIcon,
  IonItem,
  IonLabel,
  IonInput,
  IonModal,
  IonToggle,
  IonHeader,
  useIonAlert,
} from '@ionic/react';
import { mapOutline, addOutline, createOutline, trashOutline, star } from 'ionicons/icons';
import { AppHeader } from '../components/AppHeader';
import { useAddressStore } from '../stores/useAddressStore';

const AddressBookPage: React.FC = () => {
  const { addresses, loadAddresses, addAddress, updateAddress, deleteAddress, setDefault, loading } = useAddressStore();
  const [presentAlert] = useIonAlert();
  
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  
  const [formData, setFormData] = useState({
    label: '',
    recipient_name: '',
    phone: '',
    street: '',
    barangay: '',
    city_municipality: '',
    province: '',
    postal_code: '',
    is_default: false,
  });

  useEffect(() => {
    loadAddresses();
  }, [loadAddresses]);

  const handleRefresh = async (e: any) => {
    await loadAddresses();
    e.detail.complete();
  };

  const resetForm = () => {
    setFormData({
      label: '',
      recipient_name: '',
      phone: '',
      street: '',
      barangay: '',
      city_municipality: '',
      province: '',
      postal_code: '',
      is_default: false,
    });
    setEditingId(null);
  };

  const openAddForm = () => {
    resetForm();
    setShowModal(true);
  };

  const openEditForm = (address: any) => {
    setFormData({
      label: address.label,
      recipient_name: address.recipient_name,
      phone: address.phone,
      street: address.street,
      barangay: address.barangay,
      city_municipality: address.city_municipality,
      province: address.province,
      postal_code: address.postal_code,
      is_default: address.is_default,
    });
    setEditingId(address.id);
    setShowModal(true);
  };

  const handleDelete = (id: string) => {
    presentAlert({
      header: 'Delete Address',
      message: 'Are you sure you want to delete this address? This cannot be undone.',
      buttons: [
        { text: 'Cancel', role: 'cancel' },
        { text: 'Delete', role: 'destructive', handler: () => deleteAddress(id) },
      ],
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingId) {
        await updateAddress(editingId, formData);
      } else {
        await addAddress(formData);
      }
      setShowModal(false);
      resetForm();
    } catch (err: any) {
      console.error(err);
      presentAlert({
        header: 'Error',
        message: err.message || 'Failed to save address. Please check your inputs.',
        buttons: ['OK'],
      });
    }
  };

  if (loading && addresses.length === 0) {
    return (
      <IonPage>
        <AppHeader title="Delivery Addresses" />
        <IonContent>
          <div className="flex h-full items-center justify-center">
            <IonSpinner name="crescent" />
          </div>
        </IonContent>
      </IonPage>
    );
  }

  return (
    <IonPage>
      <AppHeader title="Delivery Addresses" />
      <IonContent className="ion-padding bg-surface">
        <IonRefresher slot="fixed" onIonRefresh={handleRefresh}>
          <IonRefresherContent />
        </IonRefresher>

        <div className="max-w-xl mx-auto pb-24">
          {addresses.length === 0 ? (
            <div className="text-center py-12 px-4">
              <div className="w-16 h-16 rounded-full bg-surface-variant/50 flex items-center justify-center mx-auto mb-4 text-on-surface-variant">
                <IonIcon icon={mapOutline} className="w-8 h-8" />
              </div>
              <h3 className="font-serif text-xl font-medium text-on-surface mb-2">No saved addresses</h3>
              <p className="text-on-surface-variant font-sans text-sm mb-6">
                Add an address for a faster checkout experience.
              </p>
              <IonButton
                onClick={openAddForm}
                style={{
                  '--background': '#755848',
                  fontFamily: "'Manrope', system-ui, sans-serif",
                  fontWeight: 600,
                  textTransform: 'uppercase' as const,
                  letterSpacing: '0.1em',
                }}
              >
                <IonIcon slot="start" icon={addOutline} />
                Add Address
              </IonButton>
            </div>
          ) : (
            <div className="space-y-4 mt-4">
              {addresses.map((address) => (
                <div key={address.id} className="bg-surface border border-outline-variant rounded-xl p-5 relative">
                  {address.is_default && (
                    <div className="absolute top-4 right-4 bg-[#755848]/10 text-[#755848] text-xs font-bold uppercase tracking-wider px-2 py-1 rounded-sm flex items-center gap-1">
                      <IonIcon icon={star} /> Default
                    </div>
                  )}
                  <h3 className="font-sans font-bold text-lg text-on-surface mb-1 pr-24">
                    {address.label}
                  </h3>
                  <div className="text-on-surface font-medium font-sans mb-1">{address.recipient_name}</div>
                  <div className="text-on-surface-variant font-sans text-sm leading-relaxed mb-1">
                    {address.street}, {address.barangay}<br />
                    {address.city_municipality}, {address.province} {address.postal_code}
                  </div>
                  <div className="text-on-surface-variant font-sans text-sm mb-4">{address.phone}</div>
                  
                  <div className="flex items-center gap-3 border-t border-outline-variant pt-3 mt-4">
                    <button 
                      onClick={() => openEditForm(address)}
                      className="text-[#755848] font-sans font-semibold text-sm uppercase tracking-wider flex items-center gap-1 hover:underline"
                    >
                      <IonIcon icon={createOutline} /> Edit
                    </button>
                    <button 
                      onClick={() => handleDelete(address.id)}
                      className="text-error font-sans font-semibold text-sm uppercase tracking-wider flex items-center gap-1 hover:underline ml-2"
                    >
                      <IonIcon icon={trashOutline} /> Delete
                    </button>
                    {!address.is_default && (
                      <button 
                        onClick={() => setDefault(address.id)}
                        className="text-primary ml-auto font-sans font-semibold text-sm hover:underline"
                      >
                        Set as Default
                      </button>
                    )}
                  </div>
                </div>
              ))}
              
              <div className="pt-4">
                <IonButton
                  expand="block"
                  fill="outline"
                  onClick={openAddForm}
                  style={{
                    '--border-color': '#755848',
                    '--color': '#755848',
                    fontFamily: "'Manrope', system-ui, sans-serif",
                    fontWeight: 600,
                    textTransform: 'uppercase' as const,
                    letterSpacing: '0.1em',
                  }}
                >
                  <IonIcon slot="start" icon={addOutline} />
                  Add New Address
                </IonButton>
              </div>
            </div>
          )}
        </div>

        <IonModal isOpen={showModal} onDidDismiss={() => setShowModal(false)} className="address-modal">
          <IonHeader>
            <AppHeader 
              title={editingId ? 'Edit Address' : 'New Address'} 
              showBackButton={false} 
              onBack={() => setShowModal(false)}
            />
          </IonHeader>
          <IonContent className="ion-padding bg-surface">
            <form onSubmit={handleSubmit} className="space-y-4 max-w-xl mx-auto py-4">
              <IonItem className="login-input" lines="none">
                <IonLabel position="stacked" className="text-xs uppercase tracking-widest font-sans">Label</IonLabel>
                <IonInput 
                  value={formData.label} 
                  onIonInput={e => setFormData({...formData, label: e.detail.value!})} 
                  placeholder="e.g., Home, Office"
                  required
                />
              </IonItem>
              
              <IonItem className="login-input" lines="none">
                <IonLabel position="stacked" className="text-xs uppercase tracking-widest font-sans">Recipient Name</IonLabel>
                <IonInput 
                  value={formData.recipient_name} 
                  onIonInput={e => setFormData({...formData, recipient_name: e.detail.value!})} 
                  placeholder="Full name"
                  required
                />
              </IonItem>
              
              <IonItem className="login-input" lines="none">
                <IonLabel position="stacked" className="text-xs uppercase tracking-widest font-sans">Phone Number</IonLabel>
                <IonInput 
                  type="tel"
                  value={formData.phone} 
                  onIonInput={e => setFormData({...formData, phone: e.detail.value!})} 
                  placeholder="09171234567"
                  required
                />
              </IonItem>
              
              <IonItem className="login-input" lines="none">
                <IonLabel position="stacked" className="text-xs uppercase tracking-widest font-sans">Street Address</IonLabel>
                <IonInput 
                  value={formData.street} 
                  onIonInput={e => setFormData({...formData, street: e.detail.value!})} 
                  placeholder="House No., Building, Street"
                  required
                />
              </IonItem>
              
              <IonItem className="login-input" lines="none">
                <IonLabel position="stacked" className="text-xs uppercase tracking-widest font-sans">Barangay</IonLabel>
                <IonInput 
                  value={formData.barangay} 
                  onIonInput={e => setFormData({...formData, barangay: e.detail.value!})} 
                  placeholder="Barangay"
                  required
                />
              </IonItem>
              
              <div className="flex gap-4">
                <IonItem className="login-input flex-1" lines="none">
                  <IonLabel position="stacked" className="text-xs uppercase tracking-widest font-sans">City / Municipality</IonLabel>
                  <IonInput 
                    value={formData.city_municipality} 
                    onIonInput={e => setFormData({...formData, city_municipality: e.detail.value!})} 
                    placeholder="City"
                    required
                  />
                </IonItem>
                
                <IonItem className="login-input flex-1" lines="none">
                  <IonLabel position="stacked" className="text-xs uppercase tracking-widest font-sans">Province</IonLabel>
                  <IonInput 
                    value={formData.province} 
                    onIonInput={e => setFormData({...formData, province: e.detail.value!})} 
                    placeholder="Province"
                    required
                  />
                </IonItem>
              </div>
              
              <IonItem className="login-input" lines="none">
                <IonLabel position="stacked" className="text-xs uppercase tracking-widest font-sans">Postal Code</IonLabel>
                <IonInput 
                  type="tel"
                  maxlength={4}
                  value={formData.postal_code} 
                  onIonInput={e => setFormData({...formData, postal_code: e.detail.value!})} 
                  placeholder="1234"
                  required
                />
              </IonItem>

              <IonItem lines="none" className="mt-4 bg-transparent">
                <IonLabel className="font-sans font-medium text-on-surface">Set as default address</IonLabel>
                <IonToggle 
                  checked={formData.is_default}
                  onIonChange={e => setFormData({...formData, is_default: e.detail.checked})}
                  style={{ '--handle-background-checked': '#fff', '--track-background-checked': '#755848' }}
                />
              </IonItem>

              <div className="flex gap-4 pt-4 pb-12">
                <IonButton
                  fill="outline"
                  expand="block"
                  className="flex-1"
                  onClick={() => setShowModal(false)}
                  style={{
                    '--border-color': '#82746e',
                    '--color': '#4f443f',
                    fontFamily: "'Manrope', system-ui, sans-serif",
                    fontWeight: 600,
                    textTransform: 'uppercase' as const,
                  }}
                >
                  Cancel
                </IonButton>
                <IonButton
                  type="submit"
                  expand="block"
                  className="flex-1"
                  style={{
                    '--background': '#755848',
                    fontFamily: "'Manrope', system-ui, sans-serif",
                    fontWeight: 600,
                    textTransform: 'uppercase' as const,
                  }}
                >
                  Save
                </IonButton>
              </div>
            </form>
          </IonContent>
        </IonModal>
      </IonContent>
    </IonPage>
  );
};

export default AddressBookPage;
