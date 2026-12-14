import { Directory, File, Paths } from 'expo-file-system';
export const audioDir = new Directory(Paths.document, 'audio');
export const audioId = (s: number, a: number) => String(s).padStart(3, '0') + String(a).padStart(3, '0');
export const audioFile = (s: number, a: number) => new File(audioDir, audioId(s, a) + '.mp3');
export function hasAudio(s: number, a: number) { try { return audioFile(s, a).exists; } catch { return false; } }
export function installedCount() { try { return audioDir.exists ? audioDir.list().length : 0; } catch { return 0; } }
