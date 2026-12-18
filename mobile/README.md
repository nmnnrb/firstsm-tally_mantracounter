# Japa Daily

Japa Daily is an Expo app for daily mantra practice and general tally counting. It includes four configurable counters, focus mode, an optional practice timer, saved session history, and a devotional library. The library contains traditional aarti, bhajans, shlokas, and mantras with Devanagari text, transliteration, and English meanings. Entries marked as opening verses or refrains are excerpts.

## Development

Use Node.js 22 LTS or later. From this directory:

```sh
npm ci
npm test
npm run web
```

Run `npm run build:web` to build the installable web app into `dist/`. Serve that directory over HTTPS, or use `python3 -m http.server 3000 --directory dist` for a local test. The web app caches its own files for offline launch after the first full online load. Data stays in the current browser profile and origin. The practice timer runs for the current app session.

## Android

With Android Studio, a compatible JDK, Android SDK 36, and a connected Android device or emulator:

```sh
npm run android
```

The command generates the Android project from the Expo configuration and builds the app, including the native volume-key module. Android stores app data in SQLite. Volume buttons and keeping the screen awake are optional settings. For tactile and accessibility checks, use a physical phone. The Android app uses the system share sheet for CSV export.

## Release

The app runs without accounts or ad SDKs. Play Store distribution requires the publisher’s signing configuration and physical-device release checks. The broader product and release plan is in [DEVELOPMENT_GUIDE.md](../DEVELOPMENT_GUIDE.md).
