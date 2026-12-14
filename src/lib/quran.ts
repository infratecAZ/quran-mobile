import raw from '../data/quran.json';
import { AR_NAMES, AZ_NAMES } from '../data/surahs';
export type Ayah = { a: number; ar: string; az: string; tr?: string; lt?: string };
export type Surah = { n: number; bismillah: boolean; ayahs: Ayah[] };
export const QURAN = raw as Surah[];
export const surahName = (n: number, lang: 'az' | 'ar') => (lang === 'ar' ? AR_NAMES[n - 1] : AZ_NAMES[n - 1]);
