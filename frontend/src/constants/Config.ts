import { Platform } from 'react-native';

// Set this to your computer's local IP (e.g. 192.168.x.x) if testing on a physical phone via Expo Go
const DEV_HOST = '192.168.1.4'; 

export const API_URL = Platform.select({
  android: `http://${DEV_HOST}:5000/api`,
  ios: `http://${DEV_HOST}:5000/api`,
  default: `http://${DEV_HOST}:5000/api`,
});

export const STATIC_URL = Platform.select({
  android: `http://${DEV_HOST}:5000`,
  ios: `http://${DEV_HOST}:5000`,
  default: `http://${DEV_HOST}:5000`,
});
