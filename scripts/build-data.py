"""Builds data/quran.json from Tanzil raw files.
Tanzil attaches the Bismillah to ayah 1 of every surah except 1 and 9; we split it off
(first 4 words) and keep it as a per-surah 'bismillah' flag. Arabic text is otherwise untouched."""
import json, re, sys, pathlib
raw = pathlib.Path(sys.argv[1]); out = pathlib.Path(sys.argv[2])
def parse(p):
    return [(int(m[1]), int(m[2]), m[3]) for l in open(p, encoding='utf8')
            if (m := re.match(r'(\d+)\|(\d+)\|(.*?)\s*$', l))]
ar = parse(raw/'quran-uthmani.txt'); az = parse(raw/'az.musayev.txt')
assert len(ar) == len(az) == 6236
surahs = {}
for (s, a, t), (s2, a2, m) in zip(ar, az):
    assert (s, a) == (s2, a2)
    d = surahs.setdefault(s, {'n': s, 'bismillah': s not in (1, 9), 'ayahs': []})
    if a == 1 and s not in (1, 9):
        w = t.split(' ')
        assert len(w) >= 5, (s, t)
        t = ' '.join(w[4:])
    d['ayahs'].append({'a': a, 'ar': t, 'az': m})
data = [surahs[i] for i in sorted(surahs)]
assert len(data) == 114 and sum(len(x['ayahs']) for x in data) == 6236
out.parent.mkdir(parents=True, exist_ok=True)
json.dump(data, open(out, 'w', encoding='utf8'), ensure_ascii=False, separators=(',', ':'))
print('ok', len(data), 'surahs')
