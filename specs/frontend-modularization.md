# Frontend Modularization Spec

## Responsibility

Define how the React frontend must be split into focused modules so `client/App.tsx` does not own API calls, formatting rules, form state, slot list rendering, and booking confirmation behavior at the same time.

This spec must be implemented with `AGENTS.md`, `prompt.md`, and `specs/frontend.md` as context.

## Scope

- Frontend file organization.
- API client boundaries.
- React component boundaries.
- Hooks for async workflow and local UI state.
- Date/time formatting modules.
- User-facing error rendering.
- Testability of frontend behavior.

## Non-Goals

- Do not change backend route behavior in this spec.
- Do not introduce MongoDB or persistence behavior in this spec.
- Do not redesign the visual UI beyond what is necessary to separate responsibilities.
- Do not add a global state library unless a later requirement justifies it.

## Target Structure

The frontend should move toward this structure:

```txt
client/
  main.tsx
  App.tsx
  api/
    bookings.api.ts
    slots.api.ts
    http.ts
  components/
    SlotList.tsx
    SlotListItem.tsx
    BookingForm.tsx
    BookingMessage.tsx
  hooks/
    useSlots.ts
    useBookingForm.ts
  time/
    formatAppointmentTime.ts
  types.ts
  index.html
```

## Module Responsibilities

### `client/main.tsx`

1. Mount the React app.
2. Avoid owning application state or booking workflow logic.

### `client/App.tsx`

1. Compose top-level frontend modules.
2. Keep page-level state minimal.
3. Avoid owning raw fetch calls, date formatting rules, and detailed form implementation.

### `client/api/*`

1. Own HTTP calls to backend endpoints.
2. Parse API error responses into useful frontend errors.
3. Return typed response shapes from `shared/types`.
4. Avoid React state handling.

### `client/components/*`

1. Render focused UI sections.
2. Receive data and callbacks through props.
3. Avoid direct `fetch` calls.
4. Avoid business-critical date parsing beyond invoking formatter helpers.

### `client/hooks/*`

1. Own reusable UI workflow state.
2. `useSlots` should load and refresh slot availability.
3. `useBookingForm` should coordinate selected slot, pending slot, form fields, submit, success, and rollback behavior.
4. Hooks may call API modules but should not contain low-level `fetch` details.

### `client/time/*`

1. Own timezone-safe formatting helpers.
2. Preserve timezone information from ISO datetimes.
3. Implement the display contract for office-local and user-local appointment times.
4. Keep formatting testable without rendering React.

### `client/types.ts`

1. Re-export shared API/domain types needed by the frontend.
2. Avoid redefining server response shapes manually.

## Sequential Refactor Tasks

1. Create `client/main.tsx` and move React mounting out of `client/App.tsx`.
2. Create `client/api/slots.api.ts` and move `fetchSlots()` into it.
3. Create `client/api/bookings.api.ts` and move `createBooking()` into it.
4. Create `client/api/http.ts` for shared fetch error handling.
5. Create `client/time/formatAppointmentTime.ts` and move `formatSlot()` plus `formatAppointmentTime()` into it.
6. Create `client/components/SlotList.tsx` and move slot list rendering into it.
7. Create `client/components/SlotListItem.tsx` for one slot row.
8. Create `client/components/BookingForm.tsx` and move booking form rendering into it.
9. Create `client/components/BookingMessage.tsx` and move success/error message rendering into it.
10. Create `client/hooks/useSlots.ts` for slot loading and refresh behavior.
11. Create `client/hooks/useBookingForm.ts` for booking submission, immutable optimistic state, rollback, and confirmation state.
12. Keep behavior equivalent after each step and run TypeScript/build checks after meaningful changes.

## Acceptance Criteria

1. `client/App.tsx` composes modules and does not contain raw fetch calls.
2. API calls are isolated under `client/api`.
3. Timezone formatting is isolated under `client/time`.
4. Slot list, booking form, and message rendering are separate components.
5. Booking workflow state is testable through hooks or small pure helpers.
6. Frontend modules continue to use shared response types.
7. Existing frontend behavior from `specs/frontend.md` tasks 1-5 remains intact.
8. The structure supports adding frontend tests without rendering the whole app for every behavior.
