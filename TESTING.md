# Testing

## Running tests

```bash
npm test                    # Run all tests once
npm test -- --watch         # Watch mode (re-runs on file save)
npm test -- --no-coverage   # Skip coverage report (faster)
npm test -- --verbose       # Show individual test names
```

All 17 tests should pass:

```
Test Suites: 4 passed, 4 total
Tests:       17 passed, 17 total
```

---

## What is tested

Tests live in `__tests__/` and cover pure-JS logic only. No component rendering.

| File | Tests | What it covers |
|------|-------|----------------|
| `priceCalculator.test.js` | 5 | `calculateTotal`, `formatPrice` — edge cases: empty, null, unknown tier |
| `qrHelper.test.js` | 3 | `buildQRPayload` structure, `parseQRPayload` valid + invalid input |
| `dateFormatter.test.js` | 4 | `formatEventDate` output shape, `getRelativeDate` Today/Tomorrow/other |
| `cartReducer.test.js` | 5 | CartContext reducer: SET_EVENT, ADD_SEAT (inc. duplicate), REMOVE_SEAT, CLEAR_CART |

---

## Test setup quirks

### Why not jest-expo?

`jest-expo` v55 is **incompatible** with jest v30 + Expo SDK 54. The `react-native-reanimated` v4 plugin requires `react-native-worklets/plugin` at Babel-transform time, and `jest-expo`'s bundled babel-jest processes RN environment files that trigger this.

**Current setup:** plain `jest` with `babel-jest`, `testEnvironment: node`. This means:

- No React Native component rendering in tests
- No snapshot tests for UI
- Only pure-JS logic is testable with the current config

### Why babel.config.js excludes the reanimated plugin in test mode?

`babel-preset-expo` automatically includes `react-native-reanimated/plugin`. That plugin requires `react-native-worklets` at require time. To avoid this in tests (where reanimated is irrelevant), `babel.config.js` omits the plugin when `NODE_ENV === 'test'`:

```js
// babel.config.js
module.exports = function (api) {
  const isTest = api.env('test');
  api.cache(!isTest);
  return {
    presets: ['babel-preset-expo'],
    plugins: isTest ? [] : ['react-native-reanimated/plugin'],
  };
};
```

### Watchman warning

```
jest-haste-map: Watchman crawl failed
```

This is harmless — jest falls back to Node crawler. To suppress it, create an empty `.watchmanconfig` in the project root or initialise a git repository.

---

## Adding new tests

New utility functions in `src/utils/` should get corresponding test files in `__tests__/`.

Name convention: `__tests__/<moduleName>.test.js`

Example for a new `formatCurrency.js` util:

```js
// __tests__/formatCurrency.test.js
import { formatCurrency } from '../src/utils/formatCurrency';

describe('formatCurrency', () => {
  it('formats INR correctly', () => {
    expect(formatCurrency(1000)).toBe('₹1,000');
  });
});
```

---

## Component testing (future)

To test React Native components, you need a separate setup because the current jest config uses `testEnvironment: node`. Options:

### Option A — Separate jest config for component tests

Add a second config file (`jest.components.config.js`) with `jest-expo` preset and run with `jest --config jest.components.config.js`. Requires resolving the jest 30 + jest-expo 55 peer conflict first.

### Option B — Downgrade jest to v29

`jest-expo` v55 is designed for jest v29. Downgrading would enable the full `jest-expo` preset and RNTL component tests, but this was avoided to keep `npm install` clean.

### Option C — Use Detox (E2E)

For higher-value testing, [Detox](https://wix.github.io/Detox/) runs real device/simulator tests against a built binary. This is the gold standard for RN but requires more setup time.

---

## Manual testing checklist

Run this checklist after any significant change:

### Auth flow
- [ ] Welcome screen loads with animation
- [ ] Login with `om@example.com` / `password123` succeeds
- [ ] Invalid credentials shows error alert
- [ ] After login, app goes directly to Explore tab on next cold start (session restored)
- [ ] Logout clears session (Welcome screen appears on next launch)

### Event discovery
- [ ] EventList loads 5 events from mock API
- [ ] Category filter (Concert / Sports / Comedy / Tech) filters correctly
- [ ] Search input filters events by title
- [ ] Tapping an event opens EventDetail with correct data

### Seat selection
- [ ] SeatMap loads the venue for the selected event
- [ ] Tapping an available seat highlights it green and adds to SelectionSummary
- [ ] Tapping a selected seat deselects it
- [ ] Booked seats (grey) are not tappable
- [ ] Total price in SelectionSummary matches selected seats × tier price

### Checkout & ticketing
- [ ] CheckoutScreen shows selected seats and correct total
- [ ] Confirming booking creates an entry in `mock-api/db.json` (`bookings` array)
- [ ] After booking, app navigates to My Tickets
- [ ] New ticket appears in My Tickets list
- [ ] Tapping ticket shows QR code with animation
- [ ] QR code contains valid JSON payload (verify with QR Scanner)

### QR Scanner
- [ ] Camera permission prompt appears on first open
- [ ] Scanning a Ticketly QR code shows "Valid Ticket" with booking details
- [ ] Scanning a non-Ticketly QR shows "Invalid QR Code"
