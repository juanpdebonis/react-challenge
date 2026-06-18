import type { Slot } from "../../shared/types";

export function seedDefaultSlots(): Slot[] {
  // 24 slots, one per hour starting today 00:00 UTC.
  const start = new Date();
  start.setUTCHours(0, 0, 0, 0);

  const out: Slot[] = [];
  for (let i = 0; i < 24; i++) {
    const dt = new Date(start.getTime() + i * 60 * 60 * 1000);
    out.push({
      id: "s" + (i + 1),
      startsAt: dt.toISOString(),
      durationMinutes: 60,
    });
  }

  return out;
}
