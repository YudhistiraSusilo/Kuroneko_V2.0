const productionApiUrl = 'https://kuroneko-api.fly.dev';

export const API_BASE_URL = (
  process.env.EXPO_PUBLIC_API_BASE_URL || productionApiUrl
).replace(/\/+$/, '');
