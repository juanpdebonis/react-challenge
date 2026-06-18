import assert from "node:assert/strict";
import { after, before, beforeEach, test } from "node:test";
import type { Server } from "node:http";
import { app } from "./app";
import { resetInMemoryStoreForTests } from "./data/in-memory-store";
import type {
  ApiErrorResponse,
  BookingResponse,
  Slot,
  SlotsResponse,
} from "../shared/types";

let server: Server;
let baseUrl: string;
let seededFutureSlot: Slot;

before(async () => {
  await new Promise<void>((resolve) => {
    server = app.listen(0, resolve);
  });

  const address = server.address();
  assert.ok(address && typeof address === "object");
  baseUrl = `http://127.0.0.1:${address.port}`;
});

after(async () => {
  await new Promise<void>((resolve, reject) => {
    server.close((error) => {
      if (error) reject(error);
      else resolve();
    });
  });
});

beforeEach(() => {
  seededFutureSlot = futureSlot("future-1", 60);
  resetInMemoryStoreForTests([
    seededFutureSlot,
    futureSlot("future-2", 120),
    pastSlot("past-1", 60),
  ]);
});

test("GET /api/slots returns future slots only", async () => {
  const r = await fetch(`${baseUrl}/api/slots`);
  assert.equal(r.status, 200);

  const body = (await r.json()) as SlotsResponse;
  assert.deepEqual(body.slots.map((slot) => slot.id), ["future-1", "future-2"]);
  assert.ok(body.slots.every((slot) => new Date(slot.startsAt).getTime() > Date.now()));
});

test("POST /api/bookings on a free slot returns 201 with canonical slot time", async () => {
  const r = await createBooking("future-1", "happy@example.com");

  assert.equal(r.status, 201);
  const booking = (await r.json()) as BookingResponse;
  assert.ok(booking.id);
  assert.equal(booking.slotId, "future-1");
  assert.equal(booking.slot.id, "future-1");
  assert.equal(booking.slot.startsAt, seededFutureSlot.startsAt);
  assert.equal(booking.officeTimeZone, "America/Argentina/Buenos_Aires");
});

test("POST /api/bookings returns 400 for invalid request payloads", async () => {
  const r = await fetch(`${baseUrl}/api/bookings`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ slotId: "", customerEmail: "" }),
  });

  assert.equal(r.status, 400);
  const body = (await r.json()) as ApiErrorResponse;
  assert.equal(body.code, "INVALID_REQUEST");
});

test("POST /api/bookings returns 404 for unknown slots", async () => {
  const r = await createBooking("missing-slot", "missing@example.com");

  assert.equal(r.status, 404);
  const body = (await r.json()) as ApiErrorResponse;
  assert.equal(body.code, "SLOT_NOT_FOUND");
});

test("POST /api/bookings rejects past slots", async () => {
  const r = await createBooking("past-1", "past@example.com");

  assert.equal(r.status, 400);
  const body = (await r.json()) as ApiErrorResponse;
  assert.equal(body.code, "SLOT_IN_PAST");
});

test("POST /api/bookings rejects a slot that is already booked", async () => {
  const first = await createBooking("future-1", "first@example.com");
  assert.equal(first.status, 201);

  const second = await createBooking("future-1", "second@example.com");
  assert.equal(second.status, 409);
  const body = (await second.json()) as ApiErrorResponse;
  assert.equal(body.code, "SLOT_ALREADY_BOOKED");
});

test("POST /api/bookings allows only one concurrent booking for a slot", async () => {
  const [first, second] = await Promise.all([
    createBooking("future-1", "first@example.com"),
    createBooking("future-1", "second@example.com"),
  ]);

  const statuses = [first.status, second.status].sort();
  assert.deepEqual(statuses, [201, 409]);
});

async function createBooking(slotId: string, customerEmail: string) {
  return fetch(`${baseUrl}/api/bookings`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      slotId,
      customerName: "Test User",
      customerEmail,
      customerPhone: "+1 555 0100",
    }),
  });
}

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
