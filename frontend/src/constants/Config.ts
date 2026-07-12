import { Platform } from 'react-native';

// Production API URL - Railway backend
const PRODUCTION_URL = 'https://sukun-backend-production-585d.up.railway.app/api';

export const API_URL = Platform.select({
  android: PRODUCTION_URL,
  ios: PRODUCTION_URL,
  default: PRODUCTION_URL,
});

export const STATIC_URL = Platform.select({
  android: 'https://sukun-backend-production-585d.up.railway.app',
  ios: 'https://sukun-backend-production-585d.up.railway.app',
  default: 'https://sukun-backend-production-585d.up.railway.app',
});
