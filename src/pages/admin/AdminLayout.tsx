import React from 'react';
import { Redirect, Route } from 'react-router-dom';
import {
  IonPage, IonTabs, IonRouterOutlet, IonTabBar, IonTabButton, IonLabel, IonIcon,
} from '@ionic/react';
import { barChart, grid, clipboard } from 'ionicons/icons';
import AdminDashboardPage from './AdminDashboardPage';
import AdminProductsPage from './AdminProductsPage';
import AdminProductFormPage from './AdminProductFormPage';
import AdminOrdersPage from './AdminOrdersPage';
import AdminOrderDetailsPage from './AdminOrderDetailsPage';

const AdminLayout: React.FC = () => (
  <IonPage>
    <IonTabs>
      <IonRouterOutlet>
        <Route exact path="/admin/dashboard" component={AdminDashboardPage} />
        <Route exact path="/admin/products/new" component={AdminProductFormPage} />
        <Route exact path="/admin/products/:id" component={AdminProductFormPage} />
        <Route exact path="/admin/products" component={AdminProductsPage} />
        <Route exact path="/admin/orders/:id" component={AdminOrderDetailsPage} />
        <Route exact path="/admin/orders" component={AdminOrdersPage} />
        <Redirect exact from="/admin" to="/admin/dashboard" />
      </IonRouterOutlet>

      <IonTabBar slot="bottom" style={{ '--background': 'var(--ion-background-color)' } as any}>
        <IonTabButton tab="dashboard" href="/admin/dashboard">
          <IonIcon icon={barChart} />
          <IonLabel>Dashboard</IonLabel>
        </IonTabButton>
        <IonTabButton tab="products" href="/admin/products">
          <IonIcon icon={grid} />
          <IonLabel>Products</IonLabel>
        </IonTabButton>
        <IonTabButton tab="orders" href="/admin/orders">
          <IonIcon icon={clipboard} />
          <IonLabel>Orders</IonLabel>
        </IonTabButton>
      </IonTabBar>
    </IonTabs>
  </IonPage>
);

export default AdminLayout;
