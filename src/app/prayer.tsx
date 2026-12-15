import { useMemo, useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useApp } from '../lib/store';
import { T, Card } from '../components/ui';
import { useNow, fmtLeft } from '../lib/useNow';
import { CITIES, METHODS, PRAYER_KEYS, PRAYER_NAMES, MethodId, computeDay, hhmm, nextPrayer } from '../lib/prayer';

export default function Prayer() {
  const { theme, t, lang, rtl, cityId, methodId, adjust, set } = useApp();
  const now = useNow();
  const city = CITIES.find(c => c.id === cityId) ?? CITIES[0];
  const times = useMemo(() => computeDay(now, city, methodId as MethodId, adjust), [now.getDate(), city, methodId, adjust]); // eslint-disable-line react-hooks/exhaustive-deps
  const next = nextPrayer(now, city, methodId as MethodId, adjust);
  const [openCity, setOpenCity] = useState(false);
  const row = { flexDirection: (rtl ? 'row-reverse' : 'row') as 'row' | 'row-reverse', alignItems: 'center' as const, justifyContent: 'space-between' as const };
  const head = (s: string) => <T rtlAware style={{ color: theme.sub, fontSize: 13, fontWeight: '700', marginTop: 10 }}>{s}</T>;
  const bump = (k: string, d: number) => set({ adjust: { ...adjust, [k]: (adjust[k] ?? 0) + d } });
  return (
    <SafeAreaView style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={{ padding: 16, gap: 10 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <Pressable onPress={() => router.back()} hitSlop={12}><Ionicons name={rtl ? 'chevron-forward' : 'chevron-back'} size={24} color={theme.text} /></Pressable>
          <T style={{ fontSize: 20, fontWeight: '700' }}>{t.prayer}</T>
        </View>
        <Card style={{ padding: 18, gap: 4, alignItems: 'center' }}>
          <T style={{ color: theme.sub, fontSize: 13 }}>{t.nextPrayer}</T>
          <T style={{ fontSize: 22, fontWeight: '700', color: theme.accent }}>{lang === 'ar' ? PRAYER_NAMES[next.key].ar : PRAYER_NAMES[next.key].az} · {hhmm(next.at)}</T>
          <T style={{ fontSize: 30, fontWeight: '700', fontVariant: ['tabular-nums'] }}>{fmtLeft(next.at.getTime() - now.getTime())}</T>
        </Card>
        {PRAYER_KEYS.map(k => (
          <Card key={k} style={[row, { padding: 14, borderColor: next.key === k ? theme.accent : theme.border, borderWidth: next.key === k ? 2 : 1 }]}>
            <T style={{ fontSize: 16, fontWeight: '600' }}>{lang === 'ar' ? PRAYER_NAMES[k].ar : PRAYER_NAMES[k].az}</T>
            <T style={{ fontSize: 20, fontWeight: '700', fontVariant: ['tabular-nums'], color: next.key === k ? theme.accent : theme.text }}>{hhmm(times[k])}</T>
          </Card>
        ))}
        {head(t.city)}
        <Pressable onPress={() => setOpenCity(!openCity)}>
          <Card style={[row, { padding: 14 }]}><T style={{ fontWeight: '600' }}>{lang === 'ar' ? city.ar : city.az}</T><Ionicons name={openCity ? 'chevron-up' : 'chevron-down'} size={20} color={theme.accent} /></Card>
        </Pressable>
        {openCity && CITIES.map(c => (
          <Pressable key={c.id} onPress={() => { set({ cityId: c.id }); setOpenCity(false); }}>
            <Card style={[row, { padding: 12 }]}><T>{lang === 'ar' ? c.ar : c.az}</T>{c.id === cityId ? <Ionicons name="checkmark-circle" size={20} color={theme.accent} /> : null}</Card>
          </Pressable>
        ))}
        {head(t.method)}
        {METHODS.map(m => (
          <Pressable key={m.id} onPress={() => set({ methodId: m.id })}>
            <Card style={{ padding: 12, gap: 2, borderColor: methodId === m.id ? theme.accent : theme.border, borderWidth: methodId === m.id ? 2 : 1 }}>
              <View style={row}><T style={{ fontWeight: '600', flex: 1 }}>{lang === 'ar' ? m.ar : m.az}</T>{methodId === m.id ? <Ionicons name="checkmark-circle" size={20} color={theme.accent} /> : null}</View>
              <T rtlAware style={{ color: theme.sub, fontSize: 12 }}>{m.note}</T>
            </Card>
          </Pressable>
        ))}
        {head(t.adjustTitle)}
        {PRAYER_KEYS.map(k => (
          <View key={k} style={row}>
            <T>{lang === 'ar' ? PRAYER_NAMES[k].ar : PRAYER_NAMES[k].az}</T>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
              <Pressable onPress={() => bump(k, -1)} hitSlop={8}><Ionicons name="remove-circle-outline" size={28} color={theme.accent} /></Pressable>
              <T style={{ width: 34, textAlign: 'center', fontWeight: '700' }}>{(adjust[k] ?? 0) > 0 ? '+' : ''}{adjust[k] ?? 0}</T>
              <Pressable onPress={() => bump(k, 1)} hitSlop={8}><Ionicons name="add-circle-outline" size={28} color={theme.accent} /></Pressable>
            </View>
          </View>
        ))}
        <T rtlAware style={{ color: theme.sub, fontSize: 12, lineHeight: 18, marginTop: 8 }}>{t.calcNote}</T>
      </ScrollView>
    </SafeAreaView>
  );
}
