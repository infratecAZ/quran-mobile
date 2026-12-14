import { Directory, File, Paths } from 'expo-file-system';
export const audioDir = new Directory(Paths.document, 'audio');
const pad = (n: number) => String(n).padStart(3, '0');
export const surahFile = (n: number) => new File(audioDir, pad(n) + '.mp3');
export const hasSurahAudio = (n: number) => { try { return surahFile(n).exists; } catch { return false; } };

export type Timings = Record<string, number | number[]>;
let cache: Timings | null = null;
export function loadTimings(force = false): Timings | null {
  if (cache && !force) return cache;
  try { const f = new File(audioDir, 'timings.json'); cache = f.exists ? JSON.parse(f.textSync()) : null; } catch { cache = null; }
  return cache;
}
export function installedSurahs(): number {
  try { return audioDir.exists ? audioDir.list().filter(x => /^\d{3}\.mp3$/.test(x.name)).length : 0; } catch { return 0; }
}
/** Copies picked files (NNN.mp3 / timings.json) into the app's audio folder. Returns how many were accepted. */
export function importPicked(files: { uri: string; name: string }[]): number {
  if (!audioDir.exists) audioDir.create({ intermediates: true });
  let ok = 0;
  for (const f of files) {
    if (!/^(\d{3}\.mp3|timings\.json)$/.test(f.name)) continue;
    const dst = new File(audioDir, f.name);
    if (dst.exists) dst.delete();
    new File(f.uri).copy(dst);
    ok++;
  }
  cache = null;
  return ok;
}
