# Git Workflow & Pull Request Audit

## 1. Branch Naming Standard
All development strictly adhered to the prefix taxonomy:
- `feature/<module>`: Domain business functionality (e.g. `feature/patient-module`, `feature/doctor-module`)
- `test/<topic>`: Test suites and E2E verification (`test/selenium-e2e`)
- `ci/<topic>`: Automation workflows (`ci/github-actions`)
- `docs/<topic>`: Requirements, UML, and evaluation docs (`docs/requirements`, `docs/swagger-api`)
- `fix/<issue>`: Conflict resolution and defect remediation (`fix/merge`)

## 2. Pull Request Ledger

| PR # | Branch | Title | Status |
|---|---|---|---|
| #16 | `docs/requirements` | docs: add software requirements, incremental process model, and UI wireframes | Merged |
| #17 | `feature/database-setup` | feat(db): SQLite schema, Singleton connection, and seed data | Merged |
| #18 | `feature/patient-module` | feat(patient): patient repository, service, API, and EJS views | Merged |
| #19 | `feature/doctor-module` | feat(doctor): doctor repository, service, and slot scheduling APIs | Merged |
| #20 | `feature/appointment-module` | feat(appointment): scheduling engine with double-booking prevention and Observer events | Merged |
| #21 | `feature/notification-module` | feat(notification): factory pattern for email/sms and domain event subscriber | Merged |
| #22 | `feature/billing-module` | feat(billing): strategy discounts, adapter payment gateway, and invoicing | Merged |
| #23 | `feature/auth-module` | feat(auth): bcrypt staff authentication and session security | Merged |
| #24 | `feature/web-ui` | feat(ui): complete EJS views for staff login and appointment workflows | Merged |
| #25 | `ci/github-actions` | ci: automated GitHub Actions testing and coverage pipeline | Merged |
| #26 | `test/selenium-e2e` | test(e2e): full clinic operational workflow tests | Merged |
| #27 | `docs/swagger-api` | docs: Swagger/OpenAPI 3.0 interactive documentation | Merged |
| #28 | `feature/appointment-status-colors` | feat(ui): appointment status colors | Merged (triggered conflict) |
| #29 | `feature/appointment-status-icons` | feat(ui): appointment status icons | Merged after local resolution |
| #30 | `feature/report-module-v1` | feat(report): naive loop report (flawed) | **Closed (Rejected by code review)** |
| #31 | `feature/report-module` | feat(report): SQL aggregated reporting service | Merged (Supersedes #30) |

## 3. Merge Discipline
- **Zero Squash Policy**: All PRs merged via `--merge` to maintain granular conventional commit provenance.
- **Code Review**: Every pull request accompanied by structured self-review comments inspecting unit tests, contracts, and regressions.
