import React, { useState, useEffect, useCallback } from 'react';
import {
  IonPage,
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonButton,
  IonInput,
  IonItem,
  IonLabel,
  IonSpinner,
  IonList,
  IonIcon,
} from '@ionic/react';
import { documentTextOutline, mapOutline, heartOutline } from 'ionicons/icons';
import { useAuthStore } from '../../stores/useAuthStore';
import { api } from '../../services/api';

interface ProfileData {
  id: string;
  display_name: string;
  phone: string;
  email: string;
  avatar_url: string;
  is_admin: boolean;
}

const AccountPage: React.FC = () => {
  const { user, signOut } = useAuthStore();
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [editName, setEditName] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const fetchProfile = useCallback(async () => {
    try {
      const { data } = await api.get('/profile');
      setProfile(data.data as ProfileData);
      setEditName(data.data.display_name ?? '');
      setEditPhone(data.data.phone ?? '');
    } catch {
      // Profile fetch may fail if not authenticated; handled by ProtectedRoute
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  const handleSave = async () => {
    setSaving(true);
    setError('');
    try {
      const { data } = await api.patch('/profile', {
        display_name: editName,
        phone: editPhone,
      });
      setProfile(data.data as ProfileData);
      setEditing(false);
    } catch {
      setError('Failed to save changes. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const handleSignOut = async () => {
    await signOut();
  };

  if (loading) {
    return (
      <IonPage>
        <IonContent className="ion-padding">
          <div className="flex h-full items-center justify-center">
            <IonSpinner name="crescent" />
          </div>
        </IonContent>
      </IonPage>
    );
  }

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonTitle
            className="font-serif"
            style={{ fontWeight: 400 }}
          >
            My Account
          </IonTitle>
        </IonToolbar>
      </IonHeader>
      <IonContent className="ion-padding">
        <div className="max-w-lg mx-auto py-8">
          <div className="bg-surface-container-low rounded-lg p-6 mb-6">
            {editing ? (
              <div className="flex flex-col gap-5">
                <IonItem className="login-input" lines="none">
                  <IonLabel
                    position="stacked"
                    className="text-xs uppercase tracking-widest font-sans"
                  >
                    Display Name
                  </IonLabel>
                  <IonInput
                    value={editName}
                    onIonInput={(e) => setEditName(e.detail.value ?? '')}
                    placeholder="Enter your name"
                    className="font-sans"
                  />
                </IonItem>

                <IonItem className="login-input" lines="none">
                  <IonLabel
                    position="stacked"
                    className="text-xs uppercase tracking-widest font-sans"
                  >
                    Phone
                  </IonLabel>
                  <IonInput
                    value={editPhone}
                    onIonInput={(e) => setEditPhone(e.detail.value ?? '')}
                    placeholder="Enter your phone number"
                    className="font-sans"
                  />
                </IonItem>

                {error && (
                  <div className="px-4 py-3 rounded-md bg-error-container text-on-error-container text-sm">
                    {error}
                  </div>
                )}

                <div className="flex gap-3 mt-2">
                  <IonButton
                    onClick={handleSave}
                    disabled={saving}
                    style={{
                      '--background': '#755848',
                      '--background-hover': '#836959',
                      '--color': '#ffffff',
                      '--border-radius': '0.25rem',
                      '--box-shadow': 'none',
                      fontFamily: "'Manrope', system-ui, sans-serif",
                      textTransform: 'uppercase' as const,
                      letterSpacing: '0.1em',
                      fontSize: '0.8rem',
                      fontWeight: 600,
                    }}
                  >
                    {saving ? <IonSpinner name="crescent" /> : 'Save'}
                  </IonButton>
                  <IonButton
                    fill="outline"
                    onClick={() => {
                      setEditing(false);
                      setError('');
                      setEditName(profile?.display_name ?? '');
                      setEditPhone(profile?.phone ?? '');
                    }}
                    style={{
                      '--border-color': '#82746e',
                      '--color': '#4f443f',
                      '--border-radius': '0.25rem',
                      fontFamily: "'Manrope', system-ui, sans-serif",
                      textTransform: 'uppercase' as const,
                      letterSpacing: '0.1em',
                      fontSize: '0.8rem',
                    }}
                  >
                    Cancel
                  </IonButton>
                </div>
              </div>
            ) : (
              <div className="flex flex-col gap-4">
                <div>
                  <p className="text-xs uppercase tracking-widest text-on-surface-variant font-sans mb-1">
                    Display Name
                  </p>
                  <p className="text-on-surface font-sans text-lg">
                    {profile?.display_name || 'Not set'}
                  </p>
                </div>
                <div>
                  <p className="text-xs uppercase tracking-widest text-on-surface-variant font-sans mb-1">
                    Email
                  </p>
                  <p className="text-on-surface font-sans text-lg">
                    {profile?.email || user?.email || 'Not available'}
                  </p>
                </div>
                <div>
                  <p className="text-xs uppercase tracking-widest text-on-surface-variant font-sans mb-1">
                    Phone
                  </p>
                  <p className="text-on-surface font-sans text-lg">
                    {profile?.phone || 'Not set'}
                  </p>
                </div>
                <IonButton
                  fill="clear"
                  onClick={() => setEditing(true)}
                  style={{
                    '--color': '#755848',
                    fontFamily: "'Manrope', system-ui, sans-serif",
                    textTransform: 'uppercase' as const,
                    letterSpacing: '0.1em',
                    fontSize: '0.75rem',
                    fontWeight: 600,
                  }}
                >
                  Edit Profile
                </IonButton>
              </div>
            )}
          </div>

          <IonList className="bg-surface-container-low rounded-lg mb-6 py-2 overflow-hidden">
            <IonItem button routerLink="/tabs/account/orders" lines="full" detail={true}>
              <IonIcon slot="start" icon={documentTextOutline} className="text-[#755848]" />
              <IonLabel className="font-sans text-on-surface">My Orders</IonLabel>
            </IonItem>
            <IonItem button routerLink="/tabs/account/addresses" lines="full" detail={true}>
              <IonIcon slot="start" icon={mapOutline} className="text-[#755848]" />
              <IonLabel className="font-sans text-on-surface">Delivery Addresses</IonLabel>
            </IonItem>
            <IonItem button routerLink="/tabs/wishlists" lines="none" detail={true}>
              <IonIcon slot="start" icon={heartOutline} className="text-[#755848]" />
              <IonLabel className="font-sans text-on-surface">My Wishlists</IonLabel>
            </IonItem>
          </IonList>

          <IonButton
            expand="block"
            onClick={handleSignOut}
            style={{
              '--border-color': '#755848',
              '--color': '#755848',
              '--border-radius': '0.25rem',
              '--box-shadow': 'none',
              fontFamily: "'Manrope', system-ui, sans-serif",
              textTransform: 'uppercase' as const,
              letterSpacing: '0.1em',
              fontSize: '0.875rem',
              fontWeight: 600,
            }}
            fill="outline"
          >
            Sign Out
          </IonButton>
        </div>
      </IonContent>
    </IonPage>
  );
};

export default AccountPage;