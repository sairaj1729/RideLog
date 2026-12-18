# 8. Validation, Security and Error Handling

## 8.1 Validation
Use one backend validation library consistently (Zod recommended). Validate:
- Request body, route params and query params.
- Name/email/password.
- Trip title, destination, dates and status enum.
- Participant names/emails and duplicate emails.
- Expense title, positive amount, category enum, payer and split IDs.
- Stop name, address, notes, order and arrival date.
- Pagination bounds and search length.

Client-side validation is for convenience only. Repeat all meaningful checks on the server.

## 8.2 Authentication
- Hash passwords with bcrypt (appropriate work factor).
- Never store plaintext passwords.
- Use HTTP-only, Secure, SameSite cookies in production.
- If cookie-based auth is used, configure CORS credentials and CSRF protection strategy appropriately.
- If bearer tokens are used, document the security trade-offs; do not put secrets in source code.
- Rate-limit login/register endpoints.
- Use generic login failure messages.
- Add logout that invalidates/clears the session mechanism.

## 8.3 Authorization
- Check trip access on every trip-scoped endpoint.
- Never rely on hiding buttons in React as authorization.
- Owner-only operations: edit/delete trip, manage participants and stops.
- Expense owner/creator policy as described in product requirements.
- Verify payer and split participant IDs belong to the same trip.
- Do not allow IDOR (insecure direct object reference) access by changing a trip ID in the URL.

## 8.4 Application security
- Use Helmet.
- Configure CORS with explicit allowed origins.
- Set JSON body size limit.
- Sanitize/validate input; avoid unsafe dynamic Mongo queries.
- Never pass raw client objects directly into Mongoose update operations.
- Avoid leaking stack traces in production.
- Do not log credentials, cookies, JWTs or environment variables.
- Keep `.env` out of Git and provide `.env.example` with placeholders only.
- Use HTTPS in deployment.

## 8.5 Error handling
Standard error codes:
- `VALIDATION_ERROR`
- `AUTH_REQUIRED`
- `INVALID_CREDENTIALS`
- `FORBIDDEN`
- `NOT_FOUND`
- `DUPLICATE_RESOURCE`
- `CONFLICT`
- `RATE_LIMITED`
- `INTERNAL_ERROR`

Central error middleware should:
- Convert known errors to safe status/code/message.
- Return field-level validation details where safe.
- Log unexpected errors server-side with request ID.
- Avoid exposing stack traces or database internals to clients.
- Handle async controller errors consistently.

## 8.6 Frontend error UX
- Inline field validation for forms.
- Form-level alert for server validation errors.
- Toast for successful create/update/delete.
- Retry action for recoverable read failures.
- Unauthorized session: clear auth state and redirect to login.
- Forbidden: show access denied state.
- Not found: show not-found page or trip-not-found state.
- Do not display raw stack traces or raw server error objects.
