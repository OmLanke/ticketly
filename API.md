# API Reference

The mock backend runs as a `json-server` instance on port 3001. All data lives in `mock-api/db.json` and persists to disk automatically.

## Starting the API

```bash
npm run mock-api
# equivalent: cd mock-api && npx json-server --watch db.json --port 3001
```

Base URL in app: `http://localhost:3001` (see `src/services/api.js`).

---

## Endpoints

### Events

| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/events` | List all events |
| `GET` | `/events?category=concert` | Filter by category |
| `GET` | `/events/:id` | Single event |

**Query parameters for GET /events:**

| Param | Example | Notes |
|-------|---------|-------|
| `category` | `concert` | Filters by category field |
| `title_like` | `coldplay` | json-server full-text search |

---

### Venues

| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/venues/:id` | Venue + full seat layout |

---

### Bookings

| Method | Path | Description |
|--------|------|-------------|
| `POST` | `/bookings` | Create a booking |
| `GET` | `/bookings?user_id=usr_001` | All bookings for a user |
| `PATCH` | `/bookings/:id` | Update status |

---

### Users

| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/users?email=x` | Find user by email (mock auth) |
| `POST` | `/users` | Register new user |

---

## Data models

### Event

```json
{
  "id": "evt_001",
  "title": "Coldplay: Music of the Spheres",
  "category": "concert",
  "date": "2025-11-15T19:00:00Z",
  "venue_id": "venue_001",
  "banner_url": "https://picsum.photos/seed/coldplay/800/400",
  "description": "...",
  "price_tiers": [
    { "tier": "Gold",    "price": 4500, "color": "#FFD700" },
    { "tier": "Silver",  "price": 2500, "color": "#C0C0C0" },
    { "tier": "General", "price": 999,  "color": "#4A90D9" }
  ],
  "total_seats": 500,
  "available_seats": 312
}
```

**Categories in seed data:** `concert`, `sports`, `comedy`, `tech`

---

### Venue

```json
{
  "id": "venue_001",
  "name": "MMRDA Grounds, BKC",
  "city": "Mumbai",
  "address": "Bandra Kurla Complex, Mumbai 400051",
  "capacity": 500,
  "layout": {
    "sections": [
      {
        "id": "sec_gold",
        "label": "Gold",
        "tier": "Gold",
        "color": "#FFD700",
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

**Seat status values:** `available`, `booked`  
**`SVGVenueMap` also renders `selected`** — but this is front-end-only state (not stored in the API).

---

### Booking

```json
{
  "id": "bkg_1234567890",
  "user_id": "usr_001",
  "event_id": "evt_001",
  "seats": ["A1", "A3"],
  "total_amount": 9000,
  "status": "confirmed",
  "created_at": "2025-10-01T12:00:00Z",
  "qr_payload": "{\"bookingId\":\"bkg_...\",\"userId\":\"usr_001\",\"seats\":[\"A1\",\"A3\"],\"issuedAt\":1234}",
  "event_title": "Coldplay: Music of the Spheres",
  "event_date": "2025-11-15T19:00:00Z"
}
```

> `qr_payload` is a JSON string (not nested object) — this is intentional so it can be passed directly to `react-native-qrcode-svg` as the QR `value` prop.

---

### User

```json
{
  "id": "usr_001",
  "name": "Om Lanke",
  "email": "om@example.com",
  "password": "password123",
  "token": "mock_jwt_token_001"
}
```

> Passwords are stored in plain text in `db.json`. This is intentional for the mock setup — do not use a real auth backend this way.

---

## Seed data

`mock-api/db.json` ships with:

| Resource | Count | Notes |
|----------|-------|-------|
| Events | 5 | concert ×2, sports, comedy, tech |
| Venues | 3 | MMRDA BKC, DY Patil Stadium, St Andrews |
| Users | 2 | See demo credentials in SETUP.md |
| Bookings | 0 | Populated at runtime during testing |

To reset bookings: manually edit `mock-api/db.json` and set `"bookings": []`, or restart json-server (it re-reads the file on watch).

---

## json-server behaviour notes

- `POST /bookings` generates no `id` automatically — the app generates `id: bkg_<timestamp>` client-side.
- `GET /events?category=all` does **not** filter — the app sends no `category` param when `activeCategory === 'all'` (see `eventsService.js`).
- json-server persists writes to disk immediately. Deleting and re-running restores the original seed only if you revert `db.json`.
- The `routes.json` file maps `/api/*` → `/*` as aliases (unused by the app currently, available for future use).
