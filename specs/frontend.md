# Frontend Implementation Spec

## Responsibility

Define the React client behavior, UI state management, timezone-safe display, and frontend-facing type updates for the appointment-booking widget.

This spec must be implemented with `AGENTS.md` and `prompt.md` as context.

Frontend implementation must also follow `specs/frontend-modularization.md` so `client/App.tsx` remains a composition layer instead of accumulating API calls, formatting rules, form state, and rendering details.

## Scope

- React state handling.
- API client types.
- Slot list rendering.
- Booking confirmation rendering.
- Timezone-safe date formatting.
- User-facing API error handling.

## Tasks

1. Stop mutating `selected.taken` directly in React state.
2. Replace optimistic slot mutation with immutable state updates that can recover on request failure.
3. Update confirmation rendering to use the backend booking response instead of the selected slot object.
4. Fix `formatSlot()` so it preserves timezone information from ISO datetimes.
5. Implement the chosen display contract for appointment times: office-local, user-local, or both.
6. Show clear API error messages when a slot is already booked or no longer bookable.
7. Refresh available slots after a successful booking.
8. Refresh available slots after a booking conflict or past-slot error.
9. Add frontend type coverage for the updated booking response shape.
10. Add focused tests for timezone-safe formatting if a frontend test setup is introduced.

## Acceptance Criteria

1. The UI does not mutate React state objects directly.
2. A failed booking request does not leave a slot permanently marked as booked in local UI state.
3. Confirmation messages use datetime data returned by the backend booking response.
4. Datetime formatting does not strip timezone information from ISO strings.
5. Users see clear messages for booking conflicts and past-slot errors.
6. The slot list refreshes after successful bookings and relevant booking failures.
