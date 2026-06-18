import assert from "node:assert/strict";
import { beforeEach, test } from "node:test";
import type { Slot } from "../shared/types";
import { resetInMemoryStoreForTests } from "./data/in-memory-store";
import { ApiError } from "./errors/api-error";
import {
  getSentEmailsForTests,
  resetSentEmailsForTests,
} from "./notifications/email-provider";
import { createBooking } from "./services/bookings.service";

beforeEach(() => {
  resetInMemoryStoreForTests([
    futureSlot("future-email", 60),
    pastSlot("past-email", 60),
  ]);
  resetSentEmailsForTests();
});

test("successful booking sends exactly one confirmation email", async () => {
  const booking = await createBooking({
    slotId: "future-email",
    customerName: "Email User",
    customerEmail: "email@example.com",
    customerPhone: "+1 555 0100",
  });

  const emails = getSentEmailsForTests();
  assert.equal(emails.length, 1);
  assert.equal(emails[0].to, "email@example.com");
  assert.equal(emails[0].from, "appointments@example.com");
  assert.equal(emails[0].replyTo, "office@example.com");
  assert.match(emails[0].subject, new RegExp(booking.id));
  assert.match(emails[0].text, new RegExp(`Booking id: ${booking.id}`));
  assert.match(emails[0].text, /Slot id: future-email/);
  assert.match(emails[0].text, /Office timezone: America\/Argentina\/Buenos_Aires/);
  assert.match(emails[0].text, /Appointment time:/);
});

test("duplicate booking attempts do not send a second confirmation email", async () => {
  await createBooking({
    slotId: "future-email",
    customerName: "First User",
    customerEmail: "first@example.com",
    customerPhone: "+1 555 0100",
  });

  await assert.rejects(
    () =>
      createBooking({
        slotId: "future-email",
        customerName: "Second User",
        customerEmail: "second@example.com",
        customerPhone: "+1 555 0101",
      }),
    (error: unknown) =>
      error instanceof ApiError && error.code === "SLOT_ALREADY_BOOKED",
  );

  const emails = getSentEmailsForTests();
  assert.equal(emails.length, 1);
  assert.equal(emails[0].to, "first@example.com");
});

test("past-slot booking attempts do not send confirmation email", async () => {
  await assert.rejects(
    () =>
      createBooking({
        slotId: "past-email",
        customerName: "Past User",
        customerEmail: "past@example.com",
        customerPhone: "+1 555 0102",
      }),
    (error: unknown) =>
      error instanceof ApiError && error.code === "SLOT_IN_PAST",
  );

  assert.equal(getSentEmailsForTests().length, 0);
});

function futureSlot(id: string, minutesFromNow: number): Slot {
  return {
    id,
    startsAt: new Date(Date.now() + minutesFromNow * 60 * 1000).toISOString(),
    durationMinutes: 60,
  };
}

function pastSlot(id: string, minutesAgo: number): Slot {
  return {
    id,
    startsAt: new Date(Date.now() - minutesAgo * 60 * 1000).toISOString(),
    durationMinutes: 60,
  };
}
