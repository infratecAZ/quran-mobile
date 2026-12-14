# Quran Mobile
Private, offline Android app (Arabic text + Husary recitation, Azerbaijani meaning). Not a commercial product.

## Data
- `node scripts/fetch-data.mjs` downloads Tanzil text/translation and everyayah audio (run on a normal internet connection).
- `python3 scripts/build-data.py data/raw data/quran.json` builds the JSON (copy to `src/data/quran.json`).
- Audio: GitHub Actions workflow "Pack audio" builds one mp3 per surah + `timings.json` (artifact `quran-audio-husary`). On the phone: Settings → add audio files, select all the files (`001.mp3`…`114.mp3` and `timings.json`).

## Build the APK
```
npm install
npx eas-cli@latest login
npx eas-cli@latest build -p android --profile preview
```

## Credits
Arabic text: Tanzil Project (tanzil.net). Azerbaijani meaning: Alikhan Musayev (via Tanzil). Recitation: Mahmoud Khalil Al-Husary (everyayah.com).
