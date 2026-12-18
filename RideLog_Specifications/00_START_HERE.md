# RideLog — Specification Pack

This folder is the source of truth for building RideLog. Give these files to your coding AI together, not one at a time. Ask it to read all specifications before changing code.

## Product
RideLog is a responsive MERN application for organizing group road trips and fairly tracking shared trip expenses. Users create trips, invite/add participants, maintain stops, record expenses, and see transparent balances and suggested settlements.

## Required stack
- MongoDB + Mongoose
- Express.js + Node.js
- React.js (Vite recommended)
- JavaScript (ES modules)
- Tailwind CSS
- React Router
- Axios or fetch through a centralized API client
- JWT authentication with bcrypt password hashing
- Recharts for dashboard charts (optional if charts add no value)
- Jest/Vitest and Supertest for tests

## Read in this order
1. `01_PRODUCT_REQUIREMENTS.md`
2. `02_USER_FLOWS_AND_UI_SPEC.md`
3. `03_DESIGN_SYSTEM.md`
4. `04_SYSTEM_ARCHITECTURE.md`
5. `05_DATABASE_SCHEMA.md`
6. `06_API_SPECIFICATION.md`
7. `07_BUSINESS_LOGIC_AND_CALCULATIONS.md`
8. `08_VALIDATION_SECURITY_AND_ERRORS.md`
9. `09_TEST_PLAN.md`
10. `10_CODE0_AND_DEVELOPMENT_WORKFLOW.md`
11. `11_IMPLEMENTATION_PLAN_AND_ACCEPTANCE.md`
12. `12_ENVIRONMENT_AND_DEPLOYMENT.md`

## Non-negotiable engineering rules
- Do not fabricate successful API responses or persist important data only in React state/localStorage.
- MongoDB is the source of truth for users, trips, participants, stops, expenses and settlements.
- Never store plaintext passwords, JWT secrets, database credentials or API keys in Git.
- Enforce ownership/authorization on the server for every trip-specific operation.
- Use integer minor currency units (paise) internally, not floating-point arithmetic. Display INR as rupees.
- Settlement calculations must be deterministic, tested, and explainable.
- Do not silently change the product requirements. If a requirement is ambiguous, ask before making a major assumption.
- Keep frontend and backend responsibilities separate. Frontend validation improves UX; backend validation is authoritative.
- Provide loading, empty, success and error states for every data-driven screen.
- Do not claim Code0 was used for a task unless it was actually used and independently checked.
- Keep README setup instructions aligned with the actual implementation.

## Recommended AI coding instruction
"Read every file in the RideLog specification pack before coding. Summarize the requirements, identify contradictions or missing decisions, and propose a phased implementation plan. Do not start implementation until you have listed the proposed data model, API routes, page/component tree, and test strategy. Follow the specifications as the source of truth. Implement one phase at a time and run the relevant tests after each phase."
