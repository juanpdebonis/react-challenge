import type { Booking, Slot } from "../../shared/types";
import { seedDefaultSlots } from "./default-slots";

export const slots: Slot[] = seedDefaultSlots();
export const bookings: Booking[] = [];

export function resetInMemoryStoreForTests(nextSlots = seedDefaultSlots()) {
  slots.splice(0, slots.length, ...nextSlots);
  bookings.splice(0, bookings.length);
}
