# MediSlot — Clinic Appointment Management System

![CI Pipeline](https://github.com/Aadritaaa/MediSlot/actions/workflows/ci.yml/badge.svg)
![Coverage](https://img.shields.io/badge/coverage-84.94%25-brightgreen)
![Node.js](https://img.shields.io/badge/node-20.x%20%7C%2022.x-blue)
![License](https://img.shields.io/badge/license-MIT-lightgrey)

**MediSlot** is an end-to-end Clinic Appointment, Billing, and Notification Management System built with Node.js, Express, EJS, and SQLite following strict Software Engineering SDLC practices, Test-Driven Development (TDD), and 5 GoF Design Patterns.

---

## Core Modules & Features

1. **Authentication (`AuthService`)** — Staff login/logout using `bcrypt` password hashing and `express-session`.
2. **Patient Management (`PatientService`)** — Register, search by name/phone, update, and delete patient records.
3. **Doctor Management (`DoctorService`)** — Manage doctor profiles, specializations, consultation fees, and weekly available time slots.
4. **Appointment Scheduling (`AppointmentService`)** — Book, complete, and cancel appointments with double-booking prevention and past-date validation.
5. **Billing & Payment (`BillingService`)** — Generate invoices with runtime discount policies (`NONE`, `SENIOR`, `FOLLOW_UP`) and process payments through a payment gateway adapter.
6. **Notifications (`NotificationService`)** — Automated Email/SMS notifications triggered via domain events and audited in SQLite.
7. **Reports (`ReportService`)** — SQL-aggregated revenue summaries and per-doctor appointment counts.

Status Colors & Icons Active: Appointments visually highlighted by state color palette and status indicator badges.

---

## Tech Stack

- **Backend**: Node.js (LTS), Express.js
- **Database**: SQLite via `better-sqlite3` (`data/clinic.db` in runtime, `:memory:` in tests)
- **Views**: EJS templates + CSS
- **Testing**: Jest, Supertest, `jest.fn()` mocks (unit, integration, and E2E suites)
- **API Docs**: Swagger / OpenAPI 3.0 (`swagger-jsdoc` + `swagger-ui-express`) at `/api-docs`
- **CI/CD & Quality**: GitHub Actions (Node 20.x & 22.x matrix), ESLint, Prettier

---

## Architecture & Design Patterns

MediSlot uses a layered **Repository + Service + Controller** architecture backed by 5 GoF design patterns:

| Pattern | Category | Location | Problem Solved |
|---|---|---|---|
| **Singleton** | Creational | `src/config/db.js` | Shares a single SQLite connection; prevents lock errors |
| **Factory Method** | Creational | `src/patterns/notificationFactory.js` | Instantiates `EmailNotifier` or `SmsNotifier` cleanly |
| **Adapter** | Structural | `src/patterns/paymentAdapter.js` | Wraps `FakePayGatewaySDK` behind `processPayment(amount, ref)` |
| **Strategy** | Behavioral | `src/patterns/discountStrategies.js` | Swaps billing discount rules (`0%`, `15%`, `20%`) at runtime |
| **Observer** | Behavioral | `src/patterns/appointmentEvents.js` | Decouples `NotificationService` from `AppointmentService` via events |

---

## Setup & Running Locally

```bash
# 1. Install dependencies
npm install

# 2. Initialize & seed the SQLite database (data/clinic.db)
npm run seed

# 3. Start the server
npm start
```

- **Web App**: `http://localhost:3000`
- **Login Page**: `http://localhost:3000/login`
- **Swagger API Docs**: `http://localhost:3000/api-docs`
- **Health Check**: `http://localhost:3000/health`

### Default Seeded Credentials
| Role | Username | Password |
|---|---|---|
| Admin | `admin` | `admin123` |
| Receptionist | `receptionist` | `recept123` |

---

## Running Tests & Linter

```bash
# Run unit and integration tests
npm test

# Run tests with coverage report (target >= 80% lines)
npm run test:coverage

# Run E2E workflow tests
npm run test:e2e

# Run ESLint check
npm run lint
```

---

## Screenshots

> *[Add screenshots of Dashboard, Booking Form, Swagger `/api-docs`, and GitHub Actions green build here for your final report]*

---

## Folder Structure

```text
MediSlot/
├── .github/workflows/ci.yml    # GitHub Actions CI pipeline
├── db/
│   ├── schema.sql              # SQLite relational schema & unique indexes
│   └── seed.js                 # Initial seed data & staff credentials
├── docs/                       # SDLC & report documentation
├── src/
│   ├── app.js                  # Express app configuration
│   ├── server.js               # HTTP server entry point
│   ├── config/db.js            # Singleton SQLite connection
│   ├── docs/swagger.js         # OpenAPI 3.0 specification
│   ├── patterns/               # Factory, Adapter, Strategy, Observer
│   ├── repositories/           # SQLite data access layer
│   ├── routes/
│   │   ├── api/                # REST API endpoints (/api/*)
│   │   └── web/                # EJS web controllers
│   ├── services/               # Business logic layer
│   └── views/                  # EJS templates & partials
└── tests/
    ├── unit/                   # Isolated unit tests
    ├── integration/            # Supertest API tests
    └── e2e/                    # End-to-end workflow tests
```

---

## Git Branching & Commit Conventions

- **Branches**: `feature/<module>`, `test/<topic>`, `ci/<topic>`, `docs/<topic>`, `fix/<issue>`
- **Commits**: Conventional Commits (`feat:`, `fix:`, `test:`, `docs:`, `ci:`, `chore:`)
- **Merges**: Non-squash `--merge` pull requests with self-review comments

---

## Documentation Index

- [01 — Software Requirements Specification (SRS)](docs/01-requirements.md)
- [02 — Process Model Justification](docs/02-process-model.md)
- [03 — Low-Fidelity UI Prototypes](docs/03-prototype/README.md)
- [04 — Software Design & UML Diagrams](docs/04-design.md)
- [05 — Self-Learned Tool: Swagger / OpenAPI 3.0](docs/05-new-tool-swagger.md)
- [06 — Git Merge Conflict Case Study](docs/06-merge-conflict.md)
- [07 — Testing & Coverage Report](docs/07-testing-report.md)
- [08 — Git Workflow & PR Audit](docs/08-git-workflow.md)
- [09 — Learning Log Template](docs/09-learning-log-TEMPLATE.md)
- [10 — Reflection Essay Outline](docs/10-reflection-essay-OUTLINE.md)
- [AI Usage Statement](docs/AI_USAGE.md)
- [Viva Preparation Notes](docs/VIVA_NOTES.md)
