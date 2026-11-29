# Viva Cheat Sheet — 20 Likely Questions & Answers

1. **Why did you choose the Incremental Model with Agile iterations over Waterfall or Scrum?**
   - *Answer*: As a solo developer with a fixed deadline, Waterfall is too risky because testing happens at the end and no working software is produced early. Full Scrum requires a multi-person team for ceremonies (Daily Standups, Sprint Planning, Retrospectives). Incremental Agile lets me deliver one working, tested module per branch/PR.

2. **Why SQLite (`better-sqlite3`) instead of PostgreSQL/MySQL?**
   - *Answer*: Zero-configuration, single-file persistence (`data/clinic.db`), synchronous fast reads/writes, and instant `:memory:` switching in Jest tests (`NODE_ENV=test`), which makes the project portable and easy to run in CI.

3. **How does your Singleton pattern work in `src/config/db.js`?**
   - *Answer*: `DatabaseConnection` holds a private static `#instance` and throws an error if constructed with `new`. Calling `DatabaseConnection.getInstance()` creates the SQLite connection once (using `:memory:` in test mode or `data/clinic.db` otherwise), enables `foreign_keys = ON`, and returns the same instance on all subsequent calls.

4. **What problem does the Factory Method solve in `src/patterns/notificationFactory.js`?**
   - *Answer*: `createNotifier(channel)` encapsulates object creation for `EmailNotifier` and `SmsNotifier`. Services just call `createNotifier('sms')` without needing `if/else` or `switch` logic everywhere, and unsupported channels throw an explicit error.

5. **Why did you use the Adapter pattern in `src/patterns/paymentAdapter.js`?**
   - *Answer*: Our `BillingService` expects `processPayment(amount, reference)`, whereas the simulated vendor `FakePayGatewaySDK` expects `makeTransaction({ total, currency, orderId })`. `PaymentGatewayAdapter` translates between the two so we can swap payment vendors without touching `BillingService`.

6. **How does the Strategy pattern work in `src/patterns/discountStrategies.js`?**
   - *Answer*: Each discount rule (`NoDiscountStrategy` 0%, `SeniorCitizenDiscountStrategy` 15%, `FollowUpDiscountStrategy` 20%) implements `calculateDiscount(subtotal)`. `BillingService` selects a strategy at runtime via `getDiscountStrategy(type)`, satisfying the Open/Closed Principle.

7. **How does the Observer pattern decouple appointments from notifications?**
   - *Answer*: `src/patterns/appointmentEvents.js` exports a shared `EventEmitter`. `AppointmentService` simply emits `appointment.booked` or `appointment.cancelled`. `NotificationService` subscribes to those events independently, so `AppointmentService` has zero dependency on `NotificationService`.

8. **How do you prevent double-booking in MediSlot?**
   - *Answer*: At two layers: (1) `AppointmentService.bookAppointment()` checks `findBySlot(doctorId, date, timeSlot)` before inserting, and (2) `db/schema.sql` enforces a partial unique index `idx_appointments_no_double_booking` on `(doctor_id, date, time_slot) WHERE status != 'CANCELLED'`.

9. **What is the Repository pattern, and why did you separate `repositories/` from `services/`?**
   - *Answer*: Repositories (`patientRepo.js`, `doctorRepo.js`, `appointmentRepo.js`) contain only SQL queries and data mapping. Services contain business rules and validation. Separating them lets us mock repositories in unit tests to test business logic without a database.

10. **What is TDD (Red-Green-Refactor)? Give an example from your repo.**
    - *Answer*: Write a failing test first (RED), write minimal code to make it pass (GREEN), then clean up (REFACTOR). For example, in `feature/patient-module`, commit `cbb4d9c` added failing `patientService.test.js` tests, and commit `280a57e` implemented `PatientService` to pass them.

11. **What did you mock in your tests and why?**
    - *Answer*: We mocked `PatientRepository` in `patientService.test.js` (isolates validation from SQLite), `PaymentGatewayAdapter` in `billingModule.test.js` (simulates success/failure without external network calls), and SQLite `db.prepare` in `authModule.test.js`.

12. **Why did you separate `src/app.js` from `src/server.js`?**
    - *Answer*: Supertest imports `app` directly to test HTTP routes without binding to a fixed port (`3000`), avoiding port conflicts when multiple test suites run.

13. **How are passwords stored and verified?**
    - *Answer*: Hashed with `bcrypt` (`saltRounds = 10` in `db/seed.js`) and verified with `bcrypt.compare()` in `AuthService.login()`. The `password_hash` field is stripped before returning the user object.

14. **Why did you choose Swagger / OpenAPI 3.0 over Postman collections?**
    - *Answer*: Postman collections live in external JSON files that easily go stale. Swagger/OpenAPI (`swagger-jsdoc` + `swagger-ui-express`) is generated from code, browsable inside the app at `/api-docs`, and validated automatically by `tests/unit/swaggerSpec.test.js`.

15. **What does your GitHub Actions CI pipeline (`.github/workflows/ci.yml`) do?**
    - *Answer*: On every push or PR to `main`, it runs a Node.js 20.x and 22.x matrix, installs dependencies (`npm ci`), runs ESLint (`npm run lint`), runs Jest with `--coverage` (`npm run test:coverage`), and uploads the `coverage/` report as a build artifact.

16. **How did you resolve your merge conflict in Phase 14?**
    - *Answer*: PR #28 (`feature/appointment-status-colors`) and PR #29 (`feature/appointment-status-icons`) edited the same line in `README.md`. After merging #28, I pulled `main` into `feature/appointment-status-icons`, manually combined both changes, committed `fix(merge): resolve conflict...`, pushed, and merged PR #29.

17. **Why did you close PR #30 instead of merging it?**
    - *Answer*: PR #30 (`feature/report-module-v1`) loaded all invoice rows into JS and looped without any tests. It was rejected in review for poor scalability and violating TDD, then superseded by PR #31 (`feature/report-module`) using SQL `SUM`/`COUNT` aggregation and full unit tests.

18. **Why do you use `--merge` instead of `--squash` when merging PRs?**
    - *Answer*: `--merge` preserves every small conventional commit (including separate RED `test:` and GREEN `feat:` commits) in the repository history, whereas `--squash` collapses them into one commit.

19. **How would you add a new discount rule (e.g. 10% Student Discount)?**
    - *Answer*: Create a `StudentDiscountStrategy` class extending `DiscountStrategy` in `src/patterns/discountStrategies.js`, register `'STUDENT'` in `getDiscountStrategy()`, and add a unit test—zero edits needed in `BillingService`.

20. **How would you add a new module (e.g. Lab Tests)?**
    - *Answer*: Add a `lab_tests` table to `db/schema.sql`, create `src/repositories/labRepo.js` and `src/services/labService.js` using TDD, expose `/api/labs` and web routes, and register `@openapi` schemas in `src/docs/swagger.js`.
