import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useFonts, AmiriQuran_400Regular } from '@expo-google-fonts/amiri-quran';
import { AppProvider, useApp } from '../lib/store';

function Inner() {
  const { theme, ready } = useApp();
  const [fontsLoaded] = useFonts({ AmiriQuran_400Regular });
  if (!ready || !fontsLoaded) return null;
  return (
    <>
      <StatusBar style={theme.dark ? 'light' : 'dark'} />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: theme.bg } }} />
    </>
  );
}
export default function Root() { return <AppProvider><Inner /></AppProvider>; }
