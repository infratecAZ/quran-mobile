import { useState } from 'react';
import { FlatList, Pressable, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useApp } from '../../lib/store';
import { T, Card, ARABIC_FONT } from '../../components/ui';
import { QURAN, surahName } from '../../lib/quran';
import { AR_NAMES, JUZ_START } from '../../data/surahs';

export function SurahList({ autoplay }: { autoplay?: boolean }) {
  const { theme, t, lang, rtl } = useApp();
  return (
    <FlatList data={QURAN} keyExtractor={s => String(s.n)} contentContainerStyle={{ padding: 16, gap: 10 }}
      renderItem={({ item: s }) => (
        <Pressable onPress={() => router.push({ pathname: '/surah/[n]', params: { n: String(s.n), ...(autoplay ? { play: '1' } : {}) } })}>
          <Card style={{ padding: 14, flexDirection: rtl ? 'row-reverse' : 'row', alignItems: 'center', gap: 14 }}>
            <View style={{ width: 38, height: 38, borderRadius: 19, borderWidth: 1, borderColor: theme.accent, alignItems: 'center', justifyContent: 'center' }}>
              <T style={{ color: theme.accent, fontSize: 13, fontWeight: '700' }}>{s.n}</T>
            </View>
            <View style={{ flex: 1 }}>
              <T rtlAware style={{ fontSize: 16, fontWeight: '600' }}>{surahName(s.n, lang)}</T>
              <T rtlAware style={{ color: theme.sub, fontSize: 12 }}>{s.ayahs.length} {t.ayahs}</T>
            </View>
            <T style={{ fontFamily: ARABIC_FONT, fontSize: 24, color: theme.accent }}>{AR_NAMES[s.n - 1]}</T>
          </Card>
        </Pressable>
      )} />
  );
}

export default function QuranTab() {
  const { theme, t, lang, rtl } = useApp();
  const params = useLocalSearchParams<{ tab?: string }>();
  const [tab, setTab] = useState<'surah' | 'juz'>(params.tab === 'juz' ? 'juz' : 'surah');
  const seg = (id: 'surah' | 'juz', label: string) => (
    <Pressable key={id} onPress={() => setTab(id)} style={{ paddingVertical: 8, paddingHorizontal: 18, borderRadius: 20, backgroundColor: tab === id ? theme.accent : 'transparent' }}>
      <T style={{ color: tab === id ? theme.onAccent : theme.sub, fontWeight: '600' }}>{label}</T>
    </Pressable>
  );
  return (
    <SafeAreaView style={{ flex: 1 }} edges={['top']}>
      <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 8, paddingTop: 12 }}>{seg('surah', t.surahs_tab)}{seg('juz', t.juz_tab)}</View>
      {tab === 'surah' ? <SurahList /> : (
        <FlatList data={JUZ_START} keyExtractor={(_, i) => String(i)} contentContainerStyle={{ padding: 16, gap: 10 }}
          renderItem={({ item, index }) => (
            <Pressable onPress={() => router.push({ pathname: '/surah/[n]', params: { n: String(item[0]), a: String(item[1]) } })}>
              <Card style={{ padding: 16, flexDirection: rtl ? 'row-reverse' : 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                <T style={{ fontWeight: '700', fontSize: 16 }}>{t.juzWord} {index + 1}</T>
                <T style={{ color: theme.sub }}>{surahName(item[0], lang)} · {item[1]}</T>
              </Card>
            </Pressable>
          )} />
      )}
    </SafeAreaView>
  );
}
