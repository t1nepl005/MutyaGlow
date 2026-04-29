import React from 'react';
import { Redirect, Route } from 'react-router-dom';
import { IonReactRouter } from '@ionic/react-router';
import { IonRouterOutlet } from '@ionic/react';
import LoginPage from '../pages/LoginPage';
import RegisterPage from '../pages/RegisterPage';
import ProtectedRoute from '../components/ProtectedRoute';
import TabsLayout from '../pages/TabsLayout';
import ProductDetailPage from '../pages/ProductDetailPage';
import CheckoutPage from '../pages/CheckoutPage';
import OrderConfirmationPage from '../pages/OrderConfirmationPage';
import CheckoutSuccessPage from '../pages/CheckoutSuccessPage';
import CheckoutCancelPage from '../pages/CheckoutCancelPage';
import SharedWishlistPage from '../pages/SharedWishlistPage';

import AdminRoute from '../components/AdminRoute';
import AdminLayout from '../pages/admin/AdminLayout';

const Routes: React.FC = () => (
  <IonReactRouter>
    <IonRouterOutlet>
      <Route exact path="/login" component={LoginPage} />
      <Route exact path="/register" component={RegisterPage} />
      
      <AdminRoute path="/admin" component={AdminLayout} />
      
      <ProtectedRoute path="/tabs" component={TabsLayout} />
      <ProtectedRoute path="/product/:id" component={ProductDetailPage} />
      <ProtectedRoute exact path="/checkout" component={CheckoutPage} />
      <ProtectedRoute exact path="/order-confirmation/:id" component={OrderConfirmationPage} />
      <ProtectedRoute exact path="/checkout/success" component={CheckoutSuccessPage} />
      <ProtectedRoute exact path="/checkout/cancel" component={CheckoutCancelPage} />
      <Route exact path="/shared-wishlist/:token" component={SharedWishlistPage} />
      <Redirect exact from="/" to="/login" />
    </IonRouterOutlet>
  </IonReactRouter>
);

export default Routes;