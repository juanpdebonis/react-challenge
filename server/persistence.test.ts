import assert from "node:assert/strict";
import { beforeEach, test } from "node:test";
import type { Booking } from "../shared/types";
import { resetInMemoryStoreForTests } from "./data/in-memory-store";
import {
  createBooking,
  DuplicateSlotBookingError,
} from "./repositories/bookings.repository";

beforeEach(() => {
  resetInMemoryStoreForTests([
    {
      id: "future-1",
      startsAt: new Date(Date.now() + 60 * 60 * 1000).toISOString(),
      durationMinutes: 60,
    },
  ]);
});

test("booking repository rejects duplicate bookings for capacity-1 slots", async () => {
  const input: Omit<Booking, "id" | "createdAt"> = {
    slotId: "future-1",
    customerName: "Test User",
    customerEmail: "first@example.com",
    customerPhone: "+1 555 0100",
  };

  const first = await createBooking(input);
  assert.equal(first.slotId, "future-1");

  await assert.rejects(
    () =>
      createBooking({
        ...input,
        customerEmail: "second@example.com",
      }),
    DuplicateSlotBookingError,
  );
});
