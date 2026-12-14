# Quran Mobile
Private, offline Android app (Arabic text + Husary recitation, Azerbaijani meaning). Not a commercial product.

## Data
- `node scripts/fetch-data.mjs` downloads Tanzil text/translation and everyayah audio (run on a normal internet connection).
- `python3 scripts/build-data.py data/raw data/quran.json` builds the JSON (copy to `src/data/quran.json`).
- Audio goes to the phone at `<app documents>/audio/SSSAAA.mp3`.

## Build the APK
```
npm install
npx eas-cli@latest login
npx eas-cli@latest build -p android --profile preview
```

## Credits
Arabic text: Tanzil Project (tanzil.net). Azerbaijani meaning: Alikhan Musayev (via Tanzil). Recitation: Mahmoud Khalil Al-Husary (everyayah.com).
