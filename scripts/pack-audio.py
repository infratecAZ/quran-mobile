"""Packs per-ayah recitation mp3 files into ONE mp3 per surah plus timings.json.
Segment list per surah: [bismillah (if surah not 1/9)] + ayahs. timings.json = {"<surah>": [start seconds...], "<surah>_end": total}
Usage: python3 scripts/pack-audio.py OUT_DIR [--src DIR_WITH_SSSAAA_mp3] [--surahs 1,112]
Without --src, downloads from everyayah.com (Husary_128kbps). Needs ffmpeg."""
import argparse, json, os, subprocess, sys, tempfile, time, urllib.request
from concurrent.futures import ThreadPoolExecutor
ap = argparse.ArgumentParser(); ap.add_argument('out'); ap.add_argument('--src'); ap.add_argument('--surahs')
ap.add_argument('--data', default=os.path.join(os.path.dirname(__file__), '..', 'data', 'quran.json'))
a = ap.parse_args()
RATE = 22050
BASE = 'https://everyayah.com/data/Husary_128kbps/'
quran = json.load(open(a.data, encoding='utf8'))
want = [int(x) for x in a.surahs.split(',')] if a.surahs else list(range(1, 115))
os.makedirs(a.out, exist_ok=True)
tmp = tempfile.mkdtemp()
fid = lambda s, ay: f'{s:03d}{ay:03d}'

def fetch(s, ay):
    dst = os.path.join(tmp, fid(s, ay) + '.mp3')
    if os.path.exists(dst): return dst
    if a.src:
        p = os.path.join(a.src, fid(s, ay) + '.mp3')
        if not os.path.exists(p): raise SystemExit('missing ' + p)
        return p
    for i in range(6):
        try:
            urllib.request.urlretrieve(BASE + fid(s, ay) + '.mp3', dst); return dst
        except Exception:
            time.sleep(1 + i * 2)
    raise SystemExit('download failed ' + fid(s, ay))

def to_pcm(mp3, raw):
    with open(raw, 'wb') as f:
        subprocess.run(['ffmpeg', '-v', 'error', '-i', mp3, '-f', 's16le', '-ac', '1', '-ar', str(RATE), '-'], stdout=f, check=True)
    return os.path.getsize(raw) / 2 / RATE

timings = json.load(open(os.path.join(a.out, 'timings.json'))) if os.path.exists(os.path.join(a.out, 'timings.json')) else {}
for sn in want:
    s = quran[sn - 1]; assert s['n'] == sn
    ids = ([(1, 1)] if s['bismillah'] else []) + [(sn, x['a']) for x in s['ayahs']]
    with ThreadPoolExecutor(6) as ex: files = list(ex.map(lambda t: fetch(*t), ids))
    starts, t0 = [], 0.0
    allraw = os.path.join(tmp, f'{sn:03d}.raw')
    with open(allraw, 'wb') as out:
        for i, mp3 in enumerate(files):
            r = os.path.join(tmp, 'seg.raw'); d = to_pcm(mp3, r)
            starts.append(round(t0, 3)); t0 += d
            out.write(open(r, 'rb').read())
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 's16le', '-ar', str(RATE), '-ac', '1', '-i', allraw, '-c:a', 'libmp3lame', '-b:a', '48k', os.path.join(a.out, f'{sn:03d}.mp3')], check=True)
    timings[str(sn)] = starts; timings[f'{sn}_end'] = round(t0, 3)
    os.remove(allraw)
    for f in files:
        if f.startswith(tmp): os.remove(f)
    print(f'surah {sn}: {len(ids)} segments, {t0:.1f}s', flush=True)
json.dump(timings, open(os.path.join(a.out, 'timings.json'), 'w'))
