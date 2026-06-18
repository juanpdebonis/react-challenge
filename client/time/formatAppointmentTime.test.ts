import assert from "node:assert/strict";
import { test } from "node:test";
import { formatAppointmentTime, formatSlot } from "./formatAppointmentTime";

test("formatSlot preserves timezone information from ISO input", () => {
  const formatted = formatSlot("2026-06-18T15:00:00.000Z", {
    timeZone: "UTC",
    timeZoneName: "short",
  });

  assert.match(formatted, /UTC|GMT/);
});

test("formatAppointmentTime can show office and user timezones", () => {
  const formatted = formatAppointmentTime(
    "2026-06-18T15:00:00.000Z",
    "America/Argentina/Buenos_Aires",
  );

  assert.match(formatted, /office time|GMT-3/);
});
