import { useEffect } from 'react';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useFonts } from 'expo-font';
import {
  MPLUSRounded1c_400Regular,
  MPLUSRounded1c_500Medium,
  MPLUSRounded1c_700Bold,
} from '@expo-google-fonts/m-plus-rounded-1c';
import { YujiSyuku_400Regular } from '@expo-google-fonts/yuji-syuku';
import { LanguageProvider } from '@/i18n/LanguageContext';
import { AppProvider } from '@/state/AppContext';
import { AIRecommendationChat } from '@/components/AIRecommendationChat';
import { FavoriteHeartFeedbackLayer } from '@/components/FavoriteHeartButton';

void SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [loaded, error] = useFonts({
    MPLUSRounded1c_400Regular,
    MPLUSRounded1c_500Medium,
    MPLUSRounded1c_700Bold,
    YujiSyuku_400Regular,
  });

  useEffect(() => {
    if (loaded || error) void SplashScreen.hideAsync();
  }, [loaded, error]);

  if (!loaded && !error) return null;

  return <LanguageProvider><AppProvider><FavoriteHeartFeedbackLayer><><Stack screenOptions={{ headerShown: false }} /><AIRecommendationChat /></></FavoriteHeartFeedbackLayer></AppProvider></LanguageProvider>;
}
