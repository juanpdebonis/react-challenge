# Appointment Booking Widget Instructions

This project is an appointment-booking widget built with Express, React, and TypeScript.

Before developing or changing the codebase, read and take into account `prompt.md`. That file documents the current slot and booking models, the known failure modes, and the business rules that must guide the implementation.

Implementation work must be planned from the independent specs in `specs/`. Each spec has a single responsibility and must not mix backend, frontend, and persistence concerns.

Integration checks must follow `specs/integration-validation.md` when work crosses frontend, backend, persistence, or Docker boundaries.

## Reported Problems

Users are reporting three issues:

1. Sometimes the same time slot ends up double-booked, producing two confirmations for the same slot.
2. The list of available slots sometimes shows times that are already in the past.
3. Booking confirmation shows the wrong time for users in different timezones than the office.

## Target Stack

1. Backend: Express with TypeScript.
2. Frontend: React with TypeScript.
3. Persistence: MongoDB for slots and appointments/bookings.
4. Validation: Type-safe request and response handling with runtime validation at API boundaries.

## Business Rules

1. A slot represents one canonical appointment start instant.
2. Appointment instants must be stored unambiguously, preferably as UTC `Date` values in MongoDB.
3. The office timezone must be explicit when the business wants office-local appointment times.
4. The API must not create bookings for slots whose start time is in the past according to server time.
5. The available-slots endpoint must not return past slots.
6. Availability must be based on authoritative backend state, not client-side assumptions.
7. A slot with capacity `1` must never have more than one active booking.
8. Booking creation must enforce no-double-booking atomically, using database constraints or transactions as appropriate.
9. Booking confirmation must use the booked slot's canonical datetime returned by the backend.
10. The frontend must not strip timezone information from ISO datetimes.
11. Displayed appointment times must make clear whether the value is office-local time, user-local time, or UTC.
12. Client-side disabled buttons and optimistic UI updates are convenience behavior only; they are not business-rule enforcement.
13. Validation errors, unavailable slots, duplicate bookings, and past-slot attempts should return explicit API errors.
14. Booking and slot identifiers must be stable database identifiers once MongoDB is introduced.

## Constraints

1. Use TypeScript types for shared domain shapes where practical.
2. Validate incoming JSON payloads at the backend boundary before using them.
3. Do not trust client-provided date display strings for booking decisions.
4. Compare dates as instants, not by string prefixes or calendar-date fragments.
5. Store `createdAt` and slot start times as real dates, not timezone-stripped strings.
6. Use a unique index on `bookings.slotId` when each slot can have only one active booking.
7. If future requirements allow slot capacity greater than `1`, use a capacity-aware atomic strategy instead of a simple unique `slotId`.
8. Tests should cover concurrent booking attempts, past-slot rejection, available-slot filtering, and timezone-safe formatting.
9. Keep API responses explicit enough for the frontend to render confirmations without recalculating business-critical time semantics.
10. Any implementation must preserve the behavior documented in `prompt.md` unless the file is intentionally updated first.
