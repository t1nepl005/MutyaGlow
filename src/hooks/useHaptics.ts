import { Haptics, ImpactStyle, NotificationType } from '@capacitor/haptics';
import { Capacitor } from '@capacitor/core';

const isNative = Capacitor.isNativePlatform();

const fire = (fn: () => Promise<void>) => {
  if (isNative) fn();
};

export type HapticType =
  | 'cartAdd' | 'cartRemove'
  | 'quantityUp' | 'quantityDown'
  | 'favoriteOn' | 'favoriteOff'
  | 'wishlistAdd' | 'wishlistRemove'
  | 'success' | 'error' | 'warning' | 'heavy';

export const useHaptics = () => ({
  cartAdd: () => fire(() => Haptics.impact({ style: ImpactStyle.Medium })),
  cartRemove: () => fire(() => Haptics.impact({ style: ImpactStyle.Light })),
  quantityUp: () => fire(() => Haptics.impact({ style: ImpactStyle.Light })),
  quantityDown: () => fire(() => Haptics.impact({ style: ImpactStyle.Light })),
  favoriteOn: () => fire(() => Haptics.impact({ style: ImpactStyle.Medium })),
  favoriteOff: () => fire(() => Haptics.impact({ style: ImpactStyle.Light })),
  wishlistAdd: () => fire(() => Haptics.impact({ style: ImpactStyle.Light })),
  wishlistRemove: () => fire(() => Haptics.impact({ style: ImpactStyle.Light })),
  success: () => fire(() => Haptics.notification({ type: NotificationType.Success })),
  error: () => fire(() => Haptics.notification({ type: NotificationType.Error })),
  warning: () => fire(() => Haptics.notification({ type: NotificationType.Warning })),
  heavy: () => fire(() => Haptics.impact({ style: ImpactStyle.Heavy })),
});
