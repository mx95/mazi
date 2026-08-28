# RouteKid

**Safe journeys. Happier families.**

RouteKid is a child transportation platform for Cyprus that coordinates safe school → activity → home journeys. Parents, drivers, activity centres, and administrators each have role-specific experiences built around **verified journeys** — combining GPS, QR verification, route assignment, and digital handovers.

> **Note:** This is a standalone product. It is not related to PetPal.

---

## What It Does

- **Parents** schedule transport, track live journeys, view vehicle location, and receive pickup/drop-off notifications
- **Drivers** manage routes, scan child QR codes for verified pickups/drop-offs, and report incidents
- **Activity centres** see expected arrivals and confirm child handovers
- **Admins** monitor live operations, manage fleet/routes, view financial metrics, and run demo simulations

---

## Technology Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Next.js 15 (App Router), React 19, TypeScript |
| Styling | Tailwind CSS 4, Inter font, Lucide icons |
| Backend | Next.js API Routes |
| Database | SQLite (Prisma ORM) |
| Auth | JWT (httpOnly cookies) |
| Tests | Vitest |

---

## Installation

```bash
# Clone and install
npm install

# Set up database
npm run db:push
npm run db:seed
```

### Environment Variables

Copy `.env` (already included for local dev):

```env
DATABASE_URL="file:./dev.db"
JWT_SECRET="routekid-dev-secret-change-in-production"
SIMULATION_MODE="true"
NEXT_PUBLIC_APP_URL="http://localhost:3000"
```

---

## How to Run

```bash
# Development
npm run dev

# Production
npm run build
npm start

# Tests
npm test

# Reset database
npm run db:reset
```

Open [http://localhost:3000](http://localhost:3000)

---

## Demo Credentials

All accounts use password: **`demo1234`**

| Role | Email |
|------|-------|
| Parent | `parent@routekid.cy` |
| Driver | `driver@routekid.cy` |
| Admin | `admin@routekid.cy` |
| Activity Centre | `activity@routekid.cy` |

Use the **Demo access** buttons on the login screen for one-click login.

---

## Database Setup

- Schema: `prisma/schema.prisma`
- Seed script: `prisma/seed.ts`
- Creates 15 demo children, 2 routes, vehicles with GPS devices, today's journeys, subscriptions, incidents, and notifications
- Demo route: **Larnaca School Cluster → Football Academy** (8 children, Driver Andreas, Vehicle 12)

---

## GPS Simulation

GPS is simulated when `SIMULATION_MODE=true`.

- **Provider interface:** `src/lib/providers/gps-provider.ts`
- **Simulator:** `src/lib/services/gps-simulator.ts`
- Moves vehicles along route waypoints every 3 seconds
- Generates `POSITION_UPDATE`, `GEOFENCE_ENTER`, and `GEOFENCE_EXIT` events
- Admin **Simulation Controls** (`/admin/simulation`) can trigger the full demo flow

### Where to Add Real GPS

Replace `SimulatedGpsProvider` in `src/lib/providers/simulated-gps-provider.ts` with a real implementation that calls your GPS device backend. The UI uses `getGpsProvider()` and is not coupled to the simulator.

---

## QR Pickup Flow

1. Driver opens today's route and taps **Scan Child**
2. Enters the child's QR token (format: `RK-CHILD-XXXXXX`)
3. Backend validates: child exists, scheduled today, assigned to route, driver authorized
4. Driver confirms pickup → child status becomes **ONBOARD**, parent receives notification
5. Invalid scans show **PICKUP NOT AUTHORIZED**

**Identity service:** `src/lib/services/transport-identity-service.ts`  
QR tokens contain opaque public IDs only — no personal data.

---

## How to Test the Complete Journey

### Option A: Admin Simulation (Recommended)

1. Login as **Admin** → go to **Simulation**
2. Click in order:
   - **Driver Arrives**
   - **Scan Maria** (uses Maria's QR token from seed output)
   - **Start Route**
   - **Move Vehicle**
   - **Arrive Destination**
   - **Complete Drop-off**
3. In another tab, login as **Parent** → open Maria's journey → watch map and notifications update

### Option B: Driver App

1. Login as **Driver** → open today's route
2. **Arrive at School** → **Scan Child** (enter Maria's `RK-CHILD-*` token from seed)
3. **Confirm Pickup** → **Start Route**
4. **Arrive Destination** → **Confirm Drop-off**
5. Login as **Parent** to verify notifications and journey status

---

## Architecture Overview

```
src/
├── app/                    # Next.js pages & API routes
│   ├── parent/             # Parent mobile app
│   ├── driver/             # Driver mobile app
│   ├── activity/           # Activity centre portal
│   ├── admin/              # Admin desktop dashboard
│   └── api/                # REST API endpoints
├── components/             # Reusable UI (JourneyCard, VehicleMap, Timeline, etc.)
├── config/                 # Brand, theme, business config (centralized)
├── lib/
│   ├── providers/          # GPS, Map, Payment abstractions
│   └── services/           # Business logic (journey, pickup, pricing, etc.)
├── i18n/                   # Localization structure (English default)
└── tests/                  # Business logic tests
```

**Key patterns:**
- Journey state machine with enforced transitions
- Role-based API authorization
- Audit logging for safety events
- Configurable pricing/business calculations
- Polling-based real-time updates (WebSocket-ready architecture)

---

## Integration Points

| Feature | Interface Location |
|---------|-------------------|
| Real GPS devices | `src/lib/providers/gps-provider.ts` |
| JCC / Stripe payments | `src/lib/providers/payment-provider.ts` |
| NFC child identity | `src/lib/services/transport-identity-service.ts` → `scanNFC()` |
| External maps | `src/lib/providers/map-provider.ts` |
| Push / SMS / Email | `src/lib/services/notification-service.ts` |

---

## Known MVP Limitations

- No real payment processing (demo Visa 4242)
- No real GPS hardware or NFC dependency
- QR scanning uses manual token entry (camera UI ready for device integration)
- Map uses canvas-based simulation (no external map API key required)
- Polling instead of WebSockets for live updates
- Greek localization structure exists but only English is implemented
- School role not yet implemented (architecture supports future addition)
- No real emergency service calls (SOS is demo-only)

---

## Brand Configuration

Change the product name in one place:

```typescript
// src/config/brand.ts
export const brand = {
  name: "RouteKid",
  tagline: "Safe journeys. Happier families.",
  // ...
};
```

---

## License

Proprietary — RouteKid Cyprus MVP
