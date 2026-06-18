# Backend Implementation Spec

## Responsibility

Define the Express API behavior, request validation, server-side business rules, and backend tests for the appointment-booking widget.

This spec must be implemented with `AGENTS.md` and `prompt.md` as context.

Backend implementation must also follow `specs/backend-modularization.md` so `server/index.ts` remains a thin server entrypoint instead of accumulating routing, validation, business rules, and data access.

## Scope

- Express route behavior.
- TypeScript API request and response shapes.
- Runtime validation at API boundaries.
- Server-side date and booking business rules.
- Backend tests.

## Tasks

1. Extract shared domain types for `Slot`, `Booking`, and API request/response shapes.
2. Add runtime validation for `POST /api/bookings` payloads.
3. Replace string-prefix date filtering in `GET /api/slots` with instant-based date comparison.
4. Reject booking attempts for slots whose `startsAt` is in the past.
5. Return explicit API errors for invalid payloads, missing slots, already-booked slots, and past slots.
6. Make `POST /api/bookings` return the booked slot datetime in the response.
7. Use the backend booking response as the source of truth for confirmation data.
8. Define the office timezone as backend configuration.
9. Document the API datetime contract for all slot and booking responses.
10. Remove or isolate artificial delayed write behavior once concurrency behavior is covered by tests.
11. Add or update package scripts required to run backend tests.

## Acceptance Criteria

1. `GET /api/slots` never returns slots with `startsAt <= now`.
2. `POST /api/bookings` returns `400` for invalid request payloads.
3. `POST /api/bookings` returns `404` for unknown `slotId`.
4. `POST /api/bookings` returns a clear conflict or validation error when the slot is already booked.
5. `POST /api/bookings` returns a clear validation error when the slot is in the past.
6. Booking responses include enough canonical datetime data for the frontend to render confirmations without guessing.
7. Backend tests cover past-slot rejection, available-slot filtering, and concurrent booking attempts.
