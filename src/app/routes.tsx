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
import AddressBookPage from '../pages/AddressBookPage';
import OrderHistoryPage from '../pages/OrderHistoryPage';
import OrderDetailsPage from '../pages/OrderDetailsPage';
import WishlistsPage from '../pages/WishlistsPage';
import WishlistDetailsPage from '../pages/WishlistDetailsPage';
import SharedWishlistPage from '../pages/SharedWishlistPage';

const Routes: React.FC = () => (
  <IonReactRouter>
    <IonRouterOutlet>
      <Route exact path="/login" component={LoginPage} />
      <Route exact path="/register" component={RegisterPage} />
      <ProtectedRoute path="/tabs" component={TabsLayout} />
      <ProtectedRoute exact path="/tabs/account/addresses" component={AddressBookPage} />
      <ProtectedRoute exact path="/tabs/account/orders" component={OrderHistoryPage} />
      <ProtectedRoute exact path="/tabs/account/orders/:id" component={OrderDetailsPage} />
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