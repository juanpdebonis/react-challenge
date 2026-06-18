import type { SlotsResponse } from "../../shared/types";
import { listBookings } from "../repositories/bookings.repository";
import { listSlots } from "../repositories/slots.repository";
import { isFutureSlot } from "../time/slots-time";

export async function listAvailableSlots(now = new Date()): Promise<SlotsResponse> {
  const [allSlots, allBookings] = await Promise.all([listSlots(), listBookings()]);
  const taken = new Set(allBookings.map((booking) => booking.slotId));
  const slots = allSlots
    .filter((slot) => isFutureSlot(slot, now))
    .map((slot) => ({ ...slot, taken: taken.has(slot.id) }));

  return { slots };
}
