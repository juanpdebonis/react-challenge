# Booking widget

Small appointment-booking widget. Express + React, TypeScript end-to-end.

## Run

```bash
npm install
npm run dev:server    # in one terminal — starts the API on :3000
npm run dev:client    # in another — starts the React app on :5173 (proxies /api -> :3000)
```

Open http://localhost:5173

## Backend workflow

The backend is scaffolded so `server/index.ts` stays as a thin process entrypoint. It imports the Express app and starts listening on `PORT` or `3000`.

Backend request flow:

1. `server/index.ts` starts the HTTP server.
2. `server/app.ts` creates the Express app, installs `express.json()`, and registers route modules.
3. `server/routes/*.routes.ts` defines endpoint paths and delegates to controllers.
4. `server/controllers/*.controller.ts` translates HTTP requests into service calls and sends HTTP responses.
5. `server/validation/*` validates incoming JSON payloads before services receive them.
6. `server/services/*` owns booking business rules such as future-slot checks, duplicate booking checks, and response assembly.
7. `server/repositories/*` owns data reads and writes behind a persistence boundary.
8. `server/data/in-memory-store.ts` is the temporary in-memory store until MongoDB is introduced.
9. `server/time/*` owns date comparison helpers so slots are compared as instants.
10. `server/errors/*` centralizes API error codes and JSON error responses.

Current backend scaffold:

```txt
server/
  index.ts
  app.ts
  config.ts
  routes/
  controllers/
  services/
  repositories/
  validation/
  errors/
  time/
  data/
```

The booking workflow currently validates the payload, loads the slot, rejects past slots, rejects already-booked slots, creates the booking, and returns the booking with the canonical booked `slot` and configured `officeTimeZone`.

The repository layer can use either in-memory arrays or MongoDB behind the same boundary, so routes and controllers do not depend on the storage mechanism.

## Frontend workflow

The frontend follows the modular scaffold defined in `specs/frontend-modularization.md`.

Frontend request flow:

1. `client/main.tsx` mounts the React app.
2. `client/App.tsx` composes the page and delegates state and rendering.
3. `client/hooks/useSlots.ts` loads and refreshes available slots.
4. `client/hooks/useBookingForm.ts` owns selected slot state, pending state, immutable optimistic updates, rollback, and booking submission.
5. `client/api/*` owns HTTP calls and API error parsing.
6. `client/components/*` renders the slot list, slot rows, booking form, and booking messages.
7. `client/time/*` owns timezone-safe appointment formatting.

The UI refreshes slots after successful bookings and after conflict, missing-slot, or past-slot errors. Booking confirmation text is rendered from the backend booking response, not from stale client state.

Current frontend scaffold:

```txt
client/
  main.tsx
  App.tsx
  api/
  components/
  hooks/
  time/
  styles.css
  types.ts
```

## Persistence

The backend can run with either the temporary in-memory store or MongoDB.

- Without `MONGODB_URI`, repositories use `server/data/in-memory-store.ts`.
- With `MONGODB_URI`, repositories use MongoDB through `server/db/mongo.ts`.
- MongoDB startup creates indexes for `slots.id`, `bookings.id`, and the capacity-1 uniqueness rule on `bookings.slotId`.
- If the `slots` collection is empty, startup seeds the same default slots used by the in-memory store.
- API responses still serialize dates as ISO strings, while MongoDB stores `slots.startsAt` and `bookings.createdAt` as real `Date` values.

Persistence configuration:

```bash
MONGODB_URI=mongodb://localhost:27017
MONGODB_DB=booking_widget
OFFICE_TIME_ZONE=America/Argentina/Buenos_Aires
```

The repository boundary is the intended seam for replacing the temporary in-memory data with MongoDB behavior. Routes and controllers should not depend on MongoDB directly.

## Email notifications

Successful bookings send a confirmation email through the backend notification boundary in `server/notifications`.

The default provider is `console`, which logs the email payload and requires no external service:

```bash
EMAIL_PROVIDER=console
EMAIL_FROM=appointments@example.com
EMAIL_REPLY_TO=office@example.com
```

Email is sent only after booking creation succeeds. Duplicate booking conflicts, invalid requests, missing slots, and past-slot attempts do not send confirmation emails.

## Docker

Run the API with MongoDB:

```bash
npm run deploy
```

This starts:

- `api` on http://localhost:3000
- `mongo` on localhost:27017

The API container receives `MONGODB_URI=mongodb://mongo:27017`, so it uses MongoDB persistence instead of the in-memory store. The Docker image builds the React client and Express serves it from `client/dist`, so the app and `/api/*` endpoints are available from the same origin at http://localhost:3000.

For local development without Docker, keep using `npm run dev:server` and `npm run dev:client`. For deployment validation, use Docker Compose.

## API datetime contract

- Slot `startsAt` values are canonical ISO datetimes with timezone information.
- Booking `createdAt` values are canonical ISO datetimes with timezone information.
- Booking responses include the booked `slot` and `officeTimeZone`.
- The default office timezone is `America/Argentina/Buenos_Aires`.
- Backend booking decisions compare dates as instants and reject slots whose start time is not in the future.

## Test

```bash
npm test
```

The test script starts the Express app on ephemeral ports; a separate `npm run dev:server` process is not required for tests.

## Integration validation

Use the local validation script before integration work is considered complete:

```bash
npm run validate
docker compose config
```

Manual smoke path:

1. Start the containerized stack with `docker compose up --build`.
2. Open http://localhost:3000 and confirm the booking UI renders.
3. Call `GET http://localhost:3000/api/slots` and confirm future slots are returned.
4. Book one free slot from the UI or with `POST /api/bookings`.
5. Repeat the same booking request and confirm the API returns a conflict instead of creating a second booking.
6. Stop the stack with `docker compose down`.

## Specs

The `specs/` directory contains the implementation contracts used to evolve this project. Each file has one responsibility.

- `specs/backend.md`: Express API behavior, backend validation, date rules, and backend tests.
- `specs/backend-modularization.md`: backend scaffolding and separation between entrypoint, app, routes, controllers, services, repositories, validation, errors, time helpers, and data.
- `specs/frontend.md`: React behavior for immutable slot state, booking confirmation, error handling, refresh behavior, and timezone-safe display.
- `specs/frontend-modularization.md`: frontend scaffolding and separation between app composition, API clients, components, hooks, and time formatting.
- `specs/persistence.md`: MongoDB connection, schema shape, date storage, unique booking constraints, seeding, and repository boundaries.
- `specs/integration-validation.md`: validation across frontend, backend, MongoDB, Docker Compose, API contracts, and the original regression risks.
- `specs/email-booking-notification.md`: booking confirmation email behavior, provider abstraction, console provider, templates, and notification tests.

Implemented spec highlights:

- Backend modularization is implemented under `server/`.
- Frontend modularization is implemented under `client/`.
- MongoDB persistence is available when `MONGODB_URI` is set.
- Docker Compose is the deployment path and serves the built React app plus `/api/*` from `http://localhost:3000`.
- Booking confirmation emails use the console provider by default and are sent only after successful booking creation.
- Validation covers backend contracts, frontend time formatting, persistence duplicate protection, and booking email rules.

## What's known broken

Users are reporting three issues:

1. Sometimes the same time slot ends up double-booked (two confirmation emails for the same slot).
2. The list of available slots sometimes shows times that are clearly in the past.
3. The booking confirmation shows the wrong time for users in different timezones than the office.

There may be more. Find what you can.
