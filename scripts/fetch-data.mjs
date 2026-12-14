// Downloads Quran source data for the offline app. Run on your own computer:
//   node scripts/fetch-data.mjs            (Node 18+)
// Output: data/raw/*.txt and audio/husary/NNNSSS.mp3 (resumable: re-run to continue)
import fs from 'node:fs/promises';
import path from 'node:path';

const OUT = path.resolve(process.argv[2] || '.');
const RAW = path.join(OUT, 'data', 'raw');
const AUDIO = path.join(OUT, 'audio', 'husary');
const SOURCES = {
  'quran-uthmani.txt': 'https://tanzil.net/pub/download/index.php?quranType=uthmani&outType=txt-2&agree=true',
  'az.musayev.txt': 'https://tanzil.net/trans/?transID=az.musayev&type=txt-2',
};
const AUDIO_BASE = 'https://everyayah.com/data/Husary_128kbps/';

async function get(url, tries = 5) {
  for (let i = 1; i <= tries; i++) {
    try {
      const r = await fetch(url);
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return Buffer.from(await r.arrayBuffer());
    } catch (e) {
      if (i === tries) throw new Error(`${url}: ${e.message}`);
      await new Promise(r => setTimeout(r, 1000 * i));
    }
  }
}
const exists = p => fs.access(p).then(() => true, () => false);
const parse = txt => txt.split(/\r?\n/).filter(l => /^\d+\|\d+\|/.test(l)).map(l => {
  const [s, a, ...t] = l.split('|'); return { s: +s, a: +a, t: t.join('|') };
});

await fs.mkdir(RAW, { recursive: true });
await fs.mkdir(AUDIO, { recursive: true });

for (const [name, url] of Object.entries(SOURCES)) {
  const f = path.join(RAW, name);
  if (!(await exists(f))) { await fs.writeFile(f, await get(url)); console.log('saved', name); }
}

const ar = parse(await fs.readFile(path.join(RAW, 'quran-uthmani.txt'), 'utf8'));
const az = parse(await fs.readFile(path.join(RAW, 'az.musayev.txt'), 'utf8'));
if (ar.length !== 6236) throw new Error(`Arabic: expected 6236 ayahs, got ${ar.length}`);
if (az.length !== 6236) throw new Error(`Azerbaijani: expected 6236 ayahs, got ${az.length}`);
ar.forEach((x, i) => { if (x.s !== az[i].s || x.a !== az[i].a) throw new Error('Arabic/Azerbaijani mismatch at ' + i); });
console.log('Text OK: 6236 ayahs, Arabic and Azerbaijani aligned.');

const queue = ar.map(x => String(x.s).padStart(3, '0') + String(x.a).padStart(3, '0'));
let done = 0, failed = [];
async function worker() {
  while (queue.length) {
    const id = queue.shift();
    const f = path.join(AUDIO, id + '.mp3');
    try {
      if (!(await exists(f))) await fs.writeFile(f, await get(AUDIO_BASE + id + '.mp3'));
    } catch (e) { failed.push(id); }
    if (++done % 200 === 0) console.log(`audio ${done}/6236`);
  }
}
await Promise.all(Array.from({ length: 6 }, worker));
console.log(failed.length ? 'FAILED: ' + failed.join(' ') + ' (re-run to retry)' : 'Audio OK: 6236 files.');
