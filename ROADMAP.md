# Ticketly — Roadmap

This document tracks planned features, improvements, and known gaps beyond the 7-phase syllabus implementation.

---

## Done (as of Phase 7)

- Full navigation stack (Stack + BottomTabs + Drawer)
- Redux auth / events / tickets + CartContext seat selection
- SVG interactive venue map with tier-based seat colouring
- QR ticket generation (offline-first, AsyncStorage)
- Admin QR scanner via `expo-camera` CameraView
- Mock backend (`json-server`) with 5 events, 3 venues, 2 users
- 17 passing unit tests (utils + CartContext reducer)
- EAS build config (development / preview / production)

---

## Short-term (next sprint)

### Events Near You ✅ (implemented)

- `expo-location` foreground permission
- Haversine distance calculation in `useNearbyEvents` hook (50 km radius)
- Horizontal "Near You" card strip in `EventListScreen`
- Venue coordinates added to `mock-api/db.json`
- `eventsService` uses `_expand=venue` so events carry full venue object

### Profile Photo Upload ✅ (implemented)

- `expo-image-picker` — library picker + camera capture
- Square crop, 0.7 quality
- Photo stored in local component state (not persisted across sessions yet)

---

## Medium-term

### Persist Profile Photo ✅ (implemented)

- `photoUri` saved to `AsyncStorage` under `profile_photo_<userId>`
- Restored on mount via `useEffect`; cleared on logout via `logoutAndClear` thunk

### SQLite Event Cache ✅ (implemented)

- `src/services/eventsCacheService.js` — `getCachedEvents` / `setCachedEvents` / `clearEventsCache` using `expo-sqlite` async API
- `eventsSlice.fetchEvents` thunk: reads cache → dispatches `hydrateFromCache` → fetches network → writes cache back
- `EventListScreen` renders cached events instantly; list updates silently when fresh data arrives
- Cache cleared on logout

### Real-time Seat Availability ✅ (implemented)

- `useVenue` hook now accepts `pollIntervalMs` (default 0 = disabled)
- `SeatMapScreen` passes `POLL_INTERVAL_MS = 30_000`
- Newly-unavailable seats (available on first load, booked on subsequent poll) tracked in `newlyUnavailable[]`
- `SVGVenueMap` renders newly-unavailable seats in orange (`#F97316`) and blocks tap
- Warning banner shown at top of map; green dot blinks on each refresh
- Legend updated with "Just taken" entry

### Push Notifications (Expo Notifications) ✅ (implemented)

- `src/services/notificationsService.js` — `scheduleEventReminders` / `cancelEventReminders` / `cancelAllReminders`
- Two local reminders per booking: 24 h before and 1 h before event start
- Notification IDs persisted in `AsyncStorage` under `notif_ids_<bookingId>` for cancellation
- `CheckoutScreen` calls `scheduleEventReminders(booking)` after successful booking (fire-and-forget)
- `logoutAndClear` thunk calls `cancelAllReminders()` on sign-out
- `expo-notifications` plugin added to `app.json`

---

## Long-term

### Component Tests (RNTL)

- Currently blocked: jest 30 + jest-expo 55 incompatibility with reanimated v4 worklets plugin
- Fix path: downgrade to jest 29 matching jest-expo 55's peer dep, or wait for jest-expo v56
- Target components: `EventCard`, `SeatBadge`, `BookingCounter`, `QRTicket`

### Detox E2E Tests

- Happy-path booking flow: login → search → select seats → checkout → view QR ticket
- Admin scan flow: scan a generated QR codenpm

### Real Backend Migration

- Replace `json-server` with an Express/NestJS API
- Add JWT auth (replace mock email/password match)
- Store bookings in PostgreSQL or Firebase Firestore
- Update `src/services/api.js` base URL via `expo-constants` / environment config

### Play Store / App Store Submission

- Provide real `icon.png` (1024×1024) and `splash-icon.png`
- Fill `app.json` `ios.infoPlist` strings (camera, location usage descriptions)
- Run `eas build --platform android --profile production`
- Complete Google Play Console listing (description, screenshots, privacy policy)

---

## Known tech debt

| Issue                                                       | File                  | Notes                                                          |
| ----------------------------------------------------------- | --------------------- | -------------------------------------------------------------- |
| `expo-barcode-scanner` listed in plugins but unused in code | `app.json`            | Safe to remove after verifying no native module linkage needed |
| `newArchEnabled: false`                                     | `app.json`            | Re-enable once reanimated v4 + Expo SDK 54 new arch stabilises |
| Android emulator API URL hardcoded to `localhost`           | `src/services/api.js` | Change to `10.0.2.2:3001` for Android emulator                 |
