import React from 'react';
import { IonHeader, IonToolbar, IonTitle, IonBackButton, IonButtons } from '@ionic/react';

interface AppHeaderProps {
  title?: string;
  backButton?: boolean;
}

export const AppHeader: React.FC<AppHeaderProps> = ({ title, backButton }) => {
  return (
    <IonHeader className="ion-no-border">
      <IonToolbar style={{ '--background': 'var(--ion-toolbar-background)', backdropFilter: 'blur(10px)' }}>
        {backButton && (
          <IonButtons slot="start">
            <IonBackButton defaultHref="/tabs/home" />
          </IonButtons>
        )}
        {title && (
          <IonTitle className="font-serif font-medium">{title}</IonTitle>
        )}
      </IonToolbar>
    </IonHeader>
  );
};
