# Backend Modularization Spec

## Responsibility

Define how backend code must be split into focused modules so `server/index.ts` does not own routing, validation, business rules, and data access at the same time.

This spec must be implemented with `AGENTS.md`, `prompt.md`, and `specs/backend.md` as context.

## Scope

- Backend file organization.
- Express app composition.
- Route modules.
- Request validation modules.
- Service-layer business rules.
- Repository/data-access boundaries.
- Testability of backend logic.

## Non-Goals

- Do not introduce MongoDB in this spec.
- Do not change frontend behavior in this spec.
- Do not redesign the UI in this spec.
- Do not implement persistence details beyond defining a repository boundary.

## Target Structure

The backend should move toward this structure:

```txt
server/
  index.ts
  app.ts
  routes/
    slots.routes.ts
    bookings.routes.ts
  controllers/
    slots.controller.ts
    bookings.controller.ts
  services/
    slots.service.ts
    bookings.service.ts
  repositories/
    slots.repository.ts
    bookings.repository.ts
  validation/
    bookings.validation.ts
  errors/
    api-error.ts
  time/
    slots-time.ts
  data/
    in-memory-store.ts
```

## Module Responsibilities

### `server/index.ts`

1. Start the HTTP server.
2. Read server configuration such as `PORT`.
3. Import the Express app from `server/app.ts`.
4. Avoid owning route definitions, validation logic, business rules, or data storage.

### `server/app.ts`

1. Create and configure the Express app.
2. Install global middleware such as `express.json()`.
3. Register route modules.
4. Register centralized error handling when introduced.
5. Export the app for tests.

### `server/routes/*`

1. Define URL paths and HTTP methods.
2. Delegate request handling to controllers.
3. Avoid business logic and data access.

### `server/controllers/*`

1. Translate Express requests into service calls.
2. Send HTTP responses.
3. Map known domain errors to explicit API responses.
4. Avoid owning persistence rules or date business rules.

### `server/services/*`

1. Own appointment-booking business rules.
2. Reject past slots before booking.
3. Compute available slots from repository data.
4. Enforce service-level checks before delegating writes.
5. Avoid Express-specific `Request` and `Response` types.

### `server/repositories/*`

1. Own data reads and writes.
2. Hide whether storage is in-memory or MongoDB.
3. Expose focused methods such as `listSlots`, `findSlotById`, `listBookings`, and `createBooking`.
4. Preserve a shape that can later be backed by MongoDB without changing controllers.

### `server/validation/*`

1. Own runtime validation for incoming payloads.
2. Return typed validated values.
3. Avoid performing business decisions such as availability or date comparisons.

### `server/errors/*`

1. Define reusable API/domain error types.
2. Keep error codes stable.
3. Avoid scattering raw error response objects across route handlers.

### `server/time/*`

1. Own date comparison helpers.
2. Compare dates as instants.
3. Preserve timezone information.
4. Avoid string-prefix or date-fragment comparisons.

### `server/data/*`

1. Hold temporary in-memory storage while MongoDB is not implemented.
2. Keep generated slots and bookings isolated from route/controller code.
3. Make removal easier when persistence is introduced.

## Sequential Refactor Tasks

1. Create `server/app.ts` and move Express app creation into it.
2. Keep `server/index.ts` limited to `app.listen(...)`.
3. Create `server/data/in-memory-store.ts` and move `slots`, `bookings`, and `generateSlots()` into it.
4. Create `server/time/slots-time.ts` and move future-slot date comparison into it.
5. Create `server/errors/api-error.ts` for API error codes and JSON error helpers.
6. Create `server/validation/bookings.validation.ts` and move `validateCreateBookingRequest()` into it.
7. Create `server/services/slots.service.ts` and move available-slot computation into it.
8. Create `server/services/bookings.service.ts` and move booking creation rules into it.
9. Create `server/controllers/slots.controller.ts` and `server/controllers/bookings.controller.ts`.
10. Create `server/routes/slots.routes.ts` and `server/routes/bookings.routes.ts`.
11. Update tests to import `app` where possible instead of requiring a manually started server.
12. Keep behavior equivalent after each step and run TypeScript/tests after meaningful changes.

## Acceptance Criteria

1. `server/index.ts` only starts the server and does not contain route handlers.
2. Validation code is isolated from controllers and services.
3. Date comparison logic is isolated in a time-focused module.
4. Business rules live in services and do not depend on Express request/response objects.
5. Data access is isolated behind repository or store modules.
6. API error codes remain stable after the refactor.
7. Existing backend behavior from the first five backend tasks remains intact.
8. The code layout makes the later MongoDB persistence spec implementable without rewriting routes.
