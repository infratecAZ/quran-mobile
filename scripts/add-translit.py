import json, sys, re, pathlib
sys.path.insert(0, str(pathlib.Path(__file__).parent))
from translit import ayah_to_lat
src = pathlib.Path(sys.argv[1]); d = json.load(open(src, encoding='utf8'))
bad = 0
for s in d:
    for a in s['ayahs']:
        a['tr'] = ayah_to_lat(a['ar'])
        a['lt'] = ayah_to_lat(a['ar'], 'intl')
        if not a['tr'] or not a['lt'] or re.search(r'[؀-ۿ]', a['tr']): bad += 1; print('BAD', s['n'], a['a'], a['tr'])
json.dump(d, open(src, 'w', encoding='utf8'), ensure_ascii=False, separators=(',', ':'))
print('done, bad =', bad)
