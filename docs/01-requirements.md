# Software Requirements Specification (SRS) — MediSlot

## 1. Introduction
MediSlot is a web-based Clinic Appointment and Billing Management System designed for small-to-medium healthcare clinics. It coordinates receptionist tasks, patient records, doctor scheduling, consultation bookings, multi-tier billing, and automated patient notifications.

---

## 2. Functional Requirements (FR)

### Module 1: Authentication & Authorization
- **FR-1.1**: System shall authenticate staff members (Admin, Receptionist) via secure username and bcrypt-hashed password.
- **FR-1.2**: System shall establish secure session cookies upon successful login and invalidate them upon logout.
- **FR-1.3**: System shall restrict administrative and sensitive operational routes from unauthenticated users.

### Module 2: Patient Management
- **FR-2.1**: System shall allow registering new patients with mandatory fields: full name, phone number, date of birth, gender, and address.
- **FR-2.2**: System shall validate phone numbers against standard numeric formats and prevent invalid entries.
- **FR-2.3**: System shall provide search and filter capabilities across patient records by name or contact number.
- **FR-2.4**: System shall permit updating patient contact details and demographic information.
- **FR-2.5**: System shall allow soft/safe deletion or deactivation of patient profiles without corrupting historical billing records.

### Module 3: Doctor & Schedule Management
- **FR-3.1**: System shall store doctor profiles including full name, clinical specialization, consultation fee, and contact details.
- **FR-3.2**: System shall allow defining weekly recurring time slots for each doctor (day of week, start time, end time, max capacity).
- **FR-3.3**: System shall list available consultation slots dynamically for any given date and doctor.

### Module 4: Appointment Scheduling
- **FR-4.1**: Receptionist shall book an appointment linking a registered patient to an available doctor slot.
- **FR-4.2**: System shall prevent double-booking of any doctor slot for concurrent non-cancelled appointments.
- **FR-4.3**: System shall prohibit booking appointments in past dates or times.
- **FR-4.4**: System shall support rescheduling an active appointment to a new open slot.
- **FR-4.5**: System shall support cancelling appointments with an audited cancellation reason.
- **FR-4.6**: System shall enforce lifecycle status transitions: `BOOKED` -> `COMPLETED` or `CANCELLED`. A `COMPLETED` appointment cannot be cancelled.

### Module 5: Billing & Payments
- **FR-5.1**: System shall automatically generate an itemized invoice upon appointment completion based on the doctor's base consultation fee.
- **FR-5.2**: System shall support pluggable discount rules: Standard (0%), Senior Citizen (15%), and Follow-Up Consultation (20%).
- **FR-5.3**: System shall record payment transactions processed through the integrated payment gateway adapter.
- **FR-5.4**: System shall update invoice status to `PAID` or `FAILED` based on gateway transaction response.

### Module 6: Notifications
- **FR-6.1**: System shall dispatch booking confirmation notices via configured channels (Email / SMS) when an appointment is booked.
- **FR-6.2**: System shall dispatch cancellation notices when an appointment is cancelled.
- **FR-6.3**: System shall record all outgoing notifications in an audit log table with timestamp, recipient, channel, and delivery status.

---

## 3. Non-Functional Requirements (NFR)

- **NFR-1 (Security)**: Passwords must be hashed using `bcrypt` with a minimum work factor of 10. Raw passwords must never be stored or logged.
- **NFR-2 (Performance & Latency)**: Common transactional operations (slot lookup, booking, invoice calculation) shall respond in under 200ms on SQLite.
- **NFR-3 (Data Integrity)**: Database schema must enforce foreign key constraints, uniqueness on slot bookings, and atomic transactions.
- **NFR-4 (Extensibility & Maintainability)**: Core business logic must be isolated in testable service layers following SOLID principles and design patterns (Singleton, Factory, Adapter, Strategy, Observer).
- **NFR-5 (Usability)**: The web UI must be clean, responsive, accessible via standard web browsers, and feature clear flash feedback notifications.
- **NFR-6 (Portability)**: The application runtime shall run across standard environments supporting Node.js LTS and zero-configuration SQLite.

---

## 4. User Stories & Acceptance Criteria

1. **US-01 (Staff Login)**: As a receptionist, I want to securely log in so that I can access clinic records.
   - *Acceptance Criteria*: Invalid credentials display clear error message; valid credentials redirect to dashboard with session initialized.
2. **US-02 (Patient Registration)**: As a receptionist, I want to register a new patient with contact details so they can be booked for visits.
   - *Acceptance Criteria*: Rejects empty name or malformed phone; persists valid patient record with auto-generated ID.
3. **US-03 (Patient Search)**: As a receptionist, I want to search patients by name or phone so that I can quickly find returning patients.
   - *Acceptance Criteria*: Case-insensitive partial matching returns matching patient rows within 100ms.
4. **US-04 (Doctor Management)**: As an admin, I want to add doctors and specify their specialties and consultation fees.
   - *Acceptance Criteria*: Doctor profile saved with positive consultation fee; visible on appointment booking page.
5. **US-05 (Slot Configuration)**: As an admin, I want to assign weekly working hours to doctors so patients can only book valid hours.
   - *Acceptance Criteria*: Slots are stored per day of week with formatted time strings (HH:mm).
6. **US-06 (Appointment Booking)**: As a receptionist, I want to book an appointment for a patient with a doctor on a specific date.
   - *Acceptance Criteria*: Slot is reserved; double-booking attempts return a descriptive validation error.
7. **US-07 (Prevent Past Booking)**: As a receptionist, I want the system to block selecting dates in the past so schedule integrity is kept.
   - *Acceptance Criteria*: Any timestamp prior to current calendar date results in HTTP 400 validation rejection.
8. **US-08 (Appointment Reschedule)**: As a receptionist, I want to move an existing appointment to another available slot.
   - *Acceptance Criteria*: Prior slot is released; new slot is marked occupied under the same appointment ID.
9. **US-09 (Appointment Cancellation)**: As a receptionist, I want to cancel an appointment if a patient calls ahead.
   - *Acceptance Criteria*: Status changes to `CANCELLED`; slot becomes available again for other bookings.
10. **US-10 (Discounted Invoicing)**: As a clinic cashier, I want to apply senior citizen or follow-up discounts to invoices so billing is accurate.
    - *Acceptance Criteria*: Total payable adjusts according to the chosen discount strategy formula.
11. **US-11 (Payment Processing)**: As a clinic cashier, I want to submit invoice payments via gateway adapter and get confirmation.
    - *Acceptance Criteria*: Successful transaction marks invoice as `PAID` with transaction reference code.
12. **US-12 (Notification Dispatch)**: As a patient, I want to receive SMS/Email confirmation upon booking so I have my appointment details.
    - *Acceptance Criteria*: Booking event triggers notification logger and audit log entry.

---

## 5. Formal Use Cases

### Use Case UC-01: Book Appointment
- **Primary Actor**: Receptionist
- **Preconditions**: Patient is registered in system; Doctor profile has active slots.
- **Main Flow**:
  1. Receptionist selects registered patient and target doctor.
  2. Receptionist chooses consultation date. System queries and displays available time slots.
  3. Receptionist selects preferred slot and submits booking.
  4. System verifies slot availability under transaction lock.
  5. System records appointment with status `BOOKED`.
  6. System emits `appointment.booked` event triggering notification factory.
  7. System displays success confirmation and booking summary.
- **Alternative Flows**:
  - *4a. Slot already booked*: System detects conflicting record, aborts transaction, and prompts receptionist to choose another slot.
  - *4b. Selected date in past*: System flags invalid date and prevents submission.

### Use Case UC-02: Cancel Appointment
- **Primary Actor**: Receptionist
- **Preconditions**: Appointment exists in `BOOKED` status.
- **Main Flow**:
  1. Receptionist locates appointment via patient record or daily schedule.
  2. Receptionist clicks Cancel and enters cancellation reason.
  3. System checks status: if not `COMPLETED`, updates status to `CANCELLED`.
  4. System emits `appointment.cancelled` event.
  5. Associated time slot becomes open for re-booking.
- **Alternative Flow**:
  - *3a. Appointment is already COMPLETED*: System rejects action stating completed consultations cannot be cancelled.

### Use Case UC-03: Generate & Settle Invoice
- **Primary Actor**: Receptionist / Cashier
- **Preconditions**: Appointment status is `COMPLETED`.
- **Main Flow**:
  1. Cashier opens billing view for the completed appointment.
  2. System retrieves doctor consultation fee.
  3. Cashier selects applicable discount policy (e.g., Senior Citizen 15%).
  4. Strategy calculates net total amount.
  5. Cashier triggers payment submission via Payment Gateway Adapter.
  6. Adapter processes transaction and returns authorization code.
  7. System persists invoice and payment record as `PAID`.
- **Alternative Flow**:
  - *6a. Gateway failure or card decline*: System marks invoice as `FAILED` and permits retry or alternative payment method.
