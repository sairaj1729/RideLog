# 2. User Flows and UI Specification

## 2.1 Global navigation
Desktop sidebar:
- RideLog logo and wordmark.
- Dashboard.
- My Trips.
- Create Trip primary action.
- User avatar/name and account menu (Profile, Logout).

Mobile:
- Compact top bar with logo and account menu.
- Bottom navigation: Dashboard, Trips, Create.
- Avoid horizontal overflow; tables become stacked cards.

## 2.2 Screens

### S01 — Login
Route: `/login`
Elements:
- Brand mark, headline "Welcome back", supporting copy.
- Email field.
- Password field with show/hide control.
- Submit button with loading state.
- Link to `/register`.
States: default, validation error, invalid credentials, server error, submitting.
Behavior:
- Client validates required fields and email format.
- On success, route to `/dashboard`.
- Do not reveal whether an email exists in a way that enables account enumeration beyond a generic login error.

### S02 — Register
Route: `/register`
Fields: Full name, email, password, confirm password.
Rules:
- Name 2–80 characters.
- Email valid and normalized lowercase.
- Password minimum 8 characters; require reasonable complexity or a passphrase policy.
- Confirm password must match (client-side).
Behavior:
- On success, authenticate or route to login depending on backend design.
- Show field-level errors and generic server errors.

### S03 — Dashboard
Route: `/dashboard`
Layout:
- Page heading "Your trips" and "Plan a trip" button.
- Three summary cards: Planned/Ongoing trips, Completed trips, Total tracked spend.
- Search input and status filter.
- Recent trips grid/list.
Trip card:
- Trip title.
- Destination.
- Date range.
- Status badge.
- Participant count.
- Total spend.
- "View trip" action.
States:
- Loading skeleton.
- No trips: friendly illustration/icon, copy "Your next trip starts here", CTA.
- No search results.
- API error with retry.
Calculations:
- Dashboard statistics must come from server or be accurately derived from authorized trip data; do not use placeholder numbers.

### S04 — Trips list
Route: `/trips`
- Search by trip title/destination.
- Status filter.
- Sort newest start date first by default.
- Cards or compact list.
- Create trip CTA.
- Empty, loading, error states.

### S05 — Create trip
Route: `/trips/new`
Form sections:
1. Trip basics: title, destination, description.
2. Dates: start date, end date.
3. Participants: repeatable name + optional email rows.
4. Optional first itinerary stop.
Actions: Cancel, Create trip.
Validation:
- Title required, 3–80 chars.
- Destination required, 2–100 chars.
- Start date required.
- End date required and >= start date.
- At least one participant (creator can be auto-added).
- Duplicate participant email rejected.
On success, navigate to `/trips/:tripId`.

### S06 — Trip detail
Route: `/trips/:tripId`
Header:
- Breadcrumb: My Trips / Trip title.
- Title, destination, date range, status.
- Owner sees Edit Trip and Delete Trip.
- Tabs: Overview, Expenses, Itinerary, Settlements.
Overview tab:
- Total spend, participant count, average share.
- Spend-by-category chart or compact category breakdown.
- Participant summary list with paid, share and net balance.
- Recent expenses.
Expenses tab:
- Add Expense button.
- Filter by category and payer.
- Expense rows/cards: title, category, payer, date, amount.
- Edit/delete controls only if authorized.
Itinerary tab:
- Ordered stops timeline.
- Add stop button for owner.
- Stop name, address, notes, date/time.
- Map is optional; if unavailable show timeline only.
Settlements tab:
- Explanation of balances.
- Transfer suggestions: "A pays B ₹X".
- Empty balanced state: "Everyone is settled based on recorded expenses."
- Disclaimer: "Suggestions are calculated from recorded expenses; no money is transferred."

### S07 — Add/Edit expense modal or page
Route may be modal state or `/trips/:tripId/expenses/new`.
Fields:
- Expense title.
- Amount in INR (decimal input, convert to paise on server).
- Category.
- Paid by participant.
- Split among participants (multi-select checkboxes).
- Expense date.
- Optional notes.
Validation:
- Title 2–100 chars.
- Amount > 0; max configurable, e.g. ₹10,00,000 per expense.
- Payer belongs to trip.
- Split includes at least one trip participant.
- Every split participant belongs to trip.
Behavior:
- Preview equal share before submit.
- If payer is not in split participants, payer still receives credit for full amount paid, while only selected split participants owe their share.
- If payer is included, their share offsets their payment.
- Save and refresh summary and settlement data.

### S08 — Add/Edit trip stop
Fields:
- Stop name.
- Address (optional).
- Arrival date/time (optional).
- Notes (optional).
Behavior:
- Owner only.
- Reorder via up/down controls; drag-and-drop is optional.
- Show sequence in timeline.

### S09 — Profile/account
Route: `/profile`
- Name and email.
- Update name (optional P1).
- Logout.
- Do not expose password hash or tokens.

## 2.3 Key interaction details
- Destructive actions require confirmation dialog.
- Disable submit while request is in progress.
- Prevent accidental double-submit.
- Show toast or inline feedback after success/failure.
- Preserve form values after recoverable server errors.
- Use optimistic updates only when rollback is implemented; otherwise refetch after mutation.
- All buttons must have functional actions; no decorative dead controls.
- Use accessible labels, keyboard focus indicators, semantic HTML and sufficient contrast.

## 2.4 Responsive behavior
Breakpoints (Tailwind defaults acceptable):
- Mobile: <640px; single column, bottom navigation, stacked cards.
- Tablet: 640–1024px; two-column cards where appropriate.
- Desktop: >1024px; sidebar and wider dashboard grid.
No content should require horizontal scrolling at 360px viewport width except intentionally scrollable chart/table regions (prefer not).

## 2.5 Route access
- `/login`, `/register` public.
- `/dashboard`, `/trips`, `/trips/new`, `/trips/:tripId`, `/profile` protected.
- Unauthenticated user is redirected to `/login`.
- Authenticated user visiting login/register is redirected to `/dashboard`.
- Unknown route shows a branded 404 page.
