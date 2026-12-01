import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import { SQLiteProvider } from 'expo-sqlite';
import { StatusBar } from 'expo-status-bar';
import { useColorScheme } from 'react-native';

import { migrate } from '@/lib/db';
import { StoreProvider } from '@/lib/store';
import { useColors } from '@/ui/theme';

export default function RootLayout() {
  const scheme = useColorScheme();
  const c = useColors();
  const base = scheme === 'dark' ? DarkTheme : DefaultTheme;
  return (
    <SQLiteProvider databaseName="morsel.db" onInit={migrate}>
      <StoreProvider>
        <ThemeProvider value={{ ...base, colors: { ...base.colors, background: c.bg, card: c.surface, primary: c.accent, text: c.ink, border: c.line } }}>
          <StatusBar style="auto" />
          <Stack screenOptions={{ headerTintColor: c.accent, headerTitleStyle: { color: c.ink }, contentStyle: { backgroundColor: c.bg } }}>
            <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
            <Stack.Screen name="onboarding" options={{ headerShown: false, gestureEnabled: false }} />
            <Stack.Screen name="allergen/[key]" options={{ title: '', headerBackTitle: 'Tracker' }} />
          </Stack>
        </ThemeProvider>
      </StoreProvider>
    </SQLiteProvider>
  );
}
