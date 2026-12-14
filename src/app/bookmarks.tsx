import { FlatList, Pressable, View } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useApp } from '../lib/store';
import { T, Card, ARABIC_FONT } from '../components/ui';
import { QURAN, surahName } from '../lib/quran';

export default function Bookmarks() {
  const { theme, t, lang, bookmarks, toggleBookmark } = useApp();
  return (
    <SafeAreaView style={{ flex: 1 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', padding: 16, gap: 12 }}>
        <Pressable onPress={() => router.back()} hitSlop={12}><Ionicons name="chevron-back" size={24} color={theme.text} /></Pressable>
        <T style={{ fontSize: 20, fontWeight: '700' }}>{t.bookmarks}</T>
      </View>
      {bookmarks.length === 0 ? <T style={{ color: theme.sub, textAlign: 'center', marginTop: 40 }}>{t.bookmarksEmpty}</T> : (
        <FlatList data={bookmarks} keyExtractor={k => k} contentContainerStyle={{ padding: 16, gap: 10 }}
          renderItem={({ item }) => {
            const [s, a] = item.split(':').map(Number); const ay = QURAN[s - 1]?.ayahs[a - 1]; if (!ay) return null;
            return (
              <Pressable onPress={() => router.push({ pathname: '/surah/[n]', params: { n: String(s), a: String(a) } })}>
                <Card style={{ padding: 14, gap: 8 }}>
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                    <T style={{ color: theme.accent, fontWeight: '700' }}>{surahName(s, lang)} {s}:{a}</T>
                    <Pressable onPress={() => toggleBookmark(s, a)} hitSlop={10}><Ionicons name="bookmark" size={20} color={theme.accent} /></Pressable>
                  </View>
                  <T style={{ fontFamily: ARABIC_FONT, fontSize: 24, lineHeight: 44, textAlign: 'right', writingDirection: 'rtl' }}>{ay.ar}</T>
                  <T style={{ color: theme.sub, fontSize: 13 }}>{ay.az}</T>
                </Card>
              </Pressable>
            );
          }} />
      )}
    </SafeAreaView>
  );
}
