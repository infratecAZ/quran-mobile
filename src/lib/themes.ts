export type Theme = { id: string; az: string; ar: string; bg: string; card: string; text: string; sub: string; accent: string; border: string; onAccent: string; dark: boolean };
export const THEMES: Theme[] = [
  { id: 'emerald', az: 'Zümrüd yaşılı', ar: 'أخضر زمردي', bg: '#1f3a2e', card: '#2d4d3f', text: '#f2ecd0', sub: '#b9c8bd', accent: '#d4bb6e', border: '#3f6150', onAccent: '#1f3a2e', dark: true },
  { id: 'classic', az: 'Klassik açıq', ar: 'كلاسيكي فاتح', bg: '#f7f3e6', card: '#fffdf4', text: '#2b2418', sub: '#7a705c', accent: '#8a6d2f', border: '#e2d9bf', onAccent: '#fffdf4', dark: false },
  { id: 'night', az: 'Gecə qarası', ar: 'أسود ليلي', bg: '#0d0d0d', card: '#1a1a1a', text: '#eeeeee', sub: '#9a9a9a', accent: '#c8b06a', border: '#2a2a2a', onAccent: '#0d0d0d', dark: true },
  { id: 'ocean', az: 'Okean mavisi', ar: 'أزرق محيطي', bg: '#13233a', card: '#1d3454', text: '#e6f0fb', sub: '#9fb6d1', accent: '#8fc3ee', border: '#2b4a73', onAccent: '#13233a', dark: true },
  { id: 'sand', az: 'Səhra qumu', ar: 'رمل الصحراء', bg: '#ebdfc2', card: '#f6eed9', text: '#3a2f1c', sub: '#7d6d4c', accent: '#8a6a2c', border: '#d6c69c', onAccent: '#f6eed9', dark: false },
];
