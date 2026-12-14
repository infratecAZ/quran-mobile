import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../../lib/store';

export default function TabsLayout() {
  const { theme, t } = useApp();
  const icon = (name: React.ComponentProps<typeof Ionicons>['name']) => ({ color, size }: { color: any; size: number }) => <Ionicons name={name} color={color} size={size} />;
  return (
    <Tabs screenOptions={{ headerShown: false, tabBarActiveTintColor: theme.accent, tabBarInactiveTintColor: theme.sub, tabBarStyle: { backgroundColor: theme.bg, borderTopColor: theme.border }, sceneStyle: { backgroundColor: theme.bg } }}>
      <Tabs.Screen name="index" options={{ title: t.home, tabBarIcon: icon('home-outline') }} />
      <Tabs.Screen name="quran" options={{ title: t.quran, tabBarIcon: icon('book-outline') }} />
      <Tabs.Screen name="listen" options={{ title: t.listen, tabBarIcon: icon('headset-outline') }} />
      <Tabs.Screen name="settings" options={{ title: t.settings, tabBarIcon: icon('settings-outline') }} />
    </Tabs>
  );
}
