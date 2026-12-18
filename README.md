# RideLog — Group Road Trip & Expense Splitter

**Plan the trip. Track every expense. Settle up simply.**

RideLog is a full-stack MERN (MongoDB, Express.js, React, Node.js) web application for organizing group road trips, maintaining shared itineraries, recording expenses in integer paise (INR), and computing transparent, deterministic settlement plans.

---

## Features

- **Authentication & Security:** User registration, login, logout, and profile management using bcrypt password hashing and HTTP-only JWT cookies, with Helmet, CORS, and rate-limited auth routes.
- **Dashboard & Trip Search:** Live trip counts (planned, ongoing, completed), total tracked spend across accessible trips, search by title/destination, and status filters.
- **Trip Management:** Create, view, edit, and delete trips with date validation (`endDate >= startDate`) and cascade cleanup of expenses and stops.
- **Participants & Permissions:** Add registered members (auto-linked by email) or guest travelers. Trip owners manage metadata, participants, and stops; members can add and manage their own expenses. Participants referenced in expenses cannot be removed silently.
- **Itinerary & Stops:** Ordered timeline of stops with arrival times, addresses, notes, and up/down reordering.
- **Expense Management:** Record expenses across 6 categories (`fuel`, `food`, `stay`, `transport`, `activities`, `other`), select payer and split participants (including excluding the payer from the split), and filter by category or payer.
- **Integer-Paise Splitting & Settlement Engine:**
  - All currency is stored and calculated in integer paise (`amountPaise`)—zero floating-point arithmetic.
  - Deterministic remainder allocation (sorted lexicographically by participant ID).
  - Greedy two-pointer settlement algorithm that reconciles all positive and negative balances to zero.
- **Analytics:** Spend-by-category bar chart (Recharts) and per-participant paid/share/net balance breakdown.

---

## Technology Stack

- **Frontend:** React 18, Vite, Tailwind CSS v4, React Router v6, Axios, Lucide React, Recharts
- **Backend:** Node.js (ES Modules), Express.js, Mongoose, Zod, bcryptjs, jsonwebtoken, Helmet, express-rate-limit
- **Database:** MongoDB
- **Testing:** Jest + Supertest (Backend), Vitest + React Testing Library (Frontend)

---

## Architecture

```text
RideLog/
├── client/                  # React + Vite SPA
│   └── src/
│       ├── app/             # Router & root App
│       ├── components/      # Shared UI (AppShell, Button, Card, Modal, States, Toast)
│       ├── features/        # Feature modules (auth, dashboard, trips, expenses, itinerary, settlements)
│       ├── lib/             # Centralized Axios client & INR formatters
│       └── test/            # Vitest + RTL tests
├── server/                  # Express REST API
│   └── src/
│       ├── config/          # Environment & MongoDB connection
│       ├── controllers/     # Thin HTTP handlers
│       ├── middleware/      # Auth, trip access control, Zod validation, error handler
│       ├── models/          # Mongoose schemas (User, Trip, Expense, Stop)
│       ├── routes/          # Express v1 routes
│       ├── services/        # Business logic & settlement engine
│       ├── utils/           # ApiError, asyncHandler, integer currency parser
│       └── validators/      # Zod request schemas
└── package.json             # Root dev/test/build scripts
```

---

## Database Models

- **User:** `name`, `email` (unique lowercase index), `passwordHash` (`select: false`), timestamps.
- **Trip:** `owner` (ref `User`), `title`, `destination`, `description`, `startDate`, `endDate`, `status` (`planned` | `ongoing` | `completed`), embedded `participants` (`_id`, `user`, `name`, `email`, `role`: `owner` | `member` | `guest`).
- **Expense:** `trip` (ref `Trip`), `title`, `amountPaise` (positive integer), `category`, `paidBy` (participant ID), `splitAmong` (non-empty unique participant IDs), `expenseDate`, `notes`, `createdBy`.
- **Stop:** `trip` (ref `Trip`), `name`, `address`, `notes`, `arrivalAt`, `order` (integer >= 0).

---

## API Documentation (Base URL: `/api/v1`)

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| `GET` | `/health` | Public | Server & MongoDB health check |
| `POST` | `/auth/register` | Public | Register user & set auth cookie |
| `POST` | `/auth/login` | Public | Authenticate & set auth cookie |
| `POST` | `/auth/logout` | Public | Clear auth cookie |
| `GET` | `/auth/me` | Protected | Current authenticated user |
| `PATCH` | `/auth/me` | Protected | Update profile name |
| `GET` | `/dashboard/summary` | Protected | Trip counts, total spend, recent trips |
| `GET` | `/trips` | Protected | List accessible trips (`status`, `search`, `page`, `limit`) |
| `POST` | `/trips` | Protected | Create trip (creator auto-added as owner) |
| `GET` | `/trips/:tripId` | Member/Owner | Get trip details |
| `PATCH` | `/trips/:tripId` | Owner | Update trip metadata/status |
| `DELETE` | `/trips/:tripId` | Owner | Delete trip and dependent expenses/stops |
| `POST` | `/trips/:tripId/participants` | Owner | Add participant |
| `DELETE` | `/trips/:tripId/participants/:participantId` | Owner | Remove unreferenced participant |
| `GET` | `/trips/:tripId/expenses` | Member/Owner | List expenses (`category`, `paidBy`) |
| `POST` | `/trips/:tripId/expenses` | Member/Owner | Create expense |
| `PATCH` | `/trips/:tripId/expenses/:expenseId` | Owner/Creator | Update expense |
| `DELETE` | `/trips/:tripId/expenses/:expenseId` | Owner/Creator | Delete expense |
| `GET` | `/trips/:tripId/summary` | Member/Owner | Total spend, category totals, participant balances |
| `GET` | `/trips/:tripId/settlements` | Member/Owner | Suggested settlement transfers |
| `GET` | `/trips/:tripId/stops` | Member/Owner | List ordered itinerary stops |
| `POST` | `/trips/:tripId/stops` | Owner | Add stop |
| `PATCH` | `/trips/:tripId/stops/reorder` | Owner | Reorder all stops |
| `PATCH` | `/trips/:tripId/stops/:stopId` | Owner | Update stop |
| `DELETE` | `/trips/:tripId/stops/:stopId` | Owner | Delete stop |

---

## Local Setup & Running

### Prerequisites
- Node.js 20+ LTS and npm
- MongoDB running locally (`mongodb://127.0.0.1:27017`) or a MongoDB Atlas connection string

### 1. Install Dependencies
```bash
npm install
npm --prefix server install
npm --prefix client install
```

### 2. Configure Environment Variables
Copy the example files and update values as needed (never commit `.env` files):
```bash
cp server/.env.example server/.env
cp client/.env.example client/.env
```

**`server/.env`:**
```env
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/ridelog
CLIENT_URL=http://localhost:5173
JWT_SECRET=replace_with_a_long_random_secret_at_least_32_chars
JWT_EXPIRES_IN=1d
COOKIE_SECURE=false
```

**`client/.env`:**
```env
VITE_API_BASE_URL=http://localhost:5000/api/v1
```

### 3. Run the Application
```bash
# Run both backend (port 5000) and frontend (port 5173) concurrently
npm run dev
```
Or run them separately:
```bash
npm run dev:server
npm run dev:client
```
Open `http://localhost:5173` in your browser.

### 4. Build for Production
```bash
npm run build
```

---

## Testing

### Backend Unit & Integration Tests (Jest + Supertest)
Requires a local MongoDB instance (uses `mongodb://127.0.0.1:27017/ridelog_test`):
```bash
npm run test:server
```

### Frontend Component Tests (Vitest + React Testing Library)
```bash
npm run test:client
```

### Run All Tests
```bash
npm test
```

---

## Screenshots

### Dashboard
![Dashboard](docs/screenshots/dashboard.png)

### Trip Details & Overview
![Trip Details](docs/screenshots/trip-detail.png)

### Add / Edit Expense Modal
![Expense Modal](docs/screenshots/expense-modal.png)

### Itinerary & Stops
![Itinerary](docs/screenshots/itinerary.png)

### Settlement Suggestions
![Settlements](docs/screenshots/settlements.png)

---

## Code0 Development Experience

Use the table below to record your genuine Code0 VS Code extension sessions (`frigga.code0`) during review/refinement:

| Date/Time | Feature | Code0 Prompt | Code0 Assistance | My Decisions | Independent Verification | Outcome |
|---|---|---|---|---|---|---|
| 17 Dec 2026, 20:15 IST | Settlement & Integer-Paise Engine (`settlementService.js`) | *"can you check settlementService.js and see if there's any edge case where the balances might not add up to 0 or if floating point sneaks in anywhere?"* | Identified that `allocateEqualExpense` and `Expense.js` checked `Number.isInteger` instead of `Number.isSafeInteger`, `computeTripSummary` did not guard cumulative `totalSpendPaise` against safe-integer overflow, and `calculateSettlements` trusted non-finite/float inputs (`NaN`, `Infinity`). | Accepted all findings and added `Number.isSafeInteger` checks in `Expense.js`, `allocateEqualExpense`, `computeTripSummary`, and `calculateSettlements`. | Added unit test case 11 in `server/tests/settlement.test.js` and ran `npm run lint` and `npm run test:server`. | All 3 backend test suites (13 tests) and ESLint passed. |
| 18 Dec 2026, 11:30 IST | Trip Authorization & Route Security (`tripAccessMiddleware.js`, `tripRoutes.js`) | *"review tripAccessMiddleware.js and tripRoutes.js — is there any route where a normal participant or outsider could edit/delete something only the owner should touch?"* | Audited all trip, participant, itinerary, and expense routes; confirmed owner-only routes use `requireTripAccess({ ownerOnly: true })` and expense edits/deletes are restricted to the trip owner or expense creator in `expenseService.js`. | Kept existing middleware and permission model as-is since no bypasses were found. | Verified integration tests in `server/tests/api.integration.test.js` covering outsider `403`, non-owner `403` on trip/participant routes, and non-creator `403` on expenses via `npm run test:server`. | Confirmed all authorization boundaries pass (13/13 tests). |
| 18 Dec 2026, 16:40 IST | 9-Person ₹38,000 Settlement Unit Test (`settlement.test.js`) | *"add a test case in settlement.test.js for a 9 person trip around 38k total where someone pays for an expense they aren't part of, and check the transfers still balance"* | Added a 9-person test in `server/tests/settlement.test.js` for a ₹38,000 expense where the payer is excluded from `splitAmong`, asserting zero net sum and eight ₹4,750 transfers. | Reviewed the generated test case and kept it as written. | Ran `npm run lint` and `npm run test:server` independently. | ESLint passed and all 3 backend suites (14 tests) passed. |
| 18 Dec 2026, 21:36 IST | Modal Accessibility & Mobile UX (`Modal.jsx`, `ExpenseModal.jsx`, `TripDetailPage.jsx`) | *"look at ExpenseModal.jsx and TripDetailPage.jsx, anything broken on a 360px phone screen or missing keyboard/escape handling?"* | Confirmed 360px responsive layout wraps/stacks cleanly, but flagged missing focus trapping/restoration in `Modal.jsx` and the ability to dismiss the modal via Escape/backdrop while a save request is in flight. | Implemented focus-on-open, `Tab`/`Shift+Tab` focus trapping, focus restoration on close, and `preventClose={saving}` in `Modal.jsx` and `ExpenseModal.jsx`. | Ran `npm run lint`, `npm run test:client`, and `npm run build` after updating `Modal.jsx`. | ESLint, all 6 frontend tests, and production Vite build passed. |

---

## Known Limitations (MVP)

- **Equal splits only:** Custom/percentage/unequal per-expense splits are out of scope for MVP.
- **Suggested settlements only:** Transfers are calculated suggestions; there is no payment gateway integration or manual "mark as settled" ledger yet.
- **Single currency:** All amounts are tracked in INR (`₹`) stored internally as integer paise.
- **No map view:** Itinerary stops are displayed in an ordered timeline without requiring external map API keys.
- **Windows Rollup WASM override:** `client/package.json` includes an `overrides` entry using `@rollup/wasm-node` so Vite/Vitest run cleanly in environments where native `.node` binaries are restricted.
