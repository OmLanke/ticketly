# AGENTS.md

## Status

**Implemented.** All 7 phases are scaffolded and functional. Run the mock API before starting Expo.

## Stack

- React Native via **Expo SDK 54**, plain **JavaScript/JSX** (no TypeScript)
- Navigation: React Navigation v6 — Stack + BottomTabs + Drawer
- State: Redux Toolkit (`authSlice`, `eventsSlice`, `ticketsSlice`) + `CartContext` (useReducer for seat selection)
- Mock backend: `json-server` on port 3001 (`mock-api/db.json`)
- Testing: Jest 30 + plain `babel-jest` (no jest-expo preset — see below)
- Build: Expo EAS (`eas.json` configured)

## Key commands

```bash
# Start mock API (required before running app)
npm run mock-api
# or: cd mock-api && npx json-server --watch db.json --port 3001

# Dev server
npx expo start

# Tests (pure JS utils + CartContext reducer)
npm test

# Android / iOS
npx expo start --android
npx expo start --ios

# Production builds
eas build --platform android --profile production
eas build --platform ios --profile production
```

## Architecture notes

- **Entry point**: `App.js` wraps everything in `GestureHandlerRootView → Provider (Redux) → CartProvider → AppNavigator`.
- **Two-layer state is intentional**: `CartContext` (ephemeral seat selection, cleared after checkout) + Redux (global auth, events, tickets).
- **Session persistence**: login writes to `AsyncStorage` under key `user_session`; `AppNavigator` restores it on mount.
- **QR tickets are offline-first**: generated at checkout via `buildQRPayload()`, stored in `AsyncStorage` as `ticket_<id>`, rendered with `react-native-qrcode-svg`. No network needed to display.
- **Admin QR scanner** is `QRScannerScreen` inside the Profile tab stack — uses `expo-camera`'s `CameraView` (not `expo-barcode-scanner`'s old API).
- **Mock auth**: login matches email + password against `/users` in json-server. No JWT verification.
- **Physical device API URL**: `src/services/api.js` defaults to `localhost:3001`. Change to LAN IP for physical device testing; Android emulator uses `10.0.2.2:3001`.

## Testing quirks

- `jest-expo` preset is **not used** — it's incompatible with jest 30 + Expo SDK 54 (reanimated v4 worklets plugin issue). Tests use plain `jest` with `babel-jest` and `testEnvironment: node`.
- Only pure-JS utilities and the CartContext reducer are tested (`__tests__/`). Component tests would need a separate RN testing setup.
- `babel.config.js` excludes `react-native-reanimated/plugin` when `NODE_ENV=test` to avoid the worklets error.
- Watchman warning at test time is harmless (no `.watchmanconfig` in repo root).

## Folder structure

```
src/
├── navigation/       AppNavigator, MainTabNavigator, ExploreStackNavigator, ProfileDrawerNavigator
├── screens/
│   ├── auth/         WelcomeScreen, LoginScreen, RegisterScreen
│   ├── explore/      EventListScreen, EventDetailScreen, SeatMapScreen, CheckoutScreen
│   ├── tickets/      MyTicketsScreen, TicketDetailScreen
│   └── profile/      ProfileScreen, QRScannerScreen
├── components/       EventCard, SeatBadge, SVGVenueMap, SelectionSummary, QRTicket, BookingCounter, CategoryFilter
├── context/          CartContext.jsx (useReducer)
├── store/            index.js, authSlice.js, eventsSlice.js, ticketsSlice.js
├── services/         api.js (Axios), eventsService.js, venuesService.js, bookingsService.js
├── hooks/            useEvents.js, useVenue.js, useTickets.js
└── utils/            qrHelper.js, priceCalculator.js, dateFormatter.js
mock-api/             db.json (events, venues, bookings, users), routes.json
__tests__/            priceCalculator, qrHelper, dateFormatter, cartReducer tests
```

## Known gotchas

- `newArchEnabled` is set to `false` in `app.json` — reanimated v4 has issues with new arch + Expo SDK 54.
- `react-native-worklets` and `react-native-worklets-core` are in devDependencies only (needed so the reanimated babel plugin can resolve in non-test builds; not needed at runtime for test runs).
- `expo-barcode-scanner` is installed but the actual scanner uses `expo-camera`'s `CameraView` + `onBarcodeScanned` — the deprecated `expo-barcode-scanner` API is not used in source code.
- CheckoutScreen navigates with `navigation.reset()` to clear the stack back to MainTabs after booking.
