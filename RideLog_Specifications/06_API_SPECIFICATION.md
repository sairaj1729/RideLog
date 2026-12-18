# 6. REST API Specification

Base URL: `/api/v1`
All protected endpoints require authentication. Use cookie auth with `credentials: include` where possible. If bearer tokens are used for local MVP, keep tokens out of logs and document storage risks.

## 6.1 Response format
Success:
```json
{
  "success": true,
  "data": {},
  "message": "Optional human-readable message"
}
```
Error:
```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Please check the submitted fields.",
    "details": [{ "field": "title", "message": "Title is required." }]
  }
}
```

## 6.2 Authentication
| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/auth/register` | Create account |
| POST | `/auth/login` | Authenticate |
| POST | `/auth/logout` | Clear session/cookie |
| GET | `/auth/me` | Current user |

Register body: `{ name, email, password }`  
Login body: `{ email, password }`  
Never return `passwordHash`.

## 6.3 Dashboard
| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/dashboard/summary` | User's trip counts and tracked spend |

Example data: `{ plannedTrips, ongoingTrips, completedTrips, totalSpendPaise, recentTrips }`.

## 6.4 Trips
| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/trips?status=&search=&page=&limit=` | List accessible trips |
| POST | `/trips` | Create trip |
| GET | `/trips/:tripId` | Trip details |
| PATCH | `/trips/:tripId` | Update metadata |
| DELETE | `/trips/:tripId` | Delete trip and dependent data |

Create body:
```json
{
  "title": "Konkan Road Trip",
  "destination": "Ratnagiri",
  "description": "Weekend with friends",
  "startDate": "2027-01-15",
  "endDate": "2027-01-17",
  "participants": [
    { "name": "Rahul", "email": "rahul@example.com" },
    { "name": "Aman", "email": null }
  ]
}
```
The server automatically adds the authenticated creator as owner. Do not accept an owner ID from the client.

## 6.5 Participants
| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/trips/:tripId/participants` | Add participant |
| DELETE | `/trips/:tripId/participants/:participantId` | Remove participant if not referenced |

Add body: `{ name, email? }`. Owner only. A participant is a guest unless linked to a registered user.

## 6.6 Expenses
| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/trips/:tripId/expenses?category=&paidBy=` | List expenses |
| POST | `/trips/:tripId/expenses` | Create expense |
| PATCH | `/trips/:tripId/expenses/:expenseId` | Update expense |
| DELETE | `/trips/:tripId/expenses/:expenseId` | Delete expense |

Create body:
```json
{
  "title": "Fuel",
  "amount": 2400.50,
  "category": "fuel",
  "paidBy": "PARTICIPANT_OBJECT_ID",
  "splitAmong": ["PARTICIPANT_OBJECT_ID", "OTHER_PARTICIPANT_ID"],
  "expenseDate": "2027-01-15",
  "notes": "Highway fuel stop"
}
```
API accepts amount as decimal rupees for usability, validates at most 2 decimal places, and converts to integer `amountPaise` server-side. API responses return both `amountPaise` and optionally formatted amount; use one consistent contract throughout.

Permissions:
- Trip owner can edit/delete any expense.
- Expense creator can edit/delete their own expense if they are a trip member.
- Other members cannot edit/delete it.
- Only trip members can create expenses.

## 6.7 Itinerary
| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/trips/:tripId/stops` | List ordered stops |
| POST | `/trips/:tripId/stops` | Add stop |
| PATCH | `/trips/:tripId/stops/:stopId` | Edit stop |
| DELETE | `/trips/:tripId/stops/:stopId` | Delete stop |
| PATCH | `/trips/:tripId/stops/reorder` | Reorder stops |

Reorder body: `{ orderedStopIds: ["id1", "id2"] }`. Validate that the submitted IDs are exactly the set of stops belonging to that trip.

## 6.8 Summary and settlements
| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/trips/:tripId/summary` | Total, category totals, participant balances |
| GET | `/trips/:tripId/settlements` | Suggested transfers |

Summary data:
```json
{
  "totalSpendPaise": 700000,
  "participantCount": 4,
  "participants": [
    {
      "participantId": "...",
      "name": "Gaurav",
      "paidPaise": 400000,
      "sharePaise": 175000,
      "netBalancePaise": 225000
    }
  ],
  "categoryTotals": [
    { "category": "fuel", "amountPaise": 300000 }
  ]
}
```
Settlement data:
```json
{
  "transfers": [
    {
      "fromParticipantId": "...",
      "fromName": "Aman",
      "toParticipantId": "...",
      "toName": "Gaurav",
      "amountPaise": 175000
    }
  ],
  "isBalanced": true
}
```

## 6.9 HTTP status codes
- 200 successful read/update.
- 201 created.
- 204 deleted (no body) or 200 with message; choose consistently.
- 400 malformed request/validation.
- 401 unauthenticated.
- 403 authenticated but forbidden.
- 404 missing resource or inaccessible resource (choose a consistent anti-enumeration policy).
- 409 duplicate/conflict, e.g. duplicate email.
- 429 rate limit.
- 500 unexpected server error.

## 6.10 API implementation requirements
- Validate all request bodies, query params and ObjectIds.
- Do not trust IDs supplied by client; verify they belong to the requested trip.
- Return only fields needed by the client.
- Use pagination or a bounded limit for list endpoints.
- Add integration tests for each critical route and authorization boundary.
