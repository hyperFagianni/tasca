import { isLiquidGlassAvailable } from 'expo-glass-effect';
import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { Platform, useColorScheme } from 'react-native';

import { t } from '@/lib/i18n';
import { StoreProvider } from '@/lib/store';
import { useTheme } from '@/lib/theme';

SplashScreen.preventAutoHideAsync();

// Garantisce che la Home sia sempre sotto (es. app aperta da un link tasca://add?...)
export const unstable_settings = { anchor: 'index' };

// Su iOS 26 la barra è già in vetro liquido nativo: la sfocatura serve solo alle versioni precedenti
const NEEDS_BLUR = Platform.OS === 'ios' && !isLiquidGlassAvailable();

export default function RootLayout() {
  const scheme = useColorScheme();
  const th = useTheme();

  useEffect(() => {
    SplashScreen.hideAsync();
  }, []);

  const base = scheme === 'dark' ? DarkTheme : DefaultTheme;
  const navTheme = {
    ...base,
    // Sfondo trasparente: ogni schermata disegna il proprio sfondo ambientale (AmbientBackground)
    colors: { ...base.colors, background: 'transparent', card: th.background, primary: th.accent, text: th.text, border: 'transparent' },
  };

  return (
    <StoreProvider>
      <ThemeProvider value={navTheme}>
        <StatusBar style="auto" />
        <Stack
          screenOptions={{
            headerTintColor: th.accent,
            headerTitleStyle: { color: th.text, fontWeight: '600' },
            headerShadowVisible: false,
            // iOS: barra in vetro trasparente sopra il contenuto (Liquid Glass su iOS 26, sfocatura prima)
            headerTransparent: Platform.OS === 'ios',
            headerBlurEffect: NEEDS_BLUR ? (scheme === 'dark' ? 'systemChromeMaterialDark' : 'systemChromeMaterialLight') : undefined,
            headerStyle: Platform.OS === 'ios' ? undefined : { backgroundColor: th.background },
            contentStyle: { backgroundColor: th.background },
          }}>
          <Stack.Screen name="index" options={{ title: t.appName }} />
          <Stack.Screen name="card/[id]" options={{ title: '' }} />
          <Stack.Screen name="edit" options={{ presentation: 'modal', title: t.newCard }} />
          <Stack.Screen name="scan" options={{ presentation: 'fullScreenModal', headerShown: false }} />
          <Stack.Screen name="photo" options={{ presentation: 'fullScreenModal', headerShown: false }} />
          <Stack.Screen name="settings" options={{ title: t.settings }} />
          <Stack.Screen name="add" options={{ headerShown: false }} />
        </Stack>
      </ThemeProvider>
    </StoreProvider>
  );
}
