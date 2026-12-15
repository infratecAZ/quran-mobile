import { View, ScrollView, Pressable } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useApp } from '../../lib/store';
import { T, Card, ARABIC_FONT } from '../../components/ui';
import { surahName } from '../../lib/quran';
import { CITIES, PRAYER_NAMES, MethodId, nextPrayer, hhmm } from '../../lib/prayer';
import { useNow } from '../../lib/useNow';

export default function Home() {
  const { theme, t, lang, rtl, last, bookmarks, cityId, methodId, adjust } = useApp();
  const now = useNow(30000);
  const np = nextPrayer(now, CITIES.find(c => c.id === cityId) ?? CITIES[0], methodId as MethodId, adjust);
  const tile = (icon: React.ComponentProps<typeof Ionicons>['name'], label: string, onPress: () => void) => (
    <Pressable key={label} onPress={onPress} style={{ width: '48%' }}>
      <Card style={{ paddingVertical: 20, alignItems: 'center', gap: 8 }}>
        <Ionicons name={icon} size={24} color={theme.accent} />
        <T style={{ fontWeight: '600', fontSize: 14 }}>{label}</T>
      </Card>
    </Pressable>
  );
  return (
    <SafeAreaView style={{ flex: 1 }} edges={['top']}>
      <ScrollView contentContainerStyle={{ padding: 20, gap: 16 }}>
        <T style={{ fontSize: 22, fontWeight: '700', color: theme.accent }}>{t.app}</T>
        <T style={{ fontFamily: ARABIC_FONT, fontSize: 110, lineHeight: 170, textAlign: 'center', color: theme.accent }}>الله</T>
        <Pressable onPress={() => router.push('/prayer')}>
          <Card style={{ padding: 16, flexDirection: rtl ? 'row-reverse' : 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <View style={{ flexDirection: rtl ? 'row-reverse' : 'row', alignItems: 'center', gap: 12 }}>
              <Ionicons name="moon-outline" size={26} color={theme.accent} />
              <View><T rtlAware style={{ color: theme.sub, fontSize: 12 }}>{t.nextPrayer}</T><T rtlAware style={{ fontSize: 18, fontWeight: '700' }}>{lang === 'ar' ? PRAYER_NAMES[np.key].ar : PRAYER_NAMES[np.key].az}</T></View>
            </View>
            <T style={{ fontSize: 30, fontWeight: '700', fontVariant: ['tabular-nums'] }}>{hhmm(np.at)}</T>
          </Card>
        </Pressable>
        <Pressable onPress={() => router.push({ pathname: '/surah/[n]', params: { n: String(last.s), a: String(last.a) } })}>
          <Card style={{ padding: 18, gap: 8 }}>
            <T style={{ color: theme.sub, fontSize: 13 }}>{t.continue}</T>
            <T style={{ fontSize: 20, fontWeight: '700' }}>{surahName(last.s, lang)} · {t.ayah} {last.a}</T>
            <T style={{ color: theme.sub, fontSize: 13 }}>{last.s} / 114</T>
          </Card>
        </Pressable>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 12 }}>
          {tile('book-outline', t.surahs, () => router.push('/quran'))}
          {tile('library-outline', t.juz, () => router.push({ pathname: '/quran', params: { tab: 'juz' } }))}
          {tile('headset-outline', t.listenQ, () => router.push('/listen'))}
          {tile('moon-outline', t.prayer, () => router.push('/prayer'))}
          {tile('bookmark-outline', `${t.bookmarks} (${bookmarks.length})`, () => router.push('/bookmarks'))}
        </View>
        <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 6, marginTop: 4 }}>
          <Ionicons name="cloud-offline-outline" size={16} color={theme.sub} /><T style={{ color: theme.sub, fontSize: 12 }}>{t.offline}</T>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
