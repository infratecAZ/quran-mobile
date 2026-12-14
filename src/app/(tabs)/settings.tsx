import { useCallback, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import { ScrollView, View, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../../lib/store';
import { T, Card, ARABIC_FONT } from '../../components/ui';
import { THEMES } from '../../lib/themes';
import * as DocumentPicker from 'expo-document-picker';
import { installedSurahs, importPicked } from '../../lib/audio';

export default function Settings() {
  const { theme, t, lang, rtl, set, themeId, arabicSize, showMeaning, showTranslit, showLatin, speed } = useApp();
  const [installed, setInstalled] = useState(installedSurahs());
  const [msg, setMsg] = useState('');
  useFocusEffect(useCallback(() => { setInstalled(installedSurahs()); }, []));
  const pick = async () => {
    try {
      const r = await DocumentPicker.getDocumentAsync({ multiple: true, copyToCacheDirectory: true, type: '*/*' });
      if (r.canceled) return;
      const n = importPicked(r.assets.map(a => ({ uri: a.uri, name: a.name })));
      setInstalled(installedSurahs()); setMsg(`${n} ✓`); setTimeout(() => setInstalled(installedSurahs()), 800);
    } catch (e) { setMsg(String(e)); }
  };
  const row = { flexDirection: (rtl ? 'row-reverse' : 'row') as 'row' | 'row-reverse', alignItems: 'center' as const, justifyContent: 'space-between' as const };
  const chip = (label: string, on: boolean, onPress: () => void) => (
    <Pressable key={label} onPress={onPress} style={{ paddingVertical: 8, paddingHorizontal: 16, borderRadius: 20, borderWidth: 1, borderColor: theme.accent, backgroundColor: on ? theme.accent : 'transparent' }}>
      <T style={{ color: on ? theme.onAccent : theme.text, fontWeight: '600' }}>{label}</T>
    </Pressable>
  );
  const toggle = (label: string, on: boolean, onPress: () => void) => (
    <Pressable onPress={onPress} style={row}><T>{label}</T><Ionicons name={on ? 'checkbox' : 'square-outline'} size={26} color={theme.accent} /></Pressable>
  );
  const head = (s: string) => <T rtlAware style={{ color: theme.sub, fontSize: 13, fontWeight: '700', marginTop: 8 }}>{s}</T>;
  return (
    <SafeAreaView style={{ flex: 1 }} edges={['top']}>
      <ScrollView contentContainerStyle={{ padding: 20, gap: 12 }}>
        <T rtlAware style={{ fontSize: 22, fontWeight: '700' }}>{t.settings}</T>
        {head(t.language)}
        <View style={{ flexDirection: 'row', gap: 8 }}>{chip('Azərbaycan dili', lang === 'az', () => set({ lang: 'az' }))}{chip('العربية', lang === 'ar', () => set({ lang: 'ar' }))}</View>
        {head(t.theme)}
        {THEMES.map(th => (
          <Pressable key={th.id} onPress={() => set({ themeId: th.id })}>
            <Card style={[row, { padding: 12, borderColor: themeId === th.id ? theme.accent : theme.border, borderWidth: themeId === th.id ? 2 : 1 }]}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                <View style={{ width: 36, height: 36, borderRadius: 10, backgroundColor: th.bg, borderWidth: 1, borderColor: th.border, alignItems: 'center', justifyContent: 'center' }}>
                  <View style={{ width: 12, height: 12, borderRadius: 6, backgroundColor: th.accent }} />
                </View>
                <T>{lang === 'ar' ? th.ar : th.az}</T>
              </View>
              {themeId === th.id && <Ionicons name="checkmark-circle" size={22} color={theme.accent} />}
            </Card>
          </Pressable>
        ))}
        {head(t.arabicSize)}
        <View style={{ flexDirection: 'row', gap: 8 }}>{[28, 34, 40, 46].map(s => chip(String(s), arabicSize === s, () => set({ arabicSize: s })))}</View>
        <Card style={{ padding: 16 }}><T style={{ fontFamily: ARABIC_FONT, fontSize: arabicSize, lineHeight: arabicSize * 1.8, textAlign: 'center' }}>بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ</T></Card>
        {toggle(t.showMeaning, showMeaning, () => set({ showMeaning: !showMeaning }))}
        {toggle(t.showTranslit, showTranslit, () => set({ showTranslit: !showTranslit }))}
        {toggle(t.showLatin, showLatin, () => set({ showLatin: !showLatin }))}
        {head(t.speed)}
        <View style={{ flexDirection: 'row', gap: 8 }}>{[0.75, 1, 1.25].map(s => chip(`${s}×`, speed === s, () => set({ speed: s })))}</View>
        {head(t.audioPack)}
        <T rtlAware style={{ color: theme.sub }}>{t.audioInstalled}: {installed} / 114</T>
        <Pressable onPress={pick} style={{ alignSelf: rtl ? 'flex-end' : 'flex-start', paddingVertical: 10, paddingHorizontal: 18, borderRadius: 20, backgroundColor: theme.accent }}><T style={{ color: theme.onAccent, fontWeight: '700' }}>{t.importAudio}</T></Pressable>
        {msg ? <T style={{ color: theme.sub }}>{msg}</T> : null}
        {head(t.about)}
        <T rtlAware style={{ color: theme.sub, fontSize: 12, lineHeight: 18 }}>{t.credits}</T>
      </ScrollView>
    </SafeAreaView>
  );
}
