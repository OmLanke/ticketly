# Setup Guide

## Prerequisites

| Tool | Version | Notes |
|------|---------|-------|
| Node.js | v18+ (v24 works) | |
| npm | v9+ | |
| Expo Go app | Latest | Install on your phone from App Store / Play Store |
| Android Studio | Latest | For Android emulator only |
| Xcode | 15+ | iOS simulator — macOS only |

Install global tools:

```bash
npm install -g eas-cli
```

> `expo-cli` is no longer needed for Expo SDK 54 — use `npx expo` directly.

---

## First-time setup

```bash
# Clone (or open existing directory)
cd ticketly

# Install all dependencies
npm install

# Verify everything is working
npm test
```

Expected test output: `17 passed, 17 total`.

---

## Running the app

### Step 1 — Start the mock API (required)

The app fetches events and venues from a local json-server instance. It **must** be running before you start Expo.

```bash
npm run mock-api
# Runs: cd mock-api && npx json-server --watch db.json --port 3001
```

Verify it works: open `http://localhost:3001/events` in a browser — you should see 5 events.

### Step 2 — Start the dev server

```bash
npx expo start
```

Then press:
- `i` — open iOS simulator
- `a` — open Android emulator
- Scan QR with Expo Go app — run on a physical device

---

## Physical device setup

The app talks to `localhost:3001` by default. This does not work on a physical device — you need your machine's LAN IP.

Edit `src/services/api.js`:

```js
// Replace:
const BASE_URL = 'http://localhost:3001';

// With your LAN IP (find it via: ifconfig | grep "inet " on macOS):
const BASE_URL = 'http://192.168.1.XX:3001';

// Android emulator uses:
const BASE_URL = 'http://10.0.2.2:3001';
```

---

## Demo credentials

The mock API has two pre-seeded users:

| Email | Password | Notes |
|-------|----------|-------|
| `om@example.com` | `password123` | Primary test account |
| `test@example.com` | `test1234` | Secondary test account |

You can also register a new account — it writes directly to `mock-api/db.json` via json-server.

---

## Key dependencies explained

| Package | Why it exists |
|---------|--------------|
| `react-native-gesture-handler` | Required by React Navigation — must be first import in `App.js` |
| `react-native-reanimated` | Required by React Navigation stack/drawer animations |
| `react-native-safe-area-context` | Required by React Navigation tab bar |
| `react-native-screens` | Native screen containers — required by React Navigation |
| `react-native-worklets` | Dev-only — required by `react-native-reanimated/plugin` at build time |
| `react-native-svg` | SVG seat map rendering |
| `react-native-qrcode-svg` | QR code generation (depends on `react-native-svg`) |

---

## Production build

Requires an [Expo EAS account](https://expo.dev). Log in first:

```bash
eas login
eas build:configure   # Only needed once
```

Then build:

```bash
# Android (APK for testing, AAB for Play Store)
eas build --platform android --profile preview      # APK
eas build --platform android --profile production   # AAB

# iOS (requires Apple Developer account)
eas build --platform ios --profile production
```

Build profiles are defined in `eas.json`.

---

## Troubleshooting

| Problem | Fix |
|---------|-----|
| `Network request failed` in app | Mock API not running — run `npm run mock-api` |
| `Network request failed` on physical device | Change `localhost` to LAN IP in `src/services/api.js` |
| Metro bundler cache issues | `npx expo start --clear` |
| `newArchEnabled` warning | Already disabled in `app.json` — reanimated v4 + Expo 54 new arch is broken |
| Watchman warning in `npm test` | Harmless — add `.watchmanconfig` to root to suppress |
| QR scanner shows black screen | Camera permission not granted — tap "Grant Permission" or reset in device settings |
