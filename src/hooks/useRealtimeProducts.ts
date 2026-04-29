import { useEffect } from 'react';
import { supabase } from '../services/supabase';

interface UseRealtimeProductsProps {
  onUpdate: () => void;
  enabled?: boolean;
}

export function useRealtimeProducts({ onUpdate, enabled = true }: UseRealtimeProductsProps) {
  useEffect(() => {
    if (!enabled) return;

    const channel = supabase
      .channel('products-realtime')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'products' },
        (_payload) => {
          onUpdate();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [enabled, onUpdate]);
}
