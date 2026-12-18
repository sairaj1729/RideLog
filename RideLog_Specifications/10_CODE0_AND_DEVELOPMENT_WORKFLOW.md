# 10. Code0 and Development Workflow

## 10.1 Overview
During development, the **Code0 VS Code extension** (`frigga.code0`) is used for targeted code reviews, edge-case checks, test generation, and debugging, with every change verified independently via unit/integration tests and manual checks.

## 10.2 Planned Code0 Focus Areas
1. **Mongoose Schema & Data Integrity:** Review `User`, `Trip`, `Expense`, and `Stop` schemas for stable participant IDs, integer paise storage, and query indexes.
2. **Express API & Authorization:** Audit `requireTripAccess` and route handlers for ownership/membership boundaries and Zod validation.
3. **Settlement Calculation Engine:** Verify integer-paise arithmetic, deterministic remainder distribution, and zero-sum balance reconciliation in `settlementService.js`.
4. **React Forms & Responsiveness:** Check controlled form validation, loading/error states, keyboard accessibility (`Escape` to close modals), and `360px` mobile layout.
5. **Testing & Debugging:** Add edge-case unit/integration tests and verify against `09_TEST_PLAN.md`.

## 10.3 Activity Log Template
| Field | Record |
|---|---|
| Date/time | Actual date/time |
| Feature | Task or module reviewed |
| Code0 prompt | Exact prompt used |
| Code0 assistance | Summary of output |
| My decisions | What was accepted, adjusted, or rejected |
| Independent verification | Commands, tests, or manual checks run |
| Outcome | Final result |

## 10.4 Engineering Guardrails
- Keep changes small and review diffs carefully before committing.
- Never paste real passwords, JWT secrets, or `.env` values into prompts.
- Run `npm run lint`, `npm test`, and `npm run build` after meaningful changes.
- Commit in small, feature-based commits.
