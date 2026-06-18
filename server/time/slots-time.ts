import type { Slot } from "../../shared/types";

export function isFutureSlot(slot: Slot, now = new Date()): boolean {
  return new Date(slot.startsAt).getTime() > now.getTime();
}
