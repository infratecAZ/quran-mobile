import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { FlatList, Pressable, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAudioPlayer, useAudioPlayerStatus, setAudioModeAsync } from 'expo-audio';
import { useKeepAwake } from 'expo-keep-awake';
import { useApp } from '../../lib/store';
import { T, Card, ARABIC_FONT } from '../../components/ui';
import { QURAN, surahName, Ayah } from '../../lib/quran';
import { audioFile } from '../../lib/audio';
import { AR_NAMES } from '../../data/surahs';

type Item = { s: number; a: number; bism?: boolean };

export default function Reader() {
  const params = useLocalSearchParams<{ n: string; a?: string; play?: string }>();
  const n = Math.min(114, Math.max(1, Number(params.n) || 1));
  const surah = QURAN[n - 1];
  const { theme, t, lang, rtl, arabicSize, showMeaning, showTranslit, speed, repeat, set, toggleBookmark, isBookmarked } = useApp();

  const playlist = useMemo<Item[]>(() => [...(surah.bismillah ? [{ s: 1, a: 1, bism: true }] : []), ...surah.ayahs.map(x => ({ s: n, a: x.a }))], [n, surah]);
  const player = useAudioPlayer(null, { updateInterval: 250 });
  const status = useAudioPlayerStatus(player);
  const [pos, setPos] = useState(-1);
  const [playing, setPlaying] = useState(false);
  const [missing, setMissing] = useState(false);
  const list = useRef<FlatList<Ayah>>(null);
  const live = useRef({ pos: -1, playing: false });
  live.current = { pos, playing };
  useKeepAwake();

  useEffect(() => { setAudioModeAsync({ playsInSilentMode: true, shouldPlayInBackground: true, interruptionMode: 'doNotMix' }).catch(() => {}); }, []);

  const playAt = useCallback((i: number) => {
    const it = playlist[i];
    if (!it) { setPlaying(false); setPos(-1); return; }
    const f = audioFile(it.s, it.a);
    if (!f.exists) { setMissing(true); setPlaying(false); return; }
    setMissing(false);
    player.replace(f.uri);
    player.setPlaybackRate(speed);
    player.play();
    try { player.setActiveForLockScreen(true, { title: `${surahName(n, 'ar')} · ${AR_NAMES[n - 1]}`, artist: 'Mahmoud Khalil Al-Husary' }, { showNextTrack: false, showPreviousTrack: false }); } catch {}
    setPos(i); setPlaying(true);
    if (!it.bism) {
      set({ last: { s: n, a: it.a } });
      list.current?.scrollToIndex({ index: it.a - 1, animated: true, viewPosition: 0.3 });
    }
  }, [playlist, player, speed, n, set]);

  useEffect(() => {
    if (!status.didJustFinish || !live.current.playing) return;
    const i = live.current.pos;
    if (repeat === 'ayah') return playAt(i);
    if (i + 1 < playlist.length) return playAt(i + 1);
    if (repeat === 'surah') return playAt(0);
    setPlaying(false); setPos(-1);
  }, [status.didJustFinish]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => () => { try { player.pause(); player.setActiveForLockScreen(false); } catch {} }, [player]);
  useEffect(() => { if (params.play === '1') playAt(0); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const startAyah = Number(params.a) || 0;
  const toggle = () => { if (playing) { player.pause(); setPlaying(false); } else if (pos >= 0) { player.play(); setPlaying(true); } else playAt(startAyah > 0 && surah.bismillah ? startAyah : Math.max(0, startAyah - 1)); };
  const step = (d: number) => { const base = pos < 0 ? 0 : pos; const i = Math.min(playlist.length - 1, Math.max(0, base + d)); playAt(i); };
  const cycleRepeat = () => set({ repeat: repeat === 'off' ? 'ayah' : repeat === 'ayah' ? 'surah' : 'off' });
  const cycleSpeed = () => set({ speed: speed === 1 ? 1.25 : speed === 1.25 ? 0.75 : 1 });
  useEffect(() => { try { player.setPlaybackRate(speed); } catch {} }, [speed, player]);

  const curAyah = pos >= 0 ? playlist[pos] : undefined;
  const progress = status.duration > 0 ? Math.min(1, status.currentTime / status.duration) : 0;
  const ctl = { color: theme.text, size: 24 };

  const renderAyah = ({ item }: { item: Ayah }) => {
    const active = !!curAyah && !curAyah.bism && curAyah.a === item.a;
    return (
      <Pressable onPress={() => { const i = playlist.findIndex(p => !p.bism && p.a === item.a); playAt(i); }}>
        <Card style={{ padding: 16, gap: 10, borderColor: active ? theme.accent : theme.border, borderWidth: active ? 2 : 1 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <T style={{ color: theme.sub, fontSize: 12 }}>{t.ayah} {n}:{item.a}</T>
            <Pressable onPress={() => toggleBookmark(n, item.a)} hitSlop={12}>
              <Ionicons name={isBookmarked(n, item.a) ? 'bookmark' : 'bookmark-outline'} size={20} color={theme.accent} />
            </Pressable>
          </View>
          <T style={{ fontFamily: ARABIC_FONT, fontSize: arabicSize, lineHeight: arabicSize * 1.9, textAlign: 'right', writingDirection: 'rtl', color: theme.accent }}>{item.ar}</T>
          {showTranslit && item.tr ? (<><View style={{ height: 1, backgroundColor: theme.border }} /><T style={{ color: theme.sub, fontSize: 12 }}>{t.translit}</T><T style={{ color: theme.accent, fontSize: 15 }}>{item.tr}</T></>) : null}
          {showMeaning ? (<><View style={{ height: 1, backgroundColor: theme.border }} /><T style={{ color: theme.sub, fontSize: 12 }}>{t.meaning}</T><T style={{ fontSize: 16, lineHeight: 24 }}>{item.az}</T></>) : null}
        </Card>
      </Pressable>
    );
  };

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', padding: 14, gap: 12 }}>
        <Pressable onPress={() => router.back()} hitSlop={12}><Ionicons name={rtl ? 'chevron-forward' : 'chevron-back'} size={24} color={theme.text} /></Pressable>
        <View style={{ flex: 1, alignItems: 'center' }}>
          <T style={{ fontWeight: '700', fontSize: 17 }}>{surahName(n, lang)}</T>
          <T style={{ color: theme.sub, fontSize: 12 }}>{AR_NAMES[n - 1]} · {n} · {surah.ayahs.length} {t.ayahs}</T>
        </View>
        <View style={{ width: 24 }} />
      </View>
      <FlatList ref={list} data={surah.ayahs} keyExtractor={x => String(x.a)} renderItem={renderAyah}
        ListHeaderComponent={surah.bismillah ? <T style={{ fontFamily: ARABIC_FONT, fontSize: arabicSize + 4, lineHeight: (arabicSize + 4) * 1.9, textAlign: 'center', color: curAyah?.bism ? theme.accent : theme.sub, marginBottom: 8 }}>بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ</T> : undefined}
        contentContainerStyle={{ padding: 16, gap: 12 }}
        initialScrollIndex={startAyah > 1 ? Math.min(startAyah - 1, surah.ayahs.length - 1) : undefined}
        onScrollToIndexFailed={i => setTimeout(() => list.current?.scrollToOffset({ offset: i.averageItemLength * i.index, animated: true }), 100)}
        getItemLayout={undefined} />
      <View style={{ borderTopWidth: 1, borderTopColor: theme.border, backgroundColor: theme.bg, paddingHorizontal: 16, paddingTop: 10, paddingBottom: 6, gap: 8 }}>
        {missing ? <T style={{ color: theme.accent, textAlign: 'center', fontSize: 12 }}>{t.audioMissing}</T> : null}
        <View style={{ height: 3, backgroundColor: theme.border, borderRadius: 2 }}><View style={{ height: 3, width: `${progress * 100}%`, backgroundColor: theme.accent, borderRadius: 2 }} /></View>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <Pressable onPress={cycleRepeat} hitSlop={10}><Ionicons name={repeat === 'ayah' ? 'repeat' : 'repeat'} size={24} color={repeat === 'off' ? theme.sub : theme.accent} />{repeat === 'ayah' ? <T style={{ position: 'absolute', right: -2, top: -4, fontSize: 10, color: theme.accent, fontWeight: '800' }}>1</T> : null}</Pressable>
          <Pressable onPress={() => step(-1)} hitSlop={10}><Ionicons name="play-skip-back" {...ctl} /></Pressable>
          <Pressable onPress={toggle} style={{ width: 56, height: 56, borderRadius: 28, backgroundColor: theme.accent, alignItems: 'center', justifyContent: 'center' }}>
            <Ionicons name={playing ? 'pause' : 'play'} size={28} color={theme.onAccent} />
          </Pressable>
          <Pressable onPress={() => step(1)} hitSlop={10}><Ionicons name="play-skip-forward" {...ctl} /></Pressable>
          <Pressable onPress={cycleSpeed} hitSlop={10}><T style={{ color: theme.accent, fontWeight: '700' }}>{speed}×</T></Pressable>
        </View>
      </View>
    </SafeAreaView>
  );
}
