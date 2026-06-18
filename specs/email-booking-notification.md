# Booking Email Notification Spec

## Responsibility

Define how the system sends booking confirmation emails without mixing email concerns into routing, frontend rendering, or persistence schema design beyond the required notification state.

This spec must be implemented with `AGENTS.md`, `prompt.md`, `specs/backend.md`, `specs/persistence.md`, and `specs/integration-validation.md` as context.

## Scope

- Booking confirmation email behavior.
- Email provider abstraction.
- Email payload composition.
- Delivery error handling.
- Email-related configuration.
- Tests and integration validation for email sending.

## Non-Goals

- Do not implement marketing emails.
- Do not implement reminders or cancellation emails in this spec.
- Do not send email from the frontend.
- Do not make email delivery the source of truth for booking creation.
- Do not expose provider credentials to the client.

## Business Rules

1. A confirmation email should be sent after a booking is successfully created.
2. An email must not be sent when booking creation fails.
3. An email must not be sent for duplicate booking attempts that return conflict errors.
4. The email must use the canonical booked slot datetime returned by the backend.
5. The email must include the office-local appointment time.
6. If user-local time is available or derivable from request metadata in a later task, it may be included, but office-local time remains required.
7. Email delivery failure must not create a second booking.
8. Email delivery failure should be observable through logs or persisted notification state.
9. The backend must avoid sending duplicate confirmation emails for the same booking.

## Target Structure

Email code should be isolated from controllers and route handlers:

```txt
server/
  notifications/
    email-provider.ts
    booking-email.service.ts
    booking-email.template.ts
  config.ts
```

## Module Responsibilities

### `server/notifications/email-provider.ts`

1. Define the provider interface used by backend services.
2. Hide provider-specific APIs such as SMTP, SendGrid, Resend, SES, or console-only development output.
3. Return a delivery result with a provider message id when available.

### `server/notifications/booking-email.template.ts`

1. Own the subject and body composition for booking confirmation emails.
2. Use canonical booking and slot data from the backend response/service layer.
3. Format appointment time with explicit timezone information.
4. Avoid database writes and provider calls.

### `server/notifications/booking-email.service.ts`

1. Coordinate email payload creation and provider delivery.
2. Ensure only successful booking creation triggers email sending.
3. Ensure duplicate booking conflicts do not trigger email sending.
4. Handle provider errors according to the selected delivery strategy.

### `server/config.ts`

1. Define email provider configuration.
2. Keep provider credentials server-side only.
3. Support a safe development mode that logs email content instead of sending real email.

## Configuration

Expected environment variables:

```bash
EMAIL_PROVIDER=console
EMAIL_FROM=appointments@example.com
EMAIL_REPLY_TO=office@example.com
```

Provider-specific variables should be added only when a real provider is selected, for example:

```bash
SMTP_HOST=
SMTP_PORT=
SMTP_USER=
SMTP_PASSWORD=
```

## Sequential Implementation Tasks

1. Add email configuration to `server/config.ts`.
2. Define an `EmailProvider` interface.
3. Implement a console email provider for local development and tests.
4. Add `booking-email.template.ts` for subject and body generation.
5. Add `booking-email.service.ts` to send confirmation emails after booking creation.
6. Wire booking email sending into the booking service after the booking record is created.
7. Ensure booking conflicts and validation errors do not send emails.
8. Add tests proving one successful booking sends exactly one email.
9. Add tests proving duplicate booking attempts do not send a second email.
10. Add tests proving past-slot attempts do not send email.
11. Document email configuration in `README.md`.
12. Add Docker Compose environment variables for the default console provider.

## Delivery Strategy

Initial implementation should use a console provider:

1. It should not require network access.
2. It should be deterministic in tests.
3. It should make the email payload inspectable.
4. It should allow later replacement with SMTP or a transactional email provider.

Real provider implementation should be added later behind the same `EmailProvider` interface.

## Acceptance Criteria

1. A successful booking triggers one confirmation email.
2. Duplicate booking attempts do not trigger additional emails.
3. Past-slot booking attempts do not trigger emails.
4. Email content includes booking id, customer email, slot id, office-local appointment time, and office timezone.
5. Email sending logic is isolated under `server/notifications`.
6. Routes and controllers do not directly send email.
7. Tests can verify sent email payloads without calling an external provider.
8. Docker Compose can run with the default console email provider.
