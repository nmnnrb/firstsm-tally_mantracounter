import { Platform } from 'react-native';
import { requireOptionalNativeModule } from 'expo';

export const volume = Platform.OS === 'android' ? requireOptionalNativeModule('JapaVolume') : null;
