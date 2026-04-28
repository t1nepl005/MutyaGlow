import React from 'react';
import { IonPage, IonHeader, IonToolbar, IonTitle, IonContent, IonButton } from '@ionic/react';

const RegisterPage: React.FC = () => (
  <IonPage>
    <IonHeader>
      <IonToolbar>
        <IonTitle>Register</IonTitle>
      </IonToolbar>
    </IonHeader>
    <IonContent className="ion-padding">
      <div className="flex flex-col items-center justify-center h-full gap-6">
        <h1 className="font-serif text-3xl text-primary">Create Account</h1>
        <p className="text-on-surface-variant">Register page placeholder</p>
        <IonButton routerLink="/login" routerDirection="back">
          Back to Login
        </IonButton>
      </div>
    </IonContent>
  </IonPage>
);

export default RegisterPage;