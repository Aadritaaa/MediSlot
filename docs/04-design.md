# Software Architecture & Design Patterns Specification

## 1. System Class Diagram (Mermaid)

```mermaid
classDiagram
    class DatabaseConnection {
        -instance: Database
        +getInstance() Database
        +resetInstance() void
    }

    class PatientService {
        -patientRepo: PatientRepository
        +createPatient(data)
        +getPatientById(id)
        +searchPatients(term)
    }

    class DoctorService {
        -doctorRepo: DoctorRepository
        +createDoctor(data)
        +addDoctorSlot(id, day, start, end)
        +getDoctorSlots(id, day)
    }

    class AppointmentService {
        -appointmentRepo: AppointmentRepository
        -eventEmitter: AppointmentEventEmitter
        +bookAppointment(data)
        +cancelAppointment(id, reason)
        +completeAppointment(id)
    }

    class NotificationService {
        -db: Database
        -eventEmitter: AppointmentEventEmitter
        +notify(recipient, channel, message)
        +initSubscribers()
    }

    class BillingService {
        -db: Database
        -paymentAdapter: PaymentGatewayAdapter
        +generateInvoice(appointmentId, discountType)
        +settleInvoice(invoiceId, paymentMethod)
    }

    class DiscountStrategy {
        <<interface>>
        +calculateDiscount(subtotal)
        +calculateTotal(subtotal)
    }
    class NoDiscountStrategy
    class SeniorCitizenDiscountStrategy
    class FollowUpDiscountStrategy

    DiscountStrategy <|-- NoDiscountStrategy
    DiscountStrategy <|-- SeniorCitizenDiscountStrategy
    DiscountStrategy <|-- FollowUpDiscountStrategy

    class PaymentGatewayAdapter {
        -sdk: FakePayGatewaySDK
        +processPayment(amount, reference)
    }

    AppointmentService --> DatabaseConnection : uses
    AppointmentService ..> NotificationService : emits domain events to
    BillingService o-- DiscountStrategy : uses
    BillingService o-- PaymentGatewayAdapter : uses
```

## 2. Sequence Diagram: Book Appointment Flow

```mermaid
sequenceDiagram
    autonumber
    actor Receptionist
    participant Controller as Web / API Controller
    participant Service as AppointmentService
    participant Repo as AppointmentRepository
    participant DB as SQLite DB
    participant Bus as AppointmentEventEmitter
    participant Notifier as NotificationService

    Receptionist->>Controller: POST /appointments (patient, doc, date, slot)
    Controller->>Service: bookAppointment(data)
    Service->>Repo: findBySlot(doctorId, date, slot)
    Repo->>DB: SELECT * WHERE doc=? AND date=? AND slot=?
    DB-->>Repo: null (Slot is free)
    Service->>Repo: create(appointmentData)
    Repo->>DB: INSERT INTO appointments
    DB-->>Repo: appointmentId #12
    Service->>Bus: emit('appointment.booked', payload)
    Bus->>Notifier: on('appointment.booked')
    Notifier->>DB: INSERT INTO notifications (audit)
    Service-->>Controller: Appointment Confirmed
    Controller-->>Receptionist: 201 Created / Redirect
```

## 3. Design Patterns Summary Table

| Pattern | Category | Implementation File | Problem Solved | Rejected Alternative |
|---|---|---|---|---|
| **Singleton** | Creational | `src/config/db.js` | Prevents file-lock issues on SQLite by reusing one connection handle. Automatically switches to in-memory mode in test environments. | Multiple ad-hoc SQLite connection instances per request causing lockouts. |
| **Factory Method** | Creational | `src/patterns/notificationFactory.js` | Dynamically creates SMS or Email delivery strategies without branching `switch/case` throughout services. | Inlined conditional dispatch scattered in services. |
| **Adapter** | Structural | `src/patterns/paymentAdapter.js` | Standardizes our `processPayment(amount, ref)` interface around third-party `FakePayGatewaySDK`. | Directly embedding vendor SDK logic into business services (tight vendor lock-in). |
| **Strategy** | Behavioral | `src/patterns/discountStrategies.js` | Encapsulates Senior Citizen (15%) and Follow-up (20%) discount algorithms according to Open/Closed Principle. | Nested `if/else` ladders inside billing logic. |
| **Observer** | Behavioral | `src/patterns/appointmentEvents.js` | Uses EventEmitter to notify audit and SMS services upon booking/cancelling without coupling. | Direct hardcoded service calls inside appointment transaction methods. |
