import React from 'react';
import { Redirect, Route } from 'react-router-dom';
import {
  IonPage,
  IonTabs,
  IonRouterOutlet,
  IonTabBar,
  IonTabButton,
  IonLabel,
  IonBadge,
} from '@ionic/react';
import { Home, Grid3X3, ShoppingCart, Heart, User, List } from 'lucide-react';

import HomePage from './tabs/HomePage';
import CategoriesPage from './tabs/CategoriesPage';
import CartPage from './tabs/CartPage';
import WishlistPage from './tabs/WishlistPage';
import AccountPage from './tabs/AccountPage';
import WishlistsPage from './WishlistsPage';
import WishlistDetailsPage from './WishlistDetailsPage';
import AddressBookPage from './AddressBookPage';
import OrderHistoryPage from './OrderHistoryPage';
import OrderDetailsPage from './OrderDetailsPage';
import { useCartStore } from '../stores/useCartStore';

const TabsLayout: React.FC = () => {
  const count = useCartStore((state) => state.itemCount);

  return (
    <IonPage>
      <IonTabs>
        <IonRouterOutlet>
          <Route exact path="/tabs/home" component={HomePage} />
          <Route exact path="/tabs/categories" component={CategoriesPage} />
          <Route exact path="/tabs/cart" component={CartPage} />
          <Route exact path="/tabs/wishlist" component={WishlistPage} />
          <Route exact path="/tabs/wishlists" component={WishlistsPage} />
          <Route exact path="/tabs/wishlists/:id" component={WishlistDetailsPage} />
          <Route exact path="/tabs/account" component={AccountPage} />
          <Route exact path="/tabs/account/addresses" component={AddressBookPage} />
          <Route exact path="/tabs/account/orders" component={OrderHistoryPage} />
          <Route exact path="/tabs/account/orders/:id" component={OrderDetailsPage} />
          <Redirect exact from="/tabs" to="/tabs/home" />
        </IonRouterOutlet>

        <IonTabBar 
          slot="bottom" 
          className="border-t border-outline-variant"
          style={{ 
            height: '64px', 
            '--background': 'var(--ion-background-color)',
            '--color': 'var(--ion-color-medium)', /* maps to outline */
            '--color-selected': 'var(--ion-color-primary)' 
          } as any}
        >
          <IonTabButton tab="home" href="/tabs/home">
            <Home className="w-6 h-6 mb-1" />
            <IonLabel>Home</IonLabel>
          </IonTabButton>

          <IonTabButton tab="categories" href="/tabs/categories">
            <Grid3X3 className="w-6 h-6 mb-1" />
            <IonLabel>Categories</IonLabel>
          </IonTabButton>

          <IonTabButton tab="cart" href="/tabs/cart" className="relative">
            <ShoppingCart className="w-6 h-6 mb-1" />
            <IonLabel>Cart</IonLabel>
            {count > 0 && (
              <IonBadge color="danger" className="absolute top-1 right-[calc(50%-24px)]">
                {count}
              </IonBadge>
            )}
          </IonTabButton>

          <IonTabButton tab="wishlists" href="/tabs/wishlists">
            <List className="w-6 h-6 mb-1" />
            <IonLabel>Wishlists</IonLabel>
          </IonTabButton>

          <IonTabButton tab="wishlist" href="/tabs/wishlist">
            <Heart className="w-6 h-6 mb-1" />
            <IonLabel>Favorites</IonLabel>
          </IonTabButton>

          <IonTabButton tab="account" href="/tabs/account">
            <User className="w-6 h-6 mb-1" />
            <IonLabel>Account</IonLabel>
          </IonTabButton>
        </IonTabBar>
      </IonTabs>
    </IonPage>
  );
};

export default TabsLayout;