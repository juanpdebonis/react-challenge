import type { Slot } from "../../shared/types";
import { isMongoEnabled } from "../config";
import { slots } from "../data/in-memory-store";
import { slotsCollection, toSlot } from "../db/mongo";

export async function listSlots(): Promise<Slot[]> {
  if (isMongoEnabled()) {
    const documents = await slotsCollection().find().sort({ startsAt: 1 }).toArray();
    return documents.map(toSlot);
  }

  return [...slots];
}

export async function findSlotById(slotId: string): Promise<Slot | undefined> {
  if (isMongoEnabled()) {
    const document = await slotsCollection().findOne({ id: slotId });
    return document ? toSlot(document) : undefined;
  }

  return slots.find((slot) => slot.id === slotId);
}
