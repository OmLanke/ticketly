# Architecture

## Overview

Ticketly is a single-package React Native (Expo) app with a local `json-server` mock backend. There is no separate backend service — all persistence is either via json-server (bookings, users) or `AsyncStorage` (session, ticket QR data).

---

## System layers

```
┌─────────────────────────────────────────────────────┐
│                  TICKETLY (Expo App)                 │
│                                                     │
│  Screens  ←→  Components  ←→  Contexts/Redux       │
│                    ↓                                │
│           Axios Service Layer                       │
│                    ↓                                │
│           AsyncStorage (offline layer)              │
└──────────────────────┬──────────────────────────────┘
                       │ HTTP (localhost:3001)
               ┌───────▼────────┐
               │  json-server   │
               │  /events       │
               │  /venues       │
               │  /bookings     │
               │  /users        │
               └────────────────┘
```

---

## Entry point

`App.js` is the root. It wraps the entire tree:

```
GestureHandlerRootView          ← required first by react-native-gesture-handler
  └── Provider (Redux store)    ← global state
        └── CartProvider        ← CartContext (ephemeral seat selection)
              └── AppNavigator  ← handles auth gate + navigation tree
```

---

## Navigation tree

```
AppNavigator (Stack, headerShown: false)
│
├── [logged out] Auth (Stack)
│   ├── WelcomeScreen
│   ├── LoginScreen
│   └── RegisterScreen
│
└── [logged in] MainTabs (BottomTab)
    ├── Explore (ExploreStack)
    │   ├── EventListScreen      ← FlatList + category filter + search
    │   ├── EventDetailScreen    ← fetches from Redux selectedEvent
    │   ├── SeatMapScreen        ← SVGVenueMap + SelectionSummary
    │   └── CheckoutScreen       ← confirms booking, generates QR
    │
    ├── MyTickets (TicketsStack)
    │   ├── MyTicketsScreen      ← reads from Redux tickets (AsyncStorage)
    │   └── TicketDetailScreen   ← shows QRTicket component
    │
    └── ProfileTab (ProfileStack → Drawer)
        ├── ProfileDrawer
        │   ├── ProfileScreen    ← stats + logout + open drawer
        │   ├── Help
        │   └── PastEvents
        └── QRScannerScreen      ← pushed onto stack (no drawer header)
```

**Auth switching**: `AppNavigator` conditionally renders `Auth` or `MainTabs` based on `state.auth.isLoggedIn`. On mount, it reads `AsyncStorage['user_session']` and dispatches `restoreSession` to re-authenticate without a login screen.

---

## State management

### Redux (global, persisted)

| Slice | State | Key actions |
|-------|-------|-------------|
| `authSlice` | `{ user, isLoggedIn, token }` | `loginSuccess`, `logout`, `restoreSession` |
| `eventsSlice` | `{ list, selectedEvent, loading, error, searchQuery, activeCategory }` | `fetchEvents` (thunk), `fetchEventById` (thunk), `setSearchQuery`, `setActiveCategory` |
| `ticketsSlice` | `{ myTickets[] }` | `loadTickets` (thunk), `saveTicket` (thunk) |

Auth and tickets are synced to `AsyncStorage`. Events are re-fetched from the API on each mount.

### CartContext (ephemeral, scoped)

Used only during the seat-selection → checkout flow. Cleared when `CheckoutScreen` calls `clearCart()` after a successful booking, or when `setEvent()` is called for a new event.

```
CartContext state: { selectedSeats[], eventId, priceTiers[] }
Derived: totalPrice (computed via calculateTotal on every render)
```

The reducer lives in `src/context/CartContext.jsx:cartReducer`. Actions: `SET_EVENT`, `ADD_SEAT`, `REMOVE_SEAT`, `CLEAR_CART`.

---

## Data flow: booking a ticket

```
1. EventListScreen
   └── useEvents() hook → dispatch(fetchEvents) → GET /events → Redux list

2. EventDetailScreen
   └── dispatch(fetchEventById(id)) → GET /events/:id → Redux selectedEvent
   └── "Choose Seats" → setEvent(id, priceTiers) [initialises CartContext]
       → navigate('SeatMap', { venueId, event })

3. SeatMapScreen
   └── useVenue(venueId) → GET /venues/:id → local state
   └── SVGVenueMap: seat tap → CartContext.addSeat({ id, tier, tierColor })
   └── SelectionSummary: "Proceed" → navigate('Checkout', { event })

4. CheckoutScreen
   └── "Confirm" →
       a. POST /bookings with { id, user_id, event_id, seats, total_amount, ... }
       b. buildQRPayload(booking, userId) → JSON string
       c. dispatch(saveTicket(booking)) → AsyncStorage.setItem('ticket_<id>', ...)
       d. clearCart()
       e. navigation.reset() → MainTabs (MyTickets tab)

5. TicketDetailScreen
   └── QRTicket component → react-native-qrcode-svg renders booking.qr_payload
```

---

## Data flow: session persistence

```
App cold start
  └── AppNavigator.useEffect
      └── AsyncStorage.getItem('user_session')
          ├── found  → dispatch(restoreSession) → isLoggedIn = true → MainTabs
          └── not found → isLoggedIn = false → Auth stack

Login
  └── dispatch(loginAndPersist({ user, token }))
      └── loginSuccess (Redux) + AsyncStorage.setItem('user_session', ...)

Logout
  └── dispatch(logoutAndClear())
      └── logout (Redux) + AsyncStorage.removeItem('user_session')
```

---

## Folder structure

```
ticketly/
├── App.js                      Entry point
├── app.json                    Expo config (name, slug, permissions, plugins)
├── eas.json                    EAS build profiles
├── babel.config.js             Excludes reanimated plugin in NODE_ENV=test
├── package.json                Scripts + jest config (testEnvironment: node)
│
├── mock-api/
│   ├── db.json                 Seed data: 5 events, 3 venues, 2 users, bookings[]
│   └── routes.json             /api/* → /* aliases
│
├── assets/                     Icons, splash, images
│
├── src/
│   ├── navigation/
│   │   ├── AppNavigator.jsx    Root navigator + session restore
│   │   ├── MainTabNavigator.jsx
│   │   ├── ExploreStackNavigator.jsx
│   │   └── ProfileDrawerNavigator.jsx
│   │
│   ├── screens/
│   │   ├── auth/               WelcomeScreen, LoginScreen, RegisterScreen
│   │   ├── explore/            EventListScreen, EventDetailScreen, SeatMapScreen, CheckoutScreen
│   │   ├── tickets/            MyTicketsScreen, TicketDetailScreen
│   │   └── profile/            ProfileScreen, QRScannerScreen
│   │
│   ├── components/
│   │   ├── EventCard.jsx       Event list item with banner + price
│   │   ├── SeatBadge.jsx       Single seat display (props: id, tier, status)
│   │   ├── SVGVenueMap.jsx     Full venue map using react-native-svg
│   │   ├── SelectionSummary.jsx Sticky bottom sheet for cart summary
│   │   ├── QRTicket.jsx        QR code with entrance animation
│   │   ├── BookingCounter.jsx  +/− counter (useState demo)
│   │   └── CategoryFilter.jsx  Horizontal scrollable category chips
│   │
│   ├── context/
│   │   └── CartContext.jsx     CartProvider + useCart hook
│   │
│   ├── store/
│   │   ├── index.js            configureStore
│   │   ├── authSlice.js        loginAndPersist, logoutAndClear thunks
│   │   ├── eventsSlice.js      fetchEvents, fetchEventById async thunks
│   │   └── ticketsSlice.js     loadTickets, saveTicket thunks
│   │
│   ├── services/
│   │   ├── api.js              Axios instance (baseURL: localhost:3001)
│   │   ├── eventsService.js    getEvents(filters), getEventById(id)
│   │   ├── venuesService.js    getVenueById(id)
│   │   └── bookingsService.js  createBooking, getBookingsByUser, updateBookingStatus
│   │
│   ├── hooks/
│   │   ├── useEvents.js        Wraps eventsSlice + local search filter
│   │   ├── useVenue.js         Local state hook for venue fetching
│   │   └── useTickets.js       Triggers loadTickets on mount
│   │
│   └── utils/
│       ├── qrHelper.js         buildQRPayload(booking, userId), parseQRPayload(str)
│       ├── priceCalculator.js  calculateTotal(seats, tiers), formatPrice(amount)
│       └── dateFormatter.js    formatEventDate(iso), getRelativeDate(iso)
│
└── __tests__/
    ├── priceCalculator.test.js
    ├── qrHelper.test.js
    ├── dateFormatter.test.js
    └── cartReducer.test.js
```

---

## Design decisions

| Decision | Reason |
|----------|--------|
| Two-layer state (CartContext + Redux) | Syllabus requires demonstration of both patterns |
| QR payload stored in AsyncStorage, not fetched on demand | Offline-first — works at venue gates with no network |
| `navigation.reset()` after checkout | Clears the explore stack so Back doesn't re-enter checkout |
| `newArchEnabled: false` | React Native Reanimated v4 + Expo SDK 54 new arch is broken |
| No TypeScript | Syllabus specifies plain JavaScript |
| Inline StyleSheet per file | Standard React Native pattern — no styling library needed |
