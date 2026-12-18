# 1. Product Requirements Document

## 1.1 Product overview
**Name:** RideLog  
**Tagline:** Plan the trip. Track every expense. Settle up simply.  
**Product type:** Responsive web application  
**Primary users:** Friends, families, student groups and small groups organizing road trips, treks, holidays or weekend outings.

## 1.2 Problem statement
Groups often coordinate trip details across chats and spreadsheets. Shared spending is paid by different people, receipts are hard to reconcile, and participants may not know who owes whom. RideLog centralizes trip information and calculates transparent balances.

## 1.3 Goals
- Make it quick to create and manage a trip.
- Give trip members a shared view of participants, stops and expenses.
- Show total spend and each person's fair share.
- Calculate a clear, low-transfer settlement suggestion.
- Provide reliable authentication, authorization, validation and error handling.
- Demonstrate maintainable MERN architecture and tested business logic.

## 1.4 Non-goals for MVP
- Real payment processing or UPI transfers.
- Live GPS tracking or navigation.
- Chat, social feed or public trip discovery.
- Hotel/flight bookings.
- Receipt OCR or AI expense categorization.
- Currency conversion or multi-currency trips.
- Real-time collaborative editing / WebSockets.
- Native Android/iOS apps.

## 1.5 Roles and permissions
### Authenticated user
- Register, log in and log out.
- Create trips.
- View trips they own or are explicitly added to.
- Edit/delete trips they own.
- Add/edit/delete expenses only where permitted by trip role.
- View trip participants, stops, totals and settlement calculations.

### Trip owner
- All authenticated-user trip capabilities.
- Edit trip metadata and status.
- Add/remove participants.
- Add/edit/reorder/remove trip stops.
- Manage all trip expenses.
- Cannot remove themselves while they own the trip; transfer ownership is out of scope for MVP.

### Trip participant
- View trip details and expenses.
- Add expenses if the implementation enables member expense entry; default MVP: yes.
- Edit/delete only expenses they created, unless they are the trip owner.
- Cannot edit trip metadata or manage participants/stops.

**MVP simplification:** A trip can be created with participant names and optional email addresses. Only registered users who are explicitly linked to the trip can log in and access it. Do not expose private trip data through guessable IDs. For a first demo, the creator can manage all participant records even if participants have not registered. Clearly label unlinked participants as guest participants.

## 1.6 Core features
### F01 — Authentication
- Register with name, email and password.
- Log in with email and password.
- Log out and clear client authentication state.
- Persist login using a secure approach. Preferred: HTTP-only secure cookie in production; document local development configuration.
- Show validation and authentication errors.

### F02 — Dashboard
- Summary cards: active/planned trips, completed trips, total tracked spend.
- Recent trips.
- Search trips by title or destination.
- Filter by status: Planned, Ongoing, Completed.
- Empty state with create-trip call to action.

### F03 — Trip management
- Create trip with title, destination, start date, end date, description and participants.
- View trip list and trip detail.
- Edit trip metadata.
- Delete trip with confirmation.
- Status values: `planned`, `ongoing`, `completed`.
- Date validation: end date cannot precede start date.

### F04 — Participants
- Add participant with name and optional email.
- Remove participant only if they have no expenses attributed to them, unless those expenses are reassigned first.
- Prevent duplicate participant email within the same trip when email is supplied.
- Display participant count and per-person totals.
- Guest participants are not login accounts.

### F05 — Itinerary / stops
- Add stop with name, optional address, optional notes, sequence number and optional date/time.
- Edit, reorder and delete stops.
- Display stops in ordered list/timeline.
- Map display is an optional enhancement. Do not block core trip workflows on map API keys.

### F06 — Expense management
- Add expense with title, amount, category, payer and split participants.
- Categories: `fuel`, `food`, `stay`, `transport`, `activities`, `other`.
- Split methods in MVP: equal split among selected participants.
- Edit and delete expenses subject to permissions.
- Validate amount > 0 and payer/split participants belong to the trip.
- Each expense must have at least one participant in its split.
- Display expense list with category, payer, date and amount.

### F07 — Expense summary
- Total trip expenses.
- Expense total by category.
- Amount paid by each participant.
- Fair share per participant.
- Net balance per participant (paid minus share).
- Show clear explanatory text for balances.

### F08 — Settlement suggestions
- Generate a minimal/low-transfer settlement plan from net balances.
- Show debtor, creditor and amount.
- This is a suggestion only; it does not move money or mark a real payment.
- Recompute from expenses whenever expenses change.
- Display "Suggested settlement", not "Payment completed".
- Optional later enhancement: participants can manually mark suggested transfers as settled, with audit history. Exclude from MVP unless time permits.

## 1.7 Key user stories
- As a user, I can register and log in so my trips are private.
- As a user, I can create a trip and add people travelling with me.
- As a trip owner, I can update trip details or delete a trip.
- As a trip member, I can record an expense and select who shares it.
- As a participant, I can see my fair share and whether I should receive or pay money.
- As a participant, I can understand the suggested transfers needed to settle the group.
- As a user, I can find a trip by destination or status.
- As a user, I can see useful empty and error states rather than a broken screen.

## 1.8 MVP priority
**P0 — Must ship:** Auth, trip CRUD, participant management, expense CRUD, equal split, summary, settlement algorithm, validation, authorization, responsive UI, tests, README.  
**P1 — Should ship:** Itinerary stops, category chart, search/status filters.  
**P2 — Nice to have:** Map, export CSV, settlement confirmation history, receipt attachments.

## 1.9 Success criteria
- A new user can register, create a trip and add participants.
- User can add expenses paid by different participants.
- Summary totals reconcile exactly with stored expenses.
- Settlement transfers reconcile all positive and negative balances to zero (within integer minor units).
- Unauthorized users cannot access another user's trips.
- Major user workflows have automated tests.
- App can be run locally using documented steps.
