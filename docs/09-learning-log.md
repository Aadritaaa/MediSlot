# Learning Log

> Update the dates, time spent, resources, and confidence ratings below with your own honest learning notes before submitting your final report.

| Date | What I Tried to Learn | Resource Used | Time Spent | Problem Faced | How Solved | Confidence (1–5) |
|---|---|---|---|---|---|---|
| 2026-11-28 | Swagger / OpenAPI 3.0 with `swagger-jsdoc` | Official Swagger-JSDoc README & OpenAPI 3.0 Spec | 2 hrs | YAML indentation errors in `@openapi` JSDoc comments caused empty paths | Added `tests/unit/swaggerSpec.test.js` to validate generated spec automatically | 4 |
| 2026-11-28 | SQLite Singleton & `:memory:` test DB | `better-sqlite3` documentation | 1.5 hrs | Multiple connections caused database lock risks and slow tests | Implemented `DatabaseConnection.getInstance()` switching to `:memory:` when `NODE_ENV=test` | 5 |
| 2026-11-28 | Mocking dependencies in Jest (`jest.fn()`) | Jest official docs on Mock Functions | 2 hrs | Needed to test `BillingService` without hitting external payment gateways | Mocked `PaymentGatewayAdapter.processPayment` to simulate success and failure responses | 4 |
| 2026-11-29 | Git Merge Conflict Resolution | Git branching & merging documentation | 1 hr | Two PRs edited the same status section in `README.md` | Pulled `main` into feature branch, manually combined both changes, committed, and merged | 5 |
| | | | | | | |
