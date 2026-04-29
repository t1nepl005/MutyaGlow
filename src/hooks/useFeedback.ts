import { useHaptics, type HapticType } from './useHaptics';
import { useIonToast } from '@ionic/react';
import { Toast } from '@capacitor/toast';
import { Capacitor } from '@capacitor/core';

export interface FeedbackOptions {
  message?: string;
  duration?: 'short' | 'long';
  color?: 'success' | 'danger' | 'warning' | 'primary';
  haptic?: HapticType;
  buttons?: { text: string; handler?: () => boolean | void }[];
}

const DURATION_MS = { short: 2000, long: 3500 } as const;

export const useFeedback = () => {
  const haptics = useHaptics();
  const [presentIonToast] = useIonToast();

  const showFeedback = async (options: FeedbackOptions) => {
    // 1. Haptic — fire immediately, don't await
    if (options.haptic) {
      haptics[options.haptic]();
    }

    if (!options.message) return;

    // 2. Toast — choose strategy
    const isNative = Capacitor.isNativePlatform();
    const useCapacitorToast = isNative && !options.color;

    if (useCapacitorToast) {
      await Toast.show({
        text: options.message,
        duration: options.duration ?? 'short',
        position: 'bottom',
      });
    } else {
      presentIonToast({
        message: options.message,
        duration: DURATION_MS[options.duration ?? 'short'],
        color: options.color,
        position: 'bottom',
        buttons: options.buttons,
      });
    }
  };

  return { showFeedback };
};
