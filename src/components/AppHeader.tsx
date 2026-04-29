import React from 'react';
import { IonHeader, IonToolbar, IonTitle, IonBackButton, IonButtons, IonButton, IonIcon } from '@ionic/react';
import { closeOutline } from 'ionicons/icons';

interface AppHeaderProps {
  title?: string;
  backButton?: boolean;
  showBackButton?: boolean;
  onBack?: () => void;
}

export const AppHeader: React.FC<AppHeaderProps> = ({ title, backButton, showBackButton, onBack }) => {
  const showBack = backButton || showBackButton;
  return (
    <IonHeader className="ion-no-border">
      <IonToolbar style={{ '--background': 'var(--ion-toolbar-background)', backdropFilter: 'blur(10px)' }}>
        {showBack && onBack ? (
          <IonButtons slot="start">
            <IonButton onClick={onBack}>
              <IonIcon slot="icon-only" icon={closeOutline} />
            </IonButton>
          </IonButtons>
        ) : showBack ? (
          <IonButtons slot="start">
            <IonBackButton defaultHref="/tabs/home" />
          </IonButtons>
        ) : null}
        {title && (
          <IonTitle className="font-serif font-medium">{title}</IonTitle>
        )}
      </IonToolbar>
    </IonHeader>
  );
};
