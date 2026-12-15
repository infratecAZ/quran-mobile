import { Coordinates, CalculationMethod, CalculationParameters, PrayerTimes } from 'adhan';

export type PrayerKey = 'fajr' | 'sunrise' | 'dhuhr' | 'asr' | 'maghrib' | 'isha';
export const PRAYER_KEYS: PrayerKey[] = ['fajr', 'sunrise', 'dhuhr', 'asr', 'maghrib', 'isha'];
export const PRAYER_NAMES: Record<PrayerKey, { az: string; ar: string }> = {
  fajr: { az: 'Sübh', ar: 'الفجر' }, sunrise: { az: 'Gün çıxır', ar: 'الشروق' }, dhuhr: { az: 'Zöhr', ar: 'الظهر' },
  asr: { az: 'Əsr', ar: 'العصر' }, maghrib: { az: 'Axşam', ar: 'المغرب' }, isha: { az: 'İşa', ar: 'العشاء' },
};

export type MethodId = 'qmi' | 'mwl' | 'turkey' | 'tehran';
export const METHODS: { id: MethodId; az: string; ar: string; note: string }[] = [
  { id: 'qmi', az: 'Qafqaz Müsəlmanları İdarəsinə yaxın', ar: 'قريب من إدارة مسلمي القوقاز', note: 'Sübh 14°, İşa 18°, Əsr 1.5, Zöhr +3 dəq, Axşam +16 dəq' },
  { id: 'mwl', az: 'Müsəlman Dünya Liqası', ar: 'رابطة العالم الإسلامي', note: 'Sübh 18°, İşa 17°' },
  { id: 'turkey', az: 'Türkiyə (Diyanet)', ar: 'تركيا (ديانت)', note: 'Sübh 18°, İşa 17°, Axşam +7 dəq' },
  { id: 'tehran', az: 'Şiə (Tehran)', ar: 'الشيعة (طهران)', note: 'Sübh 17.7°, Axşam 4.5°, İşa 14°' },
];

export type City = { id: string; az: string; ar: string; lat: number; lon: number };
export const CITIES: City[] = [
  { id: 'baku', az: 'Bakı', ar: 'باكو', lat: 40.4093, lon: 49.8671 },
  { id: 'sumqayit', az: 'Sumqayıt', ar: 'سومقايت', lat: 40.5855, lon: 49.6317 },
  { id: 'ganja', az: 'Gəncə', ar: 'غنجة', lat: 40.6828, lon: 46.3606 },
  { id: 'lankaran', az: 'Lənkəran', ar: 'لنكران', lat: 38.7536, lon: 48.8511 },
  { id: 'shaki', az: 'Şəki', ar: 'شكي', lat: 41.1975, lon: 47.1571 },
  { id: 'mingachevir', az: 'Mingəçevir', ar: 'مينغاتشيفير', lat: 40.7703, lon: 47.0496 },
  { id: 'nakhchivan', az: 'Naxçıvan', ar: 'نخجوان', lat: 39.2089, lon: 45.4122 },
  { id: 'shirvan', az: 'Şirvan', ar: 'شيروان', lat: 39.93, lon: 48.92 },
  { id: 'gabala', az: 'Qəbələ', ar: 'قبلة', lat: 40.9814, lon: 47.8458 },
  { id: 'quba', az: 'Quba', ar: 'قوبا', lat: 41.3611, lon: 48.5133 },
  { id: 'khachmaz', az: 'Xaçmaz', ar: 'خاتشماز', lat: 41.4591, lon: 48.8021 },
  { id: 'shamakhi', az: 'Şamaxı', ar: 'شماخي', lat: 40.6314, lon: 48.6414 },
  { id: 'yevlakh', az: 'Yevlax', ar: 'يفلاخ', lat: 40.6197, lon: 47.15 },
  { id: 'barda', az: 'Bərdə', ar: 'بردة', lat: 40.3744, lon: 47.1272 },
  { id: 'salyan', az: 'Salyan', ar: 'صاليان', lat: 39.5978, lon: 48.9842 },
  { id: 'astara', az: 'Astara', ar: 'أستارا', lat: 38.4561, lon: 48.8744 },
  { id: 'zagatala', az: 'Zaqatala', ar: 'زاقاتالا', lat: 41.6296, lon: 46.6431 },
  { id: 'gazakh', az: 'Qazax', ar: 'قازاخ', lat: 41.0969, lon: 45.3656 },
];

const RAD = Math.PI / 180;
/** Sun declination (radians) for a date, Spencer's series (accurate to ~0.05°). */
function declination(d: Date) {
  const start = Date.UTC(d.getUTCFullYear(), 0, 0);
  const N = Math.floor((d.getTime() - start) / 864e5);
  const g = (2 * Math.PI / 365) * (N - 1 + (d.getUTCHours() - 12) / 24);
  return 0.006918 - 0.399912 * Math.cos(g) + 0.070257 * Math.sin(g) - 0.006758 * Math.cos(2 * g) + 0.000907 * Math.sin(2 * g) - 0.002697 * Math.cos(3 * g) + 0.00148 * Math.sin(3 * g);
}
/** Asr with an arbitrary shadow ratio (1 = Shafi, 2 = Hanafi, 1.5 = used by the QMİ-like profile). */
function asrAt(transit: Date, lat: number, ratio: number): Date {
  const dec = declination(transit); const phi = lat * RAD;
  const alt = Math.atan(1 / (ratio + Math.tan(Math.abs(phi - dec))));
  const cosH = (Math.sin(alt) - Math.sin(phi) * Math.sin(dec)) / (Math.cos(phi) * Math.cos(dec));
  const H = Math.acos(Math.min(1, Math.max(-1, cosH))) / RAD; // degrees, 15° = 1 hour
  return new Date(transit.getTime() + (H / 15) * 3600e3);
}

function params(method: MethodId): { p: CalculationParameters; asrRatio?: number } {
  switch (method) {
    case 'mwl': return { p: CalculationMethod.MuslimWorldLeague() };
    case 'turkey': return { p: CalculationMethod.Turkey() };
    case 'tehran': return { p: CalculationMethod.Tehran() };
    default: {
      const p = CalculationMethod.Other(); p.fajrAngle = 14; p.ishaAngle = 18;
      p.adjustments.dhuhr = 3; p.adjustments.maghrib = 16;
      return { p, asrRatio: 1.5 };
    }
  }
}

export type Adjust = Partial<Record<PrayerKey, number>>;
export function computeDay(date: Date, city: City, method: MethodId, adjust: Adjust = {}): Record<PrayerKey, Date> {
  const { p, asrRatio } = params(method);
  const pt = new PrayerTimes(new Coordinates(city.lat, city.lon), date, p);
  const base: Record<PrayerKey, Date> = { fajr: pt.fajr, sunrise: pt.sunrise, dhuhr: pt.dhuhr, asr: pt.asr, maghrib: pt.maghrib, isha: pt.isha };
  if (asrRatio) {
    const transit = new Date(pt.dhuhr.getTime() - (p.adjustments.dhuhr ?? 0) * 60e3);
    base.asr = new Date(asrAt(transit, city.lat, asrRatio).getTime());
  }
  const out = {} as Record<PrayerKey, Date>;
  for (const k of PRAYER_KEYS) out[k] = new Date(Math.round(base[k].getTime() / 60e3) * 60e3 + (adjust[k] ?? 0) * 60e3);
  return out;
}

export function nextPrayer(now: Date, city: City, method: MethodId, adjust: Adjust): { key: PrayerKey; at: Date } {
  const today = computeDay(now, city, method, adjust);
  for (const k of PRAYER_KEYS) if (k !== 'sunrise' && today[k].getTime() > now.getTime()) return { key: k, at: today[k] };
  const tomorrow = computeDay(new Date(now.getTime() + 864e5), city, method, adjust);
  return { key: 'fajr', at: tomorrow.fajr };
}
export const hhmm = (d: Date) => `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
