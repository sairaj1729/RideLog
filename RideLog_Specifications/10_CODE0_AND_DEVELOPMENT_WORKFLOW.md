# 10. Code0 and Development Workflow

## 10.1 Requirement
Use the Code0 VS Code extension during development:
https://marketplace.visualstudio.com/items?itemName=frigga.code0

The assignment asks for 3–5 documented activities. Keep an honest activity log as work happens. Do not invent prompts, outputs or verification results after the fact.

## 10.2 Suggested Code0 activities
Record the exact prompt, what Code0 suggested, what you accepted/rejected, how you verified it and the result.

### Activity 1 — Mongoose schema design
Prompt idea:
"Review the RideLog database requirements. Propose Mongoose schemas for User, Trip, Expense and Stop. Ensure participant IDs are stable references, currency is integer paise, and indexes support trip expense queries. Explain trade-offs before changing files."
Independent verification:
- Inspect schema fields and constraints.
- Create sample documents in test DB.
- Verify unique email and participant reference validation.
Outcome to record: actual changes and test result.

### Activity 2 — Express API and validation
Prompt idea:
"Implement the trip and expense REST endpoints according to docs/06_API_SPECIFICATION.md. Keep controllers thin, put business logic in services, validate inputs, enforce trip authorization and use the standard error envelope. Do not implement routes outside the spec."
Independent verification:
- Review each route and permission check.
- Run Supertest/Postman.
- Test unauthorized and invalid IDs.

### Activity 3 — Settlement algorithm
Prompt idea:
"Implement the expense allocation and settlement functions from docs/07_BUSINESS_LOGIC_AND_CALCULATIONS.md using integer paise only. Include deterministic remainder distribution and do not use floating-point values for calculations. Add unit tests for all listed edge cases."
Independent verification:
- Recalculate worked example manually.
- Test payer excluded from split.
- Assert sum of net balances is zero and transfers reconcile.

### Activity 4 — React forms and UI
Prompt idea:
"Build the trip and expense forms following docs/02_USER_FLOWS_AND_UI_SPEC.md and docs/03_DESIGN_SYSTEM.md. Use controlled inputs, accessible labels, field errors, loading states and the centralized API client. Do not add fake data or non-functional buttons."
Independent verification:
- Test invalid and valid forms.
- Inspect network requests.
- Test keyboard navigation and mobile layout.

### Activity 5 — Debugging/refactoring
Prompt idea:
"Review the current implementation against docs/09_TEST_PLAN.md. Identify reproducible bugs, propose minimal fixes, and do not refactor unrelated code. Run relevant tests after changes."
Independent verification:
- Reproduce each reported issue.
- Review diff.
- Run tests and manually retest affected workflow.

## 10.3 Activity log template
| Field | Record |
|---|---|
| Date/time | Actual date/time |
| Feature | Actual task |
| Code0 prompt | Exact prompt used |
| Code0 assistance | Summary of actual output |
| My decisions | What I accepted/rejected/changed |
| Independent verification | Commands, tests, manual checks |
| Outcome | Actual result, including failures |

## 10.4 AI coding guardrails
- Ask Code0 to explain before applying large changes.
- Keep changes small and review diffs.
- Never paste real API keys, passwords, production data or private tokens into prompts.
- Do not accept generated code without understanding it.
- Ask for tests alongside business logic.
- Run formatter, linter and tests after meaningful changes.
- Commit in small, feature-based commits.
- Do not claim generated code is independently verified until it has been tested.
