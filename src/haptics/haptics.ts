import * as Haptics from 'expo-haptics';
import { log } from '../lib/log';

/** Light tap — one sujood counted. Fails silently if haptics are unavailable. */
export async function hapticSujood(): Promise<void> {
  try {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  } catch (e) {
    log('haptic (sujood) unavailable', e);
  }
}

/** Stronger double feedback — one rak3a completed. */
export async function hapticRakaa(): Promise<void> {
  try {
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    // a second, heavier tap shortly after for a clear "double" feel
    setTimeout(() => {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy).catch(() => {});
    }, 140);
  } catch (e) {
    log('haptic (rak3a) unavailable', e);
  }
}

/** Subtle selection tick — manual correction buttons. */
export async function hapticManual(): Promise<void> {
  try {
    await Haptics.selectionAsync();
  } catch (e) {
    log('haptic (manual) unavailable', e);
  }
}
