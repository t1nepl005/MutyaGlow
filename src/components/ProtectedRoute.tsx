import React from 'react';
import { Route, Redirect } from 'react-router-dom';
import { IonSpinner } from '@ionic/react';
import { useAuthStore } from '../stores/useAuthStore';

interface ProtectedRouteProps {
  path: string;
  component: React.ComponentType<any>;
  exact?: boolean;
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  component: Component,
  ...rest
}) => {
  const { user, loading } = useAuthStore();

  return (
    <Route
      {...rest}
      render={(props) => {
        if (loading) {
          return (
            <div className="flex h-full items-center justify-center">
              <IonSpinner name="crescent" />
            </div>
          );
        }
        if (!user) {
          return <Redirect to="/login" />;
        }
        return <Component {...props} />;
      }}
    />
  );
};

export default ProtectedRoute;