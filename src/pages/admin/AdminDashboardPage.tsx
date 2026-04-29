import React, { useState } from 'react';
import {
  IonPage,
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonGrid,
  IonRow,
  IonCol,
  IonCard,
  IonCardHeader,
  IonCardSubtitle,
  IonCardTitle,
  IonList,
  IonItem,
  IonLabel,
  IonSpinner,
  useIonViewWillEnter,
} from '@ionic/react';
import adminApi from '../../services/adminApi';
import { formatPrice, formatDate } from '../../utils/format';

interface DashboardStats {
  totalProducts: number;
  outOfStock: number;
  totalOrders: number;
  pendingOrders: number;
  totalRevenue: number;
  recentOrders: {
    id: string;
    created_at: string;
    status: string;
    total_amount: number;
    profiles: { display_name: string };
  }[];
}

const AdminDashboardPage: React.FC = () => {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadStats = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await adminApi.get<{ data: DashboardStats }>('/dashboard/stats');
      setStats(res.data.data);
    } catch (err: any) {
      setError(err.response?.data?.error || err.message);
    } finally {
      setLoading(false);
    }
  };

  useIonViewWillEnter(() => {
    loadStats();
  });

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonTitle>Admin Dashboard</IonTitle>
        </IonToolbar>
      </IonHeader>
      <IonContent className="ion-padding">
        {loading ? (
          <div className="ion-text-center ion-padding">
            <IonSpinner name="crescent" />
          </div>
        ) : error ? (
          <div className="ion-text-center ion-padding" style={{ color: 'var(--ion-color-danger)' }}>
            {error}
          </div>
        ) : stats ? (
          <IonGrid>
            <IonRow>
              <IonCol size="12" sizeMd="6" sizeLg="4">
                <IonCard>
                  <IonCardHeader>
                    <IonCardSubtitle>Total Revenue</IonCardSubtitle>
                    <IonCardTitle>{formatPrice(stats.totalRevenue)}</IonCardTitle>
                  </IonCardHeader>
                </IonCard>
              </IonCol>
              <IonCol size="12" sizeMd="6" sizeLg="4">
                <IonCard>
                  <IonCardHeader>
                    <IonCardSubtitle>Orders</IonCardSubtitle>
                    <IonCardTitle>{stats.totalOrders}</IonCardTitle>
                    <p style={{ margin: '8px 0 0', fontSize: '14px', color: 'var(--ion-color-medium)' }}>
                      {stats.pendingOrders} pending
                    </p>
                  </IonCardHeader>
                </IonCard>
              </IonCol>
              <IonCol size="12" sizeMd="6" sizeLg="4">
                <IonCard>
                  <IonCardHeader>
                    <IonCardSubtitle>Products</IonCardSubtitle>
                    <IonCardTitle>{stats.totalProducts}</IonCardTitle>
                    <p style={{ margin: '8px 0 0', fontSize: '14px', color: 'var(--ion-color-danger)' }}>
                      {stats.outOfStock} out of stock
                    </p>
                  </IonCardHeader>
                </IonCard>
              </IonCol>
            </IonRow>

            <IonRow className="ion-margin-top">
              <IonCol size="12">
                <h2 style={{ paddingLeft: '16px' }}>Recent Orders</h2>
                <IonCard>
                  <IonList>
                    {stats.recentOrders.map((order) => (
                      <IonItem key={order.id} routerLink={`/admin/orders/${order.id}`}>
                        <IonLabel>
                          <h2>{order.profiles?.display_name || 'Unknown User'}</h2>
                          <p>{formatDate(order.created_at)} · {order.id.split('-')[0]}</p>
                        </IonLabel>
                        <div slot="end" className="ion-text-right">
                          <div style={{ fontWeight: 'bold' }}>{formatPrice(order.total_amount)}</div>
                          <div style={{
                            fontSize: '12px',
                            color: order.status === 'pending' ? 'var(--ion-color-warning)' : 'var(--ion-color-medium)'
                          }}>
                            {order.status.replace('_', ' ').toUpperCase()}
                          </div>
                        </div>
                      </IonItem>
                    ))}
                    {stats.recentOrders.length === 0 && (
                      <IonItem>
                        <IonLabel color="medium">No recent orders</IonLabel>
                      </IonItem>
                    )}
                  </IonList>
                </IonCard>
              </IonCol>
            </IonRow>
          </IonGrid>
        ) : null}
      </IonContent>
    </IonPage>
  );
};

export default AdminDashboardPage;
