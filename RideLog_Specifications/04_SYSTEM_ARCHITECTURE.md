# 4. System Architecture

## 4.1 High-level architecture
React SPA (Vite) -> centralized API client -> Express REST API -> service/business layer -> Mongoose models -> MongoDB.

The browser must never connect directly to MongoDB. All authorization and business rules are enforced by the API.

## 4.2 Suggested monorepo structure
```text
rid elog/
  client/
    src/
      app/                 # router, providers
      components/          # shared UI
      features/
        auth/
        dashboard/
        trips/
        expenses/
        settlements/
        itinerary/
      hooks/
      lib/                 # API client, formatters
      styles/
      main.jsx
  server/
    src/
      config/
      controllers/
      middleware/
      models/
      routes/
      services/
      validators/
      utils/
      app.js
      server.js
    tests/
  docs/
  .env.example
  .gitignore
  README.md
  package.json             # optional root scripts
```
Use feature-oriented frontend folders and layered backend architecture. Avoid giant components/controllers.

## 4.3 Backend request lifecycle
1. Request enters Express.
2. Security and parsing middleware runs.
3. Authentication middleware identifies user.
4. Authorization checks access to requested trip/resource.
5. Validation middleware validates params/body/query.
6. Controller handles HTTP concerns only.
7. Service performs business logic and database operations.
8. Mongoose model persists data.
9. Standard response/error middleware formats output.

## 4.4 Backend layers
- Routes: HTTP method/path and middleware composition.
- Controllers: parse request, call service, set status and response.
- Services: domain logic and multi-document operations.
- Models: schema, indexes and persistence-level validation.
- Validators: request schemas (Zod/Joi/express-validator; choose one).
- Middleware: auth, error handling, not-found, rate limiting as appropriate.
- Utils: async handler, currency formatting helpers, API error class.

## 4.5 Frontend architecture
- React Router for routes.
- Auth context/provider for current user.
- Centralized Axios instance with credentials and base URL.
- Feature-specific API modules (tripApi, expenseApi).
- Reusable components for form controls, cards, dialogs and states.
- Keep server data in query/cache layer if using TanStack Query; otherwise use explicit loading/error state and refetch after mutations.
- Do not duplicate the same trip/expense data in multiple unrelated contexts.

## 4.6 Data ownership
- User owns trips they create.
- Trip references owner and participant records.
- Expenses belong to a trip and reference payer/split participants.
- Itinerary stops belong to a trip.
- Settlement is computed from expenses; do not persist calculated balances as the primary source of truth.
- If settlements are later marked paid, store a separate immutable settlement/payment record rather than changing expense history.

## 4.7 API conventions
- Base path `/api/v1`.
- JSON request/response.
- ISO 8601 UTC timestamps.
- Mongo ObjectIds serialized as strings.
- Consistent success/error envelope.
- Use correct HTTP status codes.
- Paginate lists if they can grow; MVP may use modest bounded results.

## 4.8 Reliability
- Use `express-async-handler` or an equivalent async wrapper.
- Add a centralized error handler.
- Validate ObjectId route parameters.
- Handle duplicate-key errors.
- Add database connection failure handling.
- Gracefully shut down server and close MongoDB connection.
- Never log passwords, tokens or full secrets.
