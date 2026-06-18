# Persistence Implementation Spec

## Responsibility

Define MongoDB persistence for slots and bookings, including schemas, indexes, atomic booking behavior, and persistence tests.

This spec must be implemented with `AGENTS.md` and `prompt.md` as context.

## Scope

- MongoDB connection lifecycle.
- Slot and booking collection design.
- Date storage.
- Uniqueness and concurrency constraints.
- Repository or service persistence boundaries.
- Persistence integration tests.

## Tasks

1. Add MongoDB connection configuration and startup lifecycle handling.
2. Define a `slots` collection schema/model with `startsAt`, `durationMinutes`, and any required timezone or capacity fields.
3. Define a `bookings` collection schema/model with `slotId`, customer fields, `createdAt`, and booking status if cancellations are introduced.
4. Store `startsAt` and `createdAt` as MongoDB `Date` values.
5. Add a unique index on `bookings.slotId` for capacity-1 slots.
6. Implement an atomic booking creation path that prevents double booking under concurrent requests.
7. Ensure the booking write path checks that the referenced slot exists and is not in the past.
8. Add seed or migration logic for initial slots if generated slots are still needed.
9. Add repository or service functions so routes do not directly own persistence details.
10. Add persistence-level tests or integration tests for unique index conflicts and past-slot rejection.
11. Update `README.md` with MongoDB setup and run instructions once persistence is introduced.

## Acceptance Criteria

1. Slots are persisted in MongoDB with canonical `Date` start times.
2. Bookings are persisted in MongoDB with canonical `Date` creation times.
3. Capacity-1 slots cannot have more than one active booking, even under concurrent requests.
4. The database enforces the no-double-booking rule with a unique index or equivalent atomic strategy.
5. Booking creation validates that the referenced slot exists and is still in the future.
6. Routes interact with persistence through a focused repository or service boundary.
7. Persistence tests cover unique index conflicts and past-slot rejection.
