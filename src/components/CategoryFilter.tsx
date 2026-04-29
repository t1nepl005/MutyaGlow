import React from 'react';
import { IonChip } from '@ionic/react';

interface CategoryFilterProps {
  activeCategory: string;
  onSelect: (slug: string) => void;
}

const CATEGORIES = [
  { slug: 'all', name: 'All' },
  { slug: 'skincare', name: 'Skincare' },
  { slug: 'makeup', name: 'Makeup' },
  { slug: 'haircare', name: 'Haircare' },
  { slug: 'bodycare', name: 'Bodycare' },
  { slug: 'fragrances', name: 'Fragrances' },
  { slug: 'nailcare', name: 'Nailcare' },
  { slug: 'tools', name: 'Tools' },
];

export const CategoryFilter: React.FC<CategoryFilterProps> = ({ activeCategory, onSelect }) => {
  return (
    <div className="flex overflow-x-auto gap-2 px-margin-mobile md:px-margin-desktop py-2" style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}>
      <style>{`.flex::-webkit-scrollbar { display: none; }`}</style>
      {CATEGORIES.map((cat) => (
        <IonChip 
          key={cat.slug}
          onClick={() => onSelect(cat.slug)}
          className={`flex-shrink-0 font-body text-sm font-medium ${
            activeCategory === cat.slug 
              ? 'bg-primary text-on-primary' 
              : 'bg-surface-container text-on-surface-variant'
          }`}
        >
          {cat.name}
        </IonChip>
      ))}
    </div>
  );
};
