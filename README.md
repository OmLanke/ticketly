# Ticketly 🎟️

> Discover events. Pick your seat. Walk in with your phone.

A React Native mobile application for seamless event discovery and ticket booking — featuring interactive venue maps, smart seat selection, frictionless checkout, and scannable QR-based digital tickets.

---

## Table of Contents

- [Overview](#overview)
- [Core Features](#core-features)
- [Tech Stack](#tech-stack)
- [Architecture](#architecture)
  - [High-Level System Diagram](#high-level-system-diagram)
  - [Frontend Architecture](#frontend-architecture)
  - [Backend Architecture](#backend-architecture)
  - [Data Flow](#data-flow)
- [Screen Map & Navigation](#screen-map--navigation)
- [Data Models](#data-models)
- [API Contract](#api-contract)
- [State Management Strategy](#state-management-strategy)
- [QR Ticket System](#qr-ticket-system)
- [Venue Map System](#venue-map-system)
- [Phase-wise Implementation Plan](#phase-wise-implementation-plan)
  - [Phase 1 — Foundation](#phase-1--foundation-experiments-1--2)
  - [Phase 2 — Navigation & Discovery](#phase-2--navigation--discovery-experiment-3)
  - [Phase 3 — State & Data](#phase-3--state--data-experiments-4--5)
  - [Phase 4 — Venue Maps & Seat Selection](#phase-4--venue-maps--seat-selection-experiment-6)
  - [Phase 5 — QR Tickets & Checkout](#phase-5--qr-tickets--checkout-experiment-6)
  - [Phase 6 — Testing](#phase-6--testing-experiment-7)
  - [Phase 7 — Build & Deploy](#phase-7--build--deploy-experiment-8)
- [Syllabus Coverage Map](#syllabus-coverage-map)
- [Folder Structure](#folder-structure)
- [Environment Setup](#environment-setup)
- [Running the App](#running-the-app)
- [References](#references)

---

## Overview

Ticketly is a mobile-first event ticketing platform built with React Native (Expo). Users can browse upcoming events, explore venue layouts to pick specific seats, complete checkout in under 60 seconds, and carry their tickets as QR codes on their phones.

The project is architected to serve as a complete demonstration of all 8 lab experiments in the *Application Development Using React Native* course (H-ADRN, 2025–26), with each phase directly mapping to a syllabus experiment.

**Target Users:** College students, event-goers, concert audiences, sports fans.

**Problem Solved:** Existing ticketing apps have confusing UIs, no seat previews, or require printing physical tickets. Ticketly makes the whole experience fast, visual, and mobile-native.

---

## Core Features

| Feature | Description |
|---|---|
| **Event Discovery** | Browse, search, and filter events by category, date, and location |
| **Event Detail** | Rich event pages with venue info, date, performer details, and pricing tiers |
| **Interactive Venue Map** | SVG-based seating chart with real-time seat availability and tap-to-select |
| **Seat Selection** | Multi-seat selection with price summary before checkout |
| **Quick Checkout** | Streamlined 2-step checkout: review → confirm |
| **Digital E-Ticket** | QR-code tickets stored locally, accessible offline |
| **My Tickets** | Wallet view of all booked tickets, past and upcoming |
| **QR Scanner (Admin)** | Venue staff can scan QR codes to validate entry |

---

## Tech Stack

### Frontend (Mobile App)
| Layer | Technology |
|---|---|
| Framework | React Native (Expo SDK) |
| Language | JavaScript (JSX) |
| Navigation | React Navigation v6 (Stack + Tab + Drawer) |
| State Management | Context API + useReducer (local), Redux Toolkit (global cart/auth) |
| Networking | Axios with async/await |
| Local Storage | AsyncStorage (tickets, user session) |
| QR Code Generation | `react-native-qrcode-svg` |
| QR Code Scanning | `expo-barcode-scanner` |
| Venue Maps | `react-native-svg` (custom SVG seat maps) |
| Animations | Animated API + `expo-linear-gradient` |
| Device Features | `expo-camera`, `expo-location` |
| Testing | Jest + React Native Testing Library |
| Build & Deploy | Expo EAS Build |

### Backend (Mock / BaaS)
| Layer | Technology |
|---|---|
| API | Mock REST API via `json-server` (local dev) |
| Auth | AsyncStorage-based session simulation |
| Data Format | JSON |

> **Note:** The backend is intentionally kept minimal (mock API) to keep the project focused on React Native concepts per the syllabus. A real backend (Node.js + Express + PostgreSQL) would be the natural next step post-course.

---

## Architecture

### High-Level System Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                        USER'S PHONE                          │
│                                                             │
│  ┌──────────────────────────────────────────────────────┐  │
│  │                  TICKETLY (Expo App)                  │  │
│  │                                                      │  │
│  │  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐  │  │
│  │  │   Screens   │  │  Components │  │   Contexts  │  │  │
│  │  │  (UI Pages) │  │ (Reusable)  │  │ (Auth/Cart) │  │  │
│  │  └──────┬──────┘  └──────┬──────┘  └──────┬──────┘  │  │
│  │         │                │                │          │  │
│  │  ┌──────▼────────────────▼────────────────▼──────┐  │  │
│  │  │              Redux Store (Global State)        │  │  │
│  │  │     auth | cart | tickets | events             │  │  │
│  │  └────────────────────────┬───────────────────────┘  │  │
│  │                           │                          │  │
│  │  ┌────────────────────────▼───────────────────────┐  │  │
│  │  │              Axios API Service Layer            │  │  │
│  │  └────────────────────────┬───────────────────────┘  │  │
│  │                           │                          │  │
│  │  ┌────────────────────────▼───────────────────────┐  │  │
│  │  │          AsyncStorage (Offline Layer)           │  │  │
│  │  │     tickets | session | cached events           │  │  │
│  │  └────────────────────────────────────────────────┘  │  │
│  └──────────────────────────────────────────────────────┘  │
│                              │                              │
└──────────────────────────────┼──────────────────────────────┘
                               │ HTTP
                    ┌──────────▼──────────┐
                    │   Mock REST API      │
                    │   (json-server)      │
                    │                     │
                    │  /events            │
                    │  /venues            │
                    │  /bookings          │
                    │  /users             │
                    └─────────────────────┘
```

### Frontend Architecture

```
src/
├── navigation/          ← React Navigation setup
│   ├── AppNavigator     ← Root: Auth check → Main or Auth stack
│   ├── MainTabNavigator ← Bottom tabs: Explore | My Tickets | Profile
│   └── ExploreStack     ← Stack: EventList → EventDetail → SeatMap → Checkout
│
├── screens/             ← Full page components
├── components/          ← Reusable UI atoms and molecules
├── context/             ← Context API providers
├── store/               ← Redux Toolkit slices
├── services/            ← Axios API calls
├── hooks/               ← Custom hooks
├── utils/               ← Helpers (QR generation, price calc, date fmt)
└── assets/              ← Images, fonts, venue SVGs
```

### Backend Architecture

```
mock-api/
├── db.json              ← All mock data (events, venues, bookings)
└── routes.json          ← Custom route mappings

Data Endpoints:
GET    /events           → List all events (with filters)
GET    /events/:id       → Single event with venue ref
GET    /venues/:id       → Venue + seat layout data
POST   /bookings         → Create a booking
GET    /bookings?userId= → User's booking history
PATCH  /bookings/:id     → Update booking status
```

### Data Flow

#### Booking Flow (Happy Path)

```
User taps event
      │
      ▼
EventListScreen ──fetch──► GET /events ──► Redux: setEvents
      │
      ▼
EventDetailScreen (reads from Redux)
      │
      ▼
SeatMapScreen ──fetch──► GET /venues/:id ──► render SVG seats
      │  user taps seat
      ▼
Cart Context: addSeat(seatId, price)
      │
      ▼
CheckoutScreen: review seats + total price
      │  user confirms
      ▼
POST /bookings ──► server creates booking ──► returns bookingId
      │
      ▼
QR generation: qrValue = JSON.stringify({ bookingId, userId, seats })
      │
      ▼
AsyncStorage.setItem(`ticket_${bookingId}`, ticketData)
      │
      ▼
TicketScreen: render QRCode component ✅
```

---

## Screen Map & Navigation

```
AppNavigator
├── AuthStack (if not logged in)
│   ├── WelcomeScreen
│   ├── LoginScreen
│   └── RegisterScreen
│
└── MainTabNavigator (if logged in)
    ├── [Tab] ExploreStack
    │   ├── EventListScreen       ← Browse/search events
    │   ├── EventDetailScreen     ← Event info + "Choose Seats" CTA
    │   ├── SeatMapScreen         ← Interactive venue map
    │   └── CheckoutScreen        ← Review + Confirm
    │
    ├── [Tab] MyTicketsScreen     ← Wallet: all booked tickets
    │   └── TicketDetailScreen    ← Single ticket + QR code
    │
    └── [Tab] ProfileScreen       ← User info + settings
        └── DrawerNavigator       ← Help, Past Events, Logout
```

---

## Data Models

### Event
```json
{
  "id": "evt_001",
  "title": "Coldplay: Music of the Spheres",
  "category": "concert",
  "date": "2025-11-15T19:00:00Z",
  "venue_id": "venue_001",
  "banner_url": "https://...",
  "description": "...",
  "price_tiers": [
    { "tier": "Gold", "price": 4500, "color": "#FFD700" },
    { "tier": "Silver", "price": 2500, "color": "#C0C0C0" },
    { "tier": "General", "price": 999, "color": "#4A90D9" }
  ],
  "total_seats": 500,
  "available_seats": 312
}
```

### Venue
```json
{
  "id": "venue_001",
  "name": "MMRDA Grounds, BKC",
  "city": "Mumbai",
  "capacity": 500,
  "layout": {
    "sections": [
      {
        "id": "sec_gold",
        "label": "Gold",
        "tier": "Gold",
        "rows": [
          {
            "row": "A",
            "seats": [
              { "id": "A1", "status": "available" },
              { "id": "A2", "status": "booked" }
            ]
          }
        ]
      }
    ]
  }
}
```

### Booking
```json
{
  "id": "bkg_abc123",
  "user_id": "usr_001",
  "event_id": "evt_001",
  "seats": ["A1", "A2"],
  "total_amount": 9000,
  "status": "confirmed",
  "created_at": "2025-10-01T12:00:00Z",
  "qr_payload": "{\"bookingId\":\"bkg_abc123\",\"userId\":\"usr_001\",\"seats\":[\"A1\",\"A2\"]}"
}
```

### User (AsyncStorage session)
```json
{
  "id": "usr_001",
  "name": "Om Lanke",
  "email": "om@example.com",
  "token": "mock_jwt_token"
}
```

---

## API Contract

| Method | Endpoint | Description | Body |
|---|---|---|---|
| GET | `/events` | List events. Supports `?category=&date=` | — |
| GET | `/events/:id` | Event detail | — |
| GET | `/venues/:id` | Venue + seat layout | — |
| POST | `/bookings` | Create booking | `{ userId, eventId, seats, totalAmount }` |
| GET | `/bookings?userId=` | User's tickets | — |
| PATCH | `/bookings/:id` | Update status | `{ status }` |

---

## State Management Strategy

Two-layer approach to match syllabus coverage:

### Context API (Experiment 4 — local/feature state)
Used for the **cart/seat selection flow** — scoped, short-lived state that doesn't need to persist across the whole app.

```
CartContext
├── selectedSeats: []
├── addSeat(seat)
├── removeSeat(seatId)
├── clearCart()
└── totalPrice: computed
```

### Redux Toolkit (Experiment 4 — global app state)
Used for **auth** and **fetched data** that multiple screens consume.

```
store/
├── authSlice     → { user, isLoggedIn, token }
├── eventsSlice   → { list, selectedEvent, loading, error }
└── ticketsSlice  → { myTickets }   ← synced from AsyncStorage
```

---

## QR Ticket System

Each confirmed booking generates a QR code at checkout time, stored locally via AsyncStorage. The QR value encodes a signed JSON payload:

```js
const qrPayload = JSON.stringify({
  bookingId: booking.id,
  userId: user.id,
  eventId: booking.event_id,
  seats: booking.seats,
  issuedAt: Date.now()
});

// Stored offline:
await AsyncStorage.setItem(`ticket_${booking.id}`, JSON.stringify({
  ...booking,
  qrPayload
}));
```

**Rendering:** `react-native-qrcode-svg` renders the QR inside `TicketDetailScreen`.

**Scanning (Admin flow):** `expo-barcode-scanner` reads the QR → decodes payload → validates `bookingId` against mock API.

**Offline support:** QR codes are rendered entirely from AsyncStorage — no network needed at entry gates.

---

## Venue Map System

The seat map is rendered using `react-native-svg`. Venue layout data (from `/venues/:id`) describes rows and seats. The `SeatMapScreen` component:

1. Fetches venue layout JSON
2. Renders each seat as an SVG `<Rect>` with color coded by status:
   - `available` → tier color (Gold/Silver/General)
   - `booked` → `#555` (greyed out, non-tappable)
   - `selected` → `#00E676` (user's current selection)
3. `onPress` on a seat triggers `CartContext.addSeat()`
4. A sticky bottom sheet shows selected seats + total price

```
SeatMapScreen
├── SVGVenueMap (react-native-svg)
│   └── Section[] → Row[] → Seat (Rect, colored, tappable)
├── SeatLegend (color key)
└── SelectionSummary (sticky bottom)
    ├── Selected seats list
    ├── Total price
    └── "Proceed to Checkout" button
```

---

## Phase-wise Implementation Plan

### Phase 1 — Foundation (Experiments 1 & 2)

**Goal:** Project scaffolding + core UI components

- [ ] Init Expo project (`npx create-expo-app ticketly`)
- [ ] Configure folder structure (screens, components, assets)
- [ ] Build static `EventCard` component (View, Text, Image, StyleSheet)
- [ ] Build static `EventListScreen` using ScrollView + hardcoded data
- [ ] Build `SeatBadge` component demonstrating props
- [ ] Build `BookingCounter` demonstrating useState + event handling
- [ ] Implement `EventCard` as reusable component with props
- [ ] Apply Flexbox layouts throughout
- **Deliverable:** App renders a styled list of hardcoded events. Components are reusable.

---

### Phase 2 — Navigation & Discovery (Experiment 3)

**Goal:** Multi-screen navigation with all navigator types

- [ ] Install `@react-navigation/native` and dependencies
- [ ] Implement `ExploreStack` (Stack Navigator): List → Detail → SeatMap → Checkout
- [ ] Implement `MainTabNavigator` (Tab Navigator): Explore | My Tickets | Profile
- [ ] Implement `DrawerNavigator` inside Profile tab: Settings, Help, Logout
- [ ] Pass `eventId` as navigation parameter from List → Detail
- [ ] Add screen transitions
- **Deliverable:** Full navigation skeleton. All screens reachable. Data passed via params.

---

### Phase 3 — State & Data (Experiments 4 & 5)

**Goal:** Real data, global state, offline ticket storage

- [ ] Set up `json-server` mock API with `db.json`
- [ ] Implement Axios service layer (`services/api.js`)
- [ ] Fetch and display real events using Axios + async/await + FlatList
- [ ] Implement Redux Toolkit: `authSlice`, `eventsSlice`, `ticketsSlice`
- [ ] Implement `CartContext` with `useReducer` for seat selection
- [ ] Implement AsyncStorage for ticket persistence
- [ ] Save confirmed bookings to AsyncStorage; load on `MyTicketsScreen`
- [ ] Introduce SQLite as an optional local events cache
- **Deliverable:** App fully data-driven. Cart state managed. Tickets persist across app restarts.

---

### Phase 4 — Venue Maps & Seat Selection (Experiment 6)

**Goal:** Interactive SVG seat map + device feature access

- [ ] Install `react-native-svg`
- [ ] Build `SVGVenueMap` component from venue layout JSON
- [ ] Implement seat tap → CartContext update
- [ ] Color-code seats by status and tier
- [ ] Build `SelectionSummary` sticky bottom sheet
- [ ] Add `Animated` API: seat selection pulse animation, screen entrance fade
- [ ] Implement `expo-location` to show "Events near you" section on EventList
- [ ] Implement `expo-camera` / image picker for user profile photo
- **Deliverable:** Full seat selection flow. Animations polished. Location-aware event suggestions.

---

### Phase 5 — QR Tickets & Checkout (Experiment 6 continued)

**Goal:** End-to-end booking + digital ticket generation

- [ ] Build `CheckoutScreen`: seat summary + total + confirm button
- [ ] POST booking to mock API on confirm
- [ ] Generate QR payload and store in AsyncStorage
- [ ] Build `TicketDetailScreen` with `react-native-qrcode-svg` QR rendering
- [ ] Build `MyTicketsScreen` as ticket wallet (loads from AsyncStorage)
- [ ] Build `QRScannerScreen` using `expo-barcode-scanner` (admin/staff view)
- [ ] Add entrance animation to QR reveal (scale + fade)
- **Deliverable:** Complete booking flow. QR tickets work offline.

---

### Phase 6 — Testing (Experiment 7)

**Goal:** Unit, component, and integration tests

- [ ] Write Jest unit tests for utility functions (price calculation, QR payload builder, date formatting)
- [ ] Write component tests for `EventCard`, `SeatBadge`, `BookingCounter` using React Native Testing Library
- [ ] Write integration test for `CartContext` reducer
- [ ] Test navigation flows using React Navigation testing utilities
- [ ] Debug using Expo DevTools + React DevTools
- [ ] Test on Expo Go (physical device), Android emulator, and iOS simulator
- **Deliverable:** Test suite with >80% coverage on utils and components. Zero critical bugs.

---

### Phase 7 — Build & Deploy (Experiment 8)

**Goal:** Production build + store submission prep

- [ ] Configure `app.json`: app name, slug, icons, splash screen, bundle identifier
- [ ] Set up `eas.json` for build profiles (development, preview, production)
- [ ] Run `eas build --platform android` → generate APK/AAB
- [ ] Run `eas build --platform ios` → generate IPA (requires Apple Developer account)
- [ ] Manage environment variables for API URL
- [ ] Review Play Store listing guidelines
- [ ] Review App Store listing guidelines
- **Deliverable:** Signed Android APK/AAB ready for Play Store submission.

---

## Syllabus Coverage Map

| Experiment | Syllabus Module | Ticketly Phase |
|---|---|---|
| Exp 1: Environment Setup & Core Components | Module 1 (1.1, 1.2, 1.3) | Phase 1 |
| Exp 2: Components, Props, State & Events | Module 1 (1.1, 1.2) | Phase 1 |
| Exp 3: Navigation | Module 1 (1.4) | Phase 2 |
| Exp 4: State Management (Context API + Redux) | Module 2 (2.1, 2.2) | Phase 3 |
| Exp 5: Networking & Local Data Storage | Module 2 (2.3) | Phase 3 |
| Exp 6: Animations & Device Features | Module 3 (3.1, 3.2) | Phase 4 & 5 |
| Exp 7: Testing & Debugging | Module 4 (4.1, 4.2) | Phase 6 |
| Exp 8: Build & Deployment (Expo EAS) | Module 4 (4.3) | Phase 7 |

---

## Folder Structure

```
ticketly/
├── app.json                    ← Expo config
├── eas.json                    ← EAS build config
├── package.json
├── babel.config.js
│
├── mock-api/                   ← json-server mock backend
│   ├── db.json
│   └── routes.json
│
├── assets/
│   ├── fonts/
│   ├── images/
│   └── venues/                 ← SVG venue layout files
│
└── src/
    ├── navigation/
    │   ├── AppNavigator.jsx
    │   ├── MainTabNavigator.jsx
    │   ├── ExploreStackNavigator.jsx
    │   └── ProfileDrawerNavigator.jsx
    │
    ├── screens/
    │   ├── auth/
    │   │   ├── WelcomeScreen.jsx
    │   │   ├── LoginScreen.jsx
    │   │   └── RegisterScreen.jsx
    │   ├── explore/
    │   │   ├── EventListScreen.jsx
    │   │   ├── EventDetailScreen.jsx
    │   │   ├── SeatMapScreen.jsx
    │   │   └── CheckoutScreen.jsx
    │   ├── tickets/
    │   │   ├── MyTicketsScreen.jsx
    │   │   └── TicketDetailScreen.jsx
    │   └── profile/
    │       ├── ProfileScreen.jsx
    │       └── QRScannerScreen.jsx
    │
    ├── components/
    │   ├── EventCard.jsx
    │   ├── SeatBadge.jsx
    │   ├── SVGVenueMap.jsx
    │   ├── SelectionSummary.jsx
    │   ├── QRTicket.jsx
    │   ├── BookingCounter.jsx
    │   └── CategoryFilter.jsx
    │
    ├── context/
    │   └── CartContext.jsx      ← useReducer-based cart
    │
    ├── store/
    │   ├── index.js             ← Redux store
    │   ├── authSlice.js
    │   ├── eventsSlice.js
    │   └── ticketsSlice.js
    │
    ├── services/
    │   ├── api.js               ← Axios instance + base config
    │   ├── eventsService.js
    │   ├── venuesService.js
    │   └── bookingsService.js
    │
    ├── hooks/
    │   ├── useEvents.js
    │   ├── useVenue.js
    │   └── useTickets.js
    │
    └── utils/
        ├── qrHelper.js          ← QR payload builder
        ├── priceCalculator.js
        └── dateFormatter.js
```

---

## Environment Setup

```bash
# Prerequisites
node -v   # v18+
npm -v    # v9+

# Install Expo CLI
npm install -g expo-cli eas-cli

# Clone and install
git clone https://github.com/your-username/ticketly.git
cd ticketly
npm install

# Start mock API
cd mock-api
npx json-server --watch db.json --port 3001

# Start Expo dev server
cd ..
npx expo start
```

### Key Dependencies

```bash
npm install @react-navigation/native @react-navigation/stack @react-navigation/bottom-tabs @react-navigation/drawer
npm install react-native-screens react-native-safe-area-context react-native-gesture-handler react-native-reanimated
npm install @reduxjs/toolkit react-redux
npm install axios
npm install @react-native-async-storage/async-storage
npm install react-native-svg
npm install react-native-qrcode-svg
npm install expo-barcode-scanner expo-camera expo-location expo-linear-gradient
npm install --save-dev jest @testing-library/react-native
```

---

## Running the App

```bash
# Development (Expo Go)
npx expo start

# Android emulator
npx expo start --android

# iOS simulator (macOS only)
npx expo start --ios

# Production build (Android)
eas build --platform android --profile production

# Production build (iOS)
eas build --platform ios --profile production
```

---

## References

### Course Textbooks
- Banks, A. & Porcello, E. — *Learning React*, O'Reilly Media
- Dabit, N. — *React Native in Action*, Manning Publications
- Copes, F. — *The React Native Handbook*
- Boduch, A. — *React and React Native (3rd Ed.)*, Packt Publishing

### Official Documentation
- [React Native](https://reactnative.dev)
- [Expo](https://docs.expo.dev)
- [React Navigation](https://reactnavigation.org)
- [Redux Toolkit](https://redux-toolkit.js.org)
- [Jest](https://jestjs.io)
- [react-native-svg](https://github.com/software-mansion/react-native-svg)
- [AsyncStorage](https://react-native-async-storage.github.io/async-storage/)

---

*Ticketly — Built as part of H-ADRN Lab (2025–26), K. J. Somaiya School of Engineering, Department of Computer Engineering.*
