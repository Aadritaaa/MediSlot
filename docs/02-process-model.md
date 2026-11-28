# Software Development Process Model — MediSlot

## 1. Chosen Process Model: Incremental Model with Agile Iterations

MediSlot is developed using an **Incremental Model** guided by Agile short iterations. Under this approach, the clinic system is decomposed into discrete, functional slices (Increments):
1. Project Setup & Architecture
2. Requirements & Wireframing
3. Database & Singleton Persistence
4. Patient Management (TDD)
5. Doctor & Slot Management (TDD)
6. Appointment Scheduling & Observer Events (TDD)
7. Notifications & Factory Pattern (TDD)
8. Billing, Strategy Discounts & Payment Adapter (TDD)
9. Authentication & Session Security (TDD)
10. Web Interface & EJS Views
11. CI/CD Automation & E2E Testing
12. OpenAPI/Swagger Integration & Evaluation

Each increment undergoes requirements clarification, test-driven implementation (Red-Green-Refactor), integration, and documentation before advancing to the next.

---

## 2. Rational Justification for Incremental Agile

1. **Solo Developer Dynamics**: As a single developer project, large complex upfront planning with extensive ceremony overhead creates friction. The incremental model allows continuous verification of code quality without requiring external team coordination.
2. **Immediate Working Software**: Rather than waiting for a late integration milestone, each completed module is fully tested and usable through APIs and automated test suites.
3. **Strict TDD Compatibility**: Test-Driven Development thrives when focused on small, well-bounded increments (Repositories -> Services -> Routes).
4. **Early Risk Mitigation**: Technical risks such as SQLite concurrency, payment gateway simulation, and event coupling are isolated early in dedicated phases.

---

## 3. Analysis of Rejected Alternatives

### A. Waterfall Model (Rejected)
- **Defects**: Waterfall demands complete, frozen specifications upfront and defers testing/verification to the tail end of the schedule.
- **Why rejected**: In a university project with strict deadlines, discovering architectural flaws or integration bugs during a final testing phase would lead to catastrophic failure without time for recovery. Additionally, Waterfall produces no working software in early stages.

### B. Full Scrum Framework (Rejected)
- **Defects**: Scrum mandates multi-member role separation (Product Owner, Scrum Master, Developers) and ceremonies (Daily Standups, Sprint Planning, Sprint Retrospectives).
- **Why rejected**: A solo student developer cannot realistically hold sprint planning poker, cross-functional standups, or retrospective reviews without inventing fictitious theater. The overhead detracts from high-velocity engineering and rigorous TDD.

---

## 4. Increment to Branch/Phase Mapping Matrix

| Increment # | Phase Name | Git Branch | Core Deliverable |
|---|---|---|---|
| Inc-1 | Setup & Tooling | `main` | Toolchain, linting, health endpoint |
| Inc-2 | Requirements & Specs | `docs/requirements` | SRS, Process Model, Low-Fi Wireframes |
| Inc-3 | Persistence Layer | `feature/database-setup` | SQLite Schema, Singleton Pattern, Seed Data |
| Inc-4 | Patient Domain | `feature/patient-module` | Patient Repo/Service/API with unit/integration tests |
| Inc-5 | Doctor Domain | `feature/doctor-module` | Doctor & Slot Repo/Service/API |
| Inc-6 | Appointment Core | `feature/appointment-module` | Booking engine & Observer Event Emitter |
| Inc-7 | Notifications | `feature/notification-module` | Notification Factory (Email/SMS) |
| Inc-8 | Billing & Finance | `feature/billing-module` | Discount Strategy & Payment Adapter |
| Inc-9 | Security & Auth | `feature/auth-module` | Bcrypt Auth & Protected Session Middleware |
| Inc-10 | Presentation Tier | `feature/web-ui` | Responsive EJS interfaces & CSS styling |
| Inc-11 | Continuous Integration | `ci/github-actions` | Automated Matrix GitHub Actions & badges |
| Inc-12 | End-to-End QA | `test/selenium-e2e` | Headless Chrome Selenium automation tests |
| Inc-13 | API Docs & Tool | `docs/swagger-api` | OpenAPI 3.0 specification & Swagger UI |
| Inc-14 | Git Scenarios | Multiple branches | Conflict resolution, rejected PR & tag release |
| Inc-15 | Final Reporting | `docs/report-material` | UML, Coverage summaries, Viva study guide |
