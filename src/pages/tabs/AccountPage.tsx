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
import { documentTextOutline, mapOutline, heartOutline, cameraOutline } from 'ionicons/icons';
import { useAuthStore } from '../../stores/useAuthStore';
import { api } from '../../services/api';
import { Camera, CameraResultType, CameraSource } from '@capacitor/camera';
import { uploadAvatar } from '../../services/profiles';
import { useFeedback } from '../../hooks/useFeedback';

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
  const { showFeedback } = useFeedback();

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

  const handleAvatarUpload = async () => {
    try {
      const photo = await Camera.getPhoto({
        resultType: CameraResultType.Uri,
        source: CameraSource.Prompt,
        quality: 80,
        width: 512,
        height: 512,
      });

      if (!photo.webPath) return;

      const response = await fetch(photo.webPath);
      const blob = await response.blob();
      const file = new File([blob], `avatar.${photo.format}`, { type: `image/${photo.format}` });

      const { avatar_url } = await uploadAvatar(file);
      setProfile(prev => prev ? { ...prev, avatar_url } : prev);
      showFeedback({ message: 'Avatar updated!', haptic: 'success', color: 'success' });
    } catch (error) {
      if (error instanceof Error && error.message?.includes('cancelled')) return;
      showFeedback({ message: 'Failed to update avatar', haptic: 'error', color: 'danger' });
    }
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

  const getInitials = (name?: string) => {
    if (!name) return '?';
    return name.substring(0, 2).toUpperCase();
  };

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
            
            <div className="flex flex-col items-center mb-6">
              <div className="relative mb-4">
                {profile?.avatar_url ? (
                  <img src={profile.avatar_url} alt="Avatar" className="w-20 h-20 rounded-full object-cover border-2 border-[#755848]/20" />
                ) : (
                  <div className="w-20 h-20 rounded-full bg-[#755848]/10 text-[#755848] flex items-center justify-center text-2xl font-serif">
                    {getInitials(profile?.display_name)}
                  </div>
                )}
                <button 
                  onClick={handleAvatarUpload}
                  className="absolute bottom-0 right-0 bg-[#755848] text-white p-1.5 rounded-full shadow-md"
                >
                  <IonIcon icon={cameraOutline} className="w-4 h-4" />
                </button>
              </div>
              {!editing && (
                <div className="text-center">
                  <h2 className="font-serif text-xl font-medium text-on-surface">{profile?.display_name || 'Set your name'}</h2>
                  <p className="text-on-surface-variant text-sm font-sans mt-1">{profile?.email || user?.email}</p>
                </div>
              )}
            </div>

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
              <div className="flex flex-col gap-4 mt-2 border-t border-outline-variant pt-4">
                <div>
                  <p className="text-xs uppercase tracking-widest text-on-surface-variant font-sans mb-1">
                    Phone
                  </p>
                  <p className="text-on-surface font-sans text-base">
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
                  className="mt-2 self-start"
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