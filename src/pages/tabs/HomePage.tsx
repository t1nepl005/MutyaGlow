import React from 'react';
import { IonPage, IonHeader, IonToolbar, IonTitle, IonContent } from '@ionic/react';

const HomePage: React.FC = () => (
  <IonPage>
    <IonHeader>
      <IonToolbar>
        <IonTitle>MutyaGlow</IonTitle>
      </IonToolbar>
    </IonHeader>
    <IonContent className="ion-padding">
      <div className="flex flex-col items-center justify-center h-full gap-4">
        <h1 className="font-serif text-3xl text-primary">Home</h1>
        <p className="text-on-surface-variant">Home page placeholder</p>
      </div>
    </IonContent>
  </IonPage>
);

export default HomePage;