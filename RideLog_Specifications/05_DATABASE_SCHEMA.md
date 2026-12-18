# 5. MongoDB Data Model

Use Mongoose. Store currency in integer paise (`amountPaise`) to avoid floating-point rounding errors. Store timestamps in UTC.

## 5.1 User
```js
{
  _id: ObjectId,
  name: String,              // required, trimmed, 2-80 chars
  email: String,             // required, lowercase, unique index
  passwordHash: String,      // required, never returned in API
  createdAt: Date,
  updatedAt: Date
}
```
Indexes: unique `{ email: 1 }`.

## 5.2 Trip
```js
{
  _id: ObjectId,
  owner: ObjectId,           // ref User, required
  title: String,             // 3-80
  destination: String,       // 2-100
  description: String,       // optional, max 1000
  startDate: Date,           // required
  endDate: Date,             // required, >= startDate
  status: "planned" | "ongoing" | "completed",
  participants: [{
    _id: ObjectId,           // participantId used by expenses
    user: ObjectId | null,   // linked registered user if applicable
    name: String,
    email: String | null,
    role: "owner" | "member" | "guest",
    addedAt: Date
  }],
  createdAt: Date,
  updatedAt: Date
}
```
Rules:
- On creation, add creator as owner participant automatically.
- Normalize participant email to lowercase.
- Prevent duplicate email within a trip when non-null.
- A participant without `user` is a guest.
- Do not trust client-supplied `owner`; derive it from authenticated user.

## 5.3 Expense
```js
{
  _id: ObjectId,
  trip: ObjectId,            // ref Trip, required
  title: String,             // 2-100
  amountPaise: Number,       // integer > 0
  category: "fuel" | "food" | "stay" | "transport" |
            "activities" | "other",
  paidBy: ObjectId,          // Trip.participants._id
  splitAmong: [ObjectId],    // participant IDs; non-empty, unique
  expenseDate: Date,
  notes: String,             // optional, max 500
  createdBy: ObjectId,       // ref User
  createdAt: Date,
  updatedAt: Date
}
```
Indexes: `{ trip: 1, expenseDate: -1 }`, `{ trip: 1, category: 1 }`.
Validation:
- `paidBy` and all `splitAmong` IDs must exist in the trip.
- Amount must be integer paise after conversion.
- Split IDs must be unique.
- Expense date should be reasonable; do not require it to fall within trip dates unless product decision is changed.

## 5.4 Stop
```js
{
  _id: ObjectId,
  trip: ObjectId,
  name: String,              // required, 2-100
  address: String | null,    // optional, max 250
  notes: String | null,      // optional, max 500
  arrivalAt: Date | null,
  order: Number,             // integer >= 0
  createdAt: Date,
  updatedAt: Date
}
```
Index: `{ trip: 1, order: 1 }`.

## 5.5 Settlement
MVP: computed on demand from expenses. Do not store a mutable settlement document.
Optional later:
```js
{
  _id: ObjectId,
  trip: ObjectId,
  fromParticipant: ObjectId,
  toParticipant: ObjectId,
  amountPaise: Number,
  status: "pending" | "confirmed",
  confirmedBy: ObjectId | null,
  confirmedAt: Date | null,
  createdAt: Date
}
```
Only implement this if adding manual payment confirmation. It is not a real payment record.

## 5.6 Relationships
- User 1 -> many Trips (as owner).
- Trip 1 -> many embedded participants.
- Trip 1 -> many Expenses.
- Trip 1 -> many Stops.
- Expense belongs to one Trip; payer and split members reference embedded participant IDs.

## 5.7 Data integrity decisions
- Deleting a trip deletes its expenses and stops. Use a MongoDB transaction where supported, or carefully perform cleanup and handle partial failure.
- Removing a participant is blocked if they are referenced as payer or in any expense split. Offer reassignment/removal of related expenses as a separate deliberate action; never silently rewrite financial history.
- Editing an expense revalidates all participant references.
- Summary and settlement are derived from current expenses, so no stale totals are stored.
- Use `select: false` for passwordHash and explicitly select only for login verification.
