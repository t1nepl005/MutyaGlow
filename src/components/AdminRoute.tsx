import React from 'react';
import { Route, Redirect, RouteProps } from 'react-router-dom';
import { IonSpinner, IonPage, IonContent } from '@ionic/react';
import { useAuthStore } from '../stores/useAuthStore';

interface AdminRouteProps extends RouteProps {
  component: React.ComponentType<any>;
}

const AdminRoute: React.FC<AdminRouteProps> = ({ component: Component, ...rest }) => {
  const { user, isAdmin, loading } = useAuthStore();

  return (
    <Route
      {...rest}
      render={(props) => {
        if (loading) {
          return (
            <IonPage>
              <IonContent className="ion-padding ion-text-center">
                <IonSpinner name="crescent" style={{ marginTop: '40vh' }} />
              </IonContent>
            </IonPage>
          );
        }
        if (!user) {
          return <Redirect to="/login" />;
        }
        if (!isAdmin) {
          return <Redirect to="/tabs/home" />;
        }
        return <Component {...props} />;
      }}
    />
  );
};

export default AdminRoute;
