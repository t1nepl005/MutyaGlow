import React from 'react';
import { IonCard, IonCardContent, IonSkeletonText } from '@ionic/react';

export const ProductSkeleton: React.FC = () => {
  return (
    <>
      {[1, 2, 3, 4, 5, 6].map((i) => (
        <IonCard key={i} className="rounded-soft shadow-card m-0 overflow-hidden">
          <IonSkeletonText animated style={{ width: '100%', aspectRatio: '1/1', margin: 0 }} />
          <IonCardContent className="p-3">
            <IonSkeletonText animated style={{ width: '40%', height: '12px', marginBottom: '8px' }} />
            <IonSkeletonText animated style={{ width: '100%', height: '16px', marginBottom: '4px' }} />
            <IonSkeletonText animated style={{ width: '80%', height: '16px', marginBottom: '12px' }} />
            <IonSkeletonText animated style={{ width: '60%', height: '20px', marginBottom: '16px' }} />
            <IonSkeletonText animated style={{ width: '100%', height: '24px' }} />
          </IonCardContent>
        </IonCard>
      ))}
    </>
  );
};
