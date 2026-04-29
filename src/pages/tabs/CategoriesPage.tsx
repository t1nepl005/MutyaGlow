import React, { useState } from 'react';
import { IonPage, IonContent, IonGrid, IonRow, IonCol, IonCard } from '@ionic/react';
import { AppHeader } from '../../components/AppHeader';
import { useHistory } from 'react-router-dom';

const CATEGORIES = [
  { slug: 'skincare', name: 'Skincare', icon: '✨' },
  { slug: 'makeup', name: 'Makeup', icon: '💄' },
  { slug: 'haircare', name: 'Haircare', icon: '💧' },
  { slug: 'bodycare', name: 'Bodycare', icon: '🧴' },
  { slug: 'fragrances', name: 'Fragrances', icon: '🌸' },
  { slug: 'nailcare', name: 'Nailcare', icon: '💅' },
  { slug: 'tools', name: 'Tools', icon: '🖌️' },
];

const CategoriesPage: React.FC = () => {
  const history = useHistory();
  const [counts] = useState<Record<string, number>>({});

  return (
    <IonPage>
      <AppHeader title="Categories" />
      <IonContent>
        <div className="px-margin-mobile md:px-margin-desktop py-6">
          <IonGrid className="p-0">
            <IonRow>
              {CATEGORIES.map((cat) => (
                <IonCol size="6" sizeMd="4" key={cat.slug} className="p-2">
                  <IonCard 
                    className="bg-surface-container rounded-lg p-6 text-center hover:shadow-luxe transition-shadow cursor-pointer m-0 flex flex-col items-center justify-center aspect-square"
                    onClick={() => history.push(`/tabs/home?category=${cat.slug}`)}
                  >
                    <div className="text-4xl mb-3">{cat.icon}</div>
                    <h3 className="font-serif font-medium text-lg text-on-surface">{cat.name}</h3>
                    {counts[cat.slug] !== undefined && (
                      <span className="text-xs text-outline mt-1">{counts[cat.slug]} Products</span>
                    )}
                  </IonCard>
                </IonCol>
              ))}
            </IonRow>
          </IonGrid>
        </div>
      </IonContent>
    </IonPage>
  );
};

export default CategoriesPage;