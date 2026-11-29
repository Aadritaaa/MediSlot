# Reflection Essay Outline (Target: 500–700 Words)

> Use these factual bullet points from the MediSlot project to write the final reflection essay in your own words.

## 1. Technical Decision: Choosing Swagger / OpenAPI 3.0 Over Postman Collections
- **Problem**: MediSlot exposed REST endpoints (`/api/patients`, `/api/doctors`) without formal documentation, making manual testing and frontend integration error-prone.
- **Decision**: Selected `swagger-jsdoc` + `swagger-ui-express` served directly inside the app at `/api-docs`.
- **Why Postman was rejected**: External `.json` collections drift out of sync with code changes, require a separate desktop client, and cannot be validated inside Jest unit tests.
- **Evidence**: Verified automatically via `tests/unit/swaggerSpec.test.js` and browsable live at `/api-docs`.

## 2. Engineering Challenges & How They Were Solved
- **Database Locking & Test Speed**: Solved by the **Singleton** pattern (`src/config/db.js`), sharing one `better-sqlite3` connection in production and switching to `:memory:` when `NODE_ENV=test`.
- **Double-Booking Prevention**: Solved at both the **Service** layer (`AppointmentService.bookAppointment`) and the **Database** layer (partial unique index `idx_appointments_no_double_booking WHERE status != 'CANCELLED'`).
- **External Dependency Isolation**: Mocked `PatientRepository`, `PaymentGatewayAdapter`, and `bcrypt` in Jest unit tests to achieve **84.94% line coverage** (>92% on `src/services/` and >91% on `src/patterns/`) without slow I/O or real vendor calls.
- **Git Merge Conflict & PR Review**: Encountered and resolved a real conflict between `feature/appointment-status-colors` (PR #28) and `feature/appointment-status-icons` (PR #29), and rejected a naive un-tested PR (#30) in favor of SQL-aggregated `ReportService` (PR #31).

## 3. Evaluation of Learning Resources
- **Official Documentation (`better-sqlite3`, Jest, Express, Swagger-JSDoc)**: Most reliable for exact API signatures (e.g., `jest.fn()` mocking, SQLite `pragma('foreign_keys = ON')`).
- **GitHub Actions & CI Logs**: Immediate feedback on Node.js 20.x/22.x compatibility, ESLint rules, and Jest `--coverage` thresholds.
- **AI Pair Programming**: Accelerated scaffolding and TDD boilerplate, while requiring careful human review of edge cases (e.g., EACCES sandbox vs local ports, Jest coverage thresholds).

## 4. Next Skill Plan (4-Week Roadmap: TypeScript + Docker)
- **Goal**: Add static type safety with **TypeScript** and reproducible deployment with **Docker**.
- **Week 1**: Learn TypeScript fundamentals (interfaces for `Patient`, `Doctor`, `DiscountStrategy`, `PaymentProcessor` adapter) and configure `tsconfig.json`.
- **Week 2**: Migrate `src/patterns/` and `src/services/` from JSDoc types to strict `.ts` modules with `ts-jest`.
- **Week 3**: Containerize MediSlot using a multi-stage `Dockerfile` (Node LTS Alpine) and `docker-compose.yml` mounting `./data/clinic.db` as a persistent volume.
- **Week 4**: Update `.github/workflows/ci.yml` to build the Docker image, run `tsc --noEmit`, and execute the full test suite inside the container.
