import React from 'react';
import { IonPage, IonHeader, IonToolbar, IonTitle, IonContent, IonButton } from '@ionic/react';

const LoginPage: React.FC = () => (
  <IonPage>
    <IonHeader>
      <IonToolbar>
        <IonTitle>Login</IonTitle>
      </IonToolbar>
    </IonHeader>
    <IonContent className="ion-padding">
      <div className="flex flex-col items-center justify-center h-full gap-6">
        <h1 className="font-serif text-3xl text-primary">Welcome Back</h1>
        <p className="text-on-surface-variant">Login page placeholder</p>
        <IonButton routerLink="/register" routerDirection="forward">
          Go to Register
        </IonButton>
      </div>
    </IonContent>
  </IonPage>
);

export default LoginPage;