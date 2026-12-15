import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useContext, useEffect, useMemo, useState, useCallback } from 'react';
import { THEMES, Theme } from './themes';
import { Lang, Strings, strings } from './i18n';

export type Repeat = 'off' | 'ayah' | 'surah';
type Persist = { lang: Lang; themeId: string; arabicSize: number; showMeaning: boolean; showTranslit: boolean; showLatin: boolean; cityId: string; methodId: string; adjust: Record<string, number>; speed: number; repeat: Repeat; bookmarks: string[]; last: { s: number; a: number } };
const DEFAULTS: Persist = { lang: 'az', themeId: 'emerald', arabicSize: 34, showMeaning: true, showTranslit: true, showLatin: false, cityId: 'baku', methodId: 'qmi', adjust: {}, speed: 1, repeat: 'off', bookmarks: [], last: { s: 1, a: 1 } };
const KEY = 'quran-mobile-v1';

type Ctx = Persist & { ready: boolean; theme: Theme; t: Strings; rtl: boolean; set: (p: Partial<Persist>) => void; toggleBookmark: (s: number, a: number) => void; isBookmarked: (s: number, a: number) => boolean };
const C = createContext<Ctx>(null as unknown as Ctx);
export const useApp = () => useContext(C);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<Persist>(DEFAULTS);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    AsyncStorage.getItem(KEY).then(v => { if (v) setState({ ...DEFAULTS, ...JSON.parse(v) }); }).catch(() => {}).finally(() => setReady(true));
  }, []);
  const set = useCallback((p: Partial<Persist>) => setState(prev => { const n = { ...prev, ...p }; AsyncStorage.setItem(KEY, JSON.stringify(n)).catch(() => {}); return n; }), []);
  const toggleBookmark = useCallback((s: number, a: number) => setState(prev => {
    const k = `${s}:${a}`; const has = prev.bookmarks.includes(k);
    const n = { ...prev, bookmarks: has ? prev.bookmarks.filter(x => x !== k) : [...prev.bookmarks, k] };
    AsyncStorage.setItem(KEY, JSON.stringify(n)).catch(() => {}); return n;
  }), []);
  const value = useMemo<Ctx>(() => ({
    ...state, ready, set, toggleBookmark,
    theme: THEMES.find(t => t.id === state.themeId) ?? THEMES[0],
    t: strings(state.lang), rtl: state.lang === 'ar',
    isBookmarked: (s, a) => state.bookmarks.includes(`${s}:${a}`),
  }), [state, ready, set, toggleBookmark]);
  return <C.Provider value={value}>{children}</C.Provider>;
}
