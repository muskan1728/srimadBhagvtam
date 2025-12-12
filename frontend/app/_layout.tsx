import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { PaperProvider, MD3DarkTheme, MD3LightTheme } from 'react-native-paper';
import { useColorScheme } from 'react-native';
import { AppProvider } from '../contexts/AppContext';

export default function RootLayout() {
  const colorScheme = useColorScheme();

  return (
    <AppProvider>
      <PaperProvider theme={colorScheme === 'dark' ? MD3DarkTheme : MD3LightTheme}>
        <StatusBar style={colorScheme === 'dark' ? 'light' : 'dark'} />
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="canto-detail" options={{ headerShown: false }} />
          <Stack.Screen name="chapter-detail" options={{ headerShown: false }} />
          <Stack.Screen name="verse-detail" options={{ headerShown: false }} />
        </Stack>
      </PaperProvider>
    </AppProvider>
  );
}
