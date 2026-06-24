import { requireNativeModule } from 'expo-modules-core';
import type { ExpoProximityModuleType } from './ExpoProximity.types';

// Throws if the native module isn't present (Expo Go / web / before the first
// EAS dev build). Callers should require this lazily inside a try/catch.
export default requireNativeModule<ExpoProximityModuleType>('ExpoProximity');
