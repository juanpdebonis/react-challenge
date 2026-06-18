# Appointment Booking Widget - Current Model Analysis

## Existing Stack

- Backend: Express with TypeScript.
- Frontend: React with TypeScript.
- Persistence today: in-memory arrays in `server/index.ts`.
- Target persistence: MongoDB, still to be designed.

## Current Backend Models

### Slot

Defined in `server/index.ts`.

```ts
type Slot = {
  id: string;
  startsAt: string;
  durationMinutes: number;
};
```

Current behavior:

- `id` is a generated string like `s1`, `s2`, etc.
- `startsAt` is intended to be an ISO datetime in UTC.
- `durationMinutes` is currently always `60`.
- Slots are generated in memory on server startup.
- `generateSlots()` creates 24 slots, one per hour, starting at today's `00:00:00.000Z`.
- There is no office timezone field.
- There is no explicit slot end time.
- There is no capacity field.
- Availability is derived from whether a booking exists with the same `slotId`.

### Booking

Defined in `server/index.ts`.

```ts
type Booking = {
  id: string;
  slotId: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  createdAt: string;
};
```

Current behavior:

- `id` is generated from the current in-memory booking count, like `b1`, `b2`, etc.
- `slotId` references a `Slot.id`.
- `customerEmail` is the only required customer field enforced by the backend besides `slotId`.
- `customerName` and `customerPhone` default to empty strings.
- `createdAt` is stored as `new Date().toISOString()`.
- There is no booking status, cancellation state, idempotency key, audit metadata, or timezone metadata.

## Current Client Models

Defined in `client/types.ts`.

### Slot

```ts
export type Slot = {
  id: string;
  startsAt: string;
  durationMinutes: number;
  taken: boolean;
};
```

Client-specific behavior:

- The client expects the backend to return slots with a `taken` boolean.
- `taken` is computed by `GET /api/slots`; it is not stored in the slot itself.
- The UI mutates `selected.taken = true` optimistically before the booking request completes.

### Booking

```ts
export type Booking = {
  id: string;
  slotId: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  createdAt: string;
};
```

This mirrors the backend booking response.

## Existing API Surface

### `GET /api/slots`

Returns:

```ts
{
  slots: Array<Slot & { taken: boolean }>
}
```

Current implementation details:

- Builds `taken` from all existing bookings.
- Attempts to filter out past slots using `new Date().toISOString().slice(0, 10)`.
- The current filter compares a full ISO datetime string to a date-only prefix, which is not a rigorous past-time check.

### `POST /api/bookings`

Input:

```ts
{
  slotId: string;
  customerName?: string;
  customerEmail: string;
  customerPhone?: string;
}
```

Returns a `Booking` on success.

Current implementation details:

- Validates only `slotId` and `customerEmail`.
- Finds the slot by `slotId`.
- Checks whether any existing booking already has that `slotId`.
- Simulates database latency with `setTimeout(..., 200)`.
- Inserts into the in-memory `bookings` array after the delay.
- Because the availability check and insert are not atomic, concurrent requests can double-book the same slot.
- It does not reject booking a slot whose `startsAt` is already in the past.

### `GET /api/bookings/:id`

Returns a booking by id or `404`.

## Date and Time Handling Observed

- Backend stores `Slot.startsAt` and `Booking.createdAt` as ISO strings.
- Slot generation uses UTC midnight for the current UTC date.
- The UI displays slot times through `formatSlot()`.
- `formatSlot()` currently does:

```ts
const d = new Date(startsAtIso.slice(0, 19));
return d.toLocaleString();
```

Issues with this approach:

- Removing the trailing timezone information from the ISO string causes the browser to interpret the value as local time.
- Users outside the office timezone can see a different confirmation time than intended.
- The system has no explicit office timezone, so it cannot consistently express "office appointment time" versus "user local display time".

## Business Rules To Define

These are the rules that should be made explicit before redesigning the backend and MongoDB schema:

1. A slot has one canonical start instant.
2. A slot start instant must be stored in an unambiguous format, preferably as a MongoDB `Date` representing UTC.
3. A slot must not be bookable if its start time is in the past relative to server time.
4. Available slots must exclude past slots, not just slots from earlier calendar dates.
5. A slot should not be double-booked.
6. Booking creation must enforce uniqueness atomically at the database level, not only with an application-level pre-check.
7. The office timezone must be explicitly defined if appointment times are meant to be scheduled and confirmed in office-local time.
8. API responses should be explicit about whether a displayed time is UTC, office-local, or user-local.
9. Booking confirmation should use the booked slot's canonical start time, not a client-mutated or timezone-stripped value.
10. Booking IDs and slot IDs should be stable database identifiers when moving to MongoDB.

## Constraints To Consider For MongoDB

- Store `slots.startsAt` as `Date`.
- Store `bookings.createdAt` as `Date`.
- Add a unique index on `bookings.slotId` if each slot has capacity `1`.
- If slots may have capacity greater than `1`, use a different atomic capacity strategy instead of a simple unique `slotId`.
- Validate `slot.startsAt > now` inside the booking transaction or atomic write path.
- Avoid relying on client-side disabled buttons or optimistic UI state as a booking constraint.
- Consider an idempotency key for retries so duplicate client submissions do not create confusing duplicate attempts.
