import React from 'react';
import { Redirect, Route } from 'react-router-dom';
import {
  IonPage,
  IonTabs,
  IonRouterOutlet,
  IonTabBar,
  IonTabButton,
  IonIcon,
  IonLabel,
} from '@ionic/react';
import { Home, Grid3X3, ShoppingCart, Heart, User } from 'lucide-react';

import HomePage from './tabs/HomePage';
import CategoriesPage from './tabs/CategoriesPage';
import CartPage from './tabs/CartPage';
import WishlistPage from './tabs/WishlistPage';
import AccountPage from './tabs/AccountPage';

const TabsLayout: React.FC = () => (
  <IonPage>
    <IonTabs>
      <IonRouterOutlet>
        <Route exact path="/tabs/home" component={HomePage} />
        <Route exact path="/tabs/categories" component={CategoriesPage} />
        <Route exact path="/tabs/cart" component={CartPage} />
        <Route exact path="/tabs/wishlist" component={WishlistPage} />
        <Route exact path="/tabs/account" component={AccountPage} />
        <Redirect exact from="/tabs" to="/tabs/home" />
      </IonRouterOutlet>

      <IonTabBar slot="bottom" className="border-t border-outline-variant">
        <IonTabButton tab="home" href="/tabs/home">
          <IonIcon icon={Home as unknown as string} />
          <IonLabel>Home</IonLabel>
        </IonTabButton>

        <IonTabButton tab="categories" href="/tabs/categories">
          <IonIcon icon={Grid3X3 as unknown as string} />
          <IonLabel>Categories</IonLabel>
        </IonTabButton>

        <IonTabButton tab="cart" href="/tabs/cart">
          <IonIcon icon={ShoppingCart as unknown as string} />
          <IonLabel>Cart</IonLabel>
        </IonTabButton>

        <IonTabButton tab="wishlist" href="/tabs/wishlist">
          <IonIcon icon={Heart as unknown as string} />
          <IonLabel>Wishlist</IonLabel>
        </IonTabButton>

        <IonTabButton tab="account" href="/tabs/account">
          <IonIcon icon={User as unknown as string} />
          <IonLabel>Account</IonLabel>
        </IonTabButton>
      </IonTabBar>
    </IonTabs>
  </IonPage>
);

export default TabsLayout;