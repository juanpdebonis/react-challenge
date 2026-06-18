# Integration Validation Spec

## Responsibility

Define how to validate that the frontend, backend, persistence layer, and Docker deployment work together without violating the appointment-booking business rules.

This spec must be implemented with `AGENTS.md`, `prompt.md`, `specs/backend.md`, `specs/frontend.md`, and `specs/persistence.md` as context.

## Scope

- API contract validation between frontend and backend.
- End-to-end booking workflow validation.
- MongoDB-backed behavior validation.
- Docker Compose startup validation.
- Timezone and date consistency validation.
- Regression checks for the reported production issues.

## Non-Goals

- Do not define new business rules here.
- Do not duplicate backend, frontend, or persistence unit tests.
- Do not use integration tests as a substitute for focused module tests.
- Do not require external managed services; local Docker Compose is the target environment.

## Validation Targets

### API Contract

1. `GET /api/slots` returns future slots only.
2. Slot responses include `id`, `startsAt`, `durationMinutes`, and `taken`.
3. `POST /api/bookings` accepts the validated booking payload shape.
4. Booking responses include booking fields, booked `slot`, and `officeTimeZone`.
5. API errors include stable `code` and `error` fields.

### Frontend To Backend Workflow

1. The frontend can load available slots from the backend.
2. The frontend can submit a booking for a free future slot.
3. The frontend displays confirmation from the backend booking response.
4. The frontend handles duplicate booking and past-slot errors without corrupting local state.
5. The frontend displays appointment time according to the office-local/user-local contract.
6. The built frontend is served from the containerized API origin.
7. The built frontend can call `/api/*` from that same origin without a Vite proxy.

### Persistence Behavior

1. MongoDB stores slot start times as `Date` values.
2. MongoDB stores booking creation times as `Date` values.
3. MongoDB enforces capacity-1 uniqueness on `bookings.slotId`.
4. Concurrent booking attempts for the same slot produce exactly one success.
5. Startup seeds default slots only when the `slots` collection is empty.

### Docker Compose

1. `docker compose config` validates successfully.
2. `docker compose up --build` starts API and MongoDB.
3. The API waits for MongoDB health before starting with MongoDB persistence.
4. The API responds on `http://localhost:3000`.
5. MongoDB persists data through the configured volume.
6. `GET /` returns the built React app HTML.
7. `GET /api/slots` returns JSON from the same origin.

## Sequential Validation Tasks

1. Add a script for local type checking and builds if missing.
2. Add API contract tests for slot and booking response shapes.
3. Add integration tests that run the Express app with a test database or controlled MongoDB URI.
4. Add a concurrent booking integration test using MongoDB persistence.
5. Add a past-slot integration test using MongoDB persistence.
6. Add frontend formatting tests for office-local and user-local display.
7. Add a frontend workflow test for successful booking using mocked API responses.
8. Add a frontend workflow test for booking conflict rollback.
9. Add a Docker Compose smoke-test procedure to the README.
10. Validate `docker compose config` in local checks.
11. Validate `docker compose up --build`.
12. Validate `GET /` against the containerized API origin.
13. Validate `GET /api/slots` and one real booking request against the containerized API.

## Manual Smoke Test Procedure

1. Run `npm install`.
2. Run `npx tsc --noEmit`.
3. Run `npm test`.
4. Run `npm run build:client`.
5. Run `docker compose config`.
6. Run `docker compose up --build`.
7. Call `GET http://localhost:3000/` and confirm the built frontend HTML is returned.
8. Call `GET http://localhost:3000/api/slots` and confirm only future slots are returned.
9. Call `POST http://localhost:3000/api/bookings` for a free slot and confirm `201`.
10. Repeat the same `POST` for the same slot and confirm conflict behavior.
11. Stop Docker Compose and verify no local dev process is left running.

## Acceptance Criteria

1. The full validation path catches regressions for double booking, past slot exposure, and timezone-stripped confirmations.
2. API response shapes used by the frontend are validated.
3. MongoDB-backed booking behavior is validated separately from in-memory behavior.
4. Docker Compose configuration is validated before deployment work is considered complete.
5. The README documents how to run the integration smoke path.
