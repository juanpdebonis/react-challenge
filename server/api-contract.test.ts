import assert from "node:assert/strict";
import { after, before, beforeEach, test } from "node:test";
import type { Server } from "node:http";
import { app } from "./app";
import { resetInMemoryStoreForTests } from "./data/in-memory-store";
import type { BookingResponse, Slot, SlotsResponse } from "../shared/types";

let server: Server;
let baseUrl: string;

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
  resetInMemoryStoreForTests([
    {
      id: "future-contract",
      startsAt: new Date(Date.now() + 60 * 60 * 1000).toISOString(),
      durationMinutes: 60,
    },
  ]);
});

test("GET /api/slots matches the frontend slot contract", async () => {
  const response = await fetch(`${baseUrl}/api/slots`);
  assert.equal(response.status, 200);

  const body = (await response.json()) as SlotsResponse;
  assert.ok(Array.isArray(body.slots));

  const [slot] = body.slots;
  assertSlotShape(slot);
  assert.equal(typeof slot.taken, "boolean");
});

test("POST /api/bookings matches the frontend booking contract", async () => {
  const response = await fetch(`${baseUrl}/api/bookings`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      slotId: "future-contract",
      customerName: "Contract User",
      customerEmail: "contract@example.com",
      customerPhone: "+1 555 0100",
    }),
  });
  assert.equal(response.status, 201);

  const body = (await response.json()) as BookingResponse;
  assert.equal(typeof body.id, "string");
  assert.equal(body.slotId, "future-contract");
  assert.equal(typeof body.createdAt, "string");
  assert.equal(typeof body.officeTimeZone, "string");
  assertSlotShape(body.slot);
});

function assertSlotShape(slot: Slot | undefined) {
  assert.ok(slot);
  assert.equal(typeof slot.id, "string");
  assert.equal(typeof slot.startsAt, "string");
  assert.ok(Number.isFinite(new Date(slot.startsAt).getTime()));
  assert.equal(typeof slot.durationMinutes, "number");
}
