import { useFonts } from 'expo-font';
import { Stack, router } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';
import { supabase } from '../src/lib/supabase';
import { useAuthStore } from '../src/stores/authStore';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const { setSession, fetchProfile } = useAuthStore();

  const [fontsLoaded] = useFonts({
    'DotGothic16-Regular': require('../assets/fonts/DotGothic16-Regular.ttf'),
  });

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      if (session) fetchProfile(session.user.id);
    });

    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        setSession(session);
        if (session) fetchProfile(session.user.id);
        else router.replace('/(auth)/login');
      }
    );

    return () => listener.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (fontsLoaded) SplashScreen.hideAsync();
  }, [fontsLoaded]);

  if (!fontsLoaded) return null;

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="(auth)" />
      <Stack.Screen name="(tabs)" />
      <Stack.Screen
        name="stall/[id]"
        options={{ headerShown: true, title: '노점상 상세', presentation: 'modal' }}
      />
      <Stack.Screen
        name="stall/report"
        options={{ headerShown: true, title: '노점상 제보', presentation: 'modal' }}
      />
      <Stack.Screen
        name="picker/location"
        options={{ headerShown: true, title: '위치 선택', presentation: 'modal' }}
      />
    </Stack>
  );
}
