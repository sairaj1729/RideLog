# 9. Testing and QA Plan

## 9.1 Test tools
Recommended:
- Backend unit/integration: Jest or Vitest + Supertest.
- Frontend: Vitest + React Testing Library.
- Manual API verification: Postman or Bruno.
- Browser workflow: Playwright optional.
Use a separate test database. Never run destructive tests against production data.

## 9.2 Unit tests — calculations
Must test:
1. No expenses -> zero balances and no transfers.
2. One participant -> no transfer.
3. Four-person worked example produces correct balances and transfer totals.
4. Uneven paise split distributes remainder deterministically.
5. Payer excluded from split is handled correctly.
6. Participant not in split receives no share.
7. Multiple expenses aggregate correctly.
8. Zero balances are omitted.
9. Sum of balances equals zero.
10. Sum of transfers equals total debtor amount and total creditor amount.

## 9.3 Backend integration tests
Authentication:
- Register valid user.
- Reject duplicate email.
- Reject invalid email/weak password.
- Login valid credentials.
- Reject invalid credentials.
- Logout clears auth.

Trips:
- Create valid trip.
- Reject invalid date range.
- List only accessible trips.
- Get trip detail.
- Owner can update/delete.
- Non-owner cannot update/delete.
- Unknown trip returns 404.

Participants:
- Owner can add participant.
- Duplicate email rejected.
- Cannot remove participant referenced by an expense.
- Non-owner cannot manage participants.

Expenses:
- Create valid expense.
- Reject zero/negative/too-precise amount.
- Reject invalid category.
- Reject payer not in trip.
- Reject split member not in trip.
- Member can create expense.
- Creator can edit own expense.
- Other member cannot edit/delete another member's expense.
- Owner can edit/delete any expense.
- Summary recalculates after create/update/delete.

Settlements:
- Correct response for worked example.
- No transfers when balanced.
- Transfers reconcile exactly.
- Unauthorized user cannot access settlement endpoint.

## 9.4 Frontend tests
- Login/register validation and loading states.
- Protected route redirects unauthenticated users.
- Dashboard empty state and populated state.
- Trip form validation.
- Expense form requires payer and split member.
- Expense preview reflects selected split participants.
- Settlement view explains debtor/creditor amounts.
- Error and retry states render.

## 9.5 Manual end-to-end checklist
1. Register a fresh user.
2. Log in.
3. Create a trip with 3 other participants.
4. Add two itinerary stops.
5. Add expenses paid by different people.
6. Include one expense where payer is not in the split.
7. Verify dashboard and trip totals.
8. Verify participant paid/share/net balances.
9. Verify settlement suggestions against manual calculation.
10. Edit an expense and verify recalculation.
11. Delete an expense and verify recalculation.
12. Try accessing another user's trip by changing the URL.
13. Log out and verify protected pages redirect.
14. Test mobile layout at 360px width.

## 9.6 Definition of done
- All P0 acceptance criteria pass.
- No critical console errors.
- No secrets committed.
- API errors are handled.
- Core calculations have automated tests.
- README setup steps work from a clean clone.
- Screenshots show real working application data, not mock-only UI.
- Known limitations are documented.
