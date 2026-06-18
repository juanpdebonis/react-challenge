import { MongoClient, type Collection, type Db } from "mongodb";
import type { Booking, Slot } from "../../shared/types";
import { isMongoEnabled, mongoDbName, mongoDbUri } from "../config";
import { seedDefaultSlots } from "../data/default-slots";

type SlotDocument = Omit<Slot, "startsAt"> & {
  startsAt: Date;
};

type BookingDocument = Omit<Booking, "createdAt"> & {
  createdAt: Date;
};

let client: MongoClient | undefined;
let db: Db | undefined;

export async function initializePersistence() {
  if (!isMongoEnabled()) {
    return;
  }

  client = new MongoClient(mongoDbUri!);
  await client.connect();
  db = client.db(mongoDbName);

  await Promise.all([
    slotsCollection().createIndex({ id: 1 }, { unique: true }),
    slotsCollection().createIndex({ startsAt: 1 }),
    bookingsCollection().createIndex({ id: 1 }, { unique: true }),
    bookingsCollection().createIndex({ slotId: 1 }, { unique: true }),
  ]);

  await seedSlotsIfEmpty();
}

export async function closePersistence() {
  await client?.close();
  client = undefined;
  db = undefined;
}

export function slotsCollection(): Collection<SlotDocument> {
  if (!db) {
    throw new Error("MongoDB is not initialized");
  }
  return db.collection<SlotDocument>("slots");
}

export function bookingsCollection(): Collection<BookingDocument> {
  if (!db) {
    throw new Error("MongoDB is not initialized");
  }
  return db.collection<BookingDocument>("bookings");
}

export function toSlot(document: SlotDocument): Slot {
  return {
    id: document.id,
    startsAt: document.startsAt.toISOString(),
    durationMinutes: document.durationMinutes,
  };
}

export function toBooking(document: BookingDocument): Booking {
  return {
    id: document.id,
    slotId: document.slotId,
    customerName: document.customerName,
    customerEmail: document.customerEmail,
    customerPhone: document.customerPhone,
    createdAt: document.createdAt.toISOString(),
  };
}

async function seedSlotsIfEmpty() {
  const count = await slotsCollection().countDocuments();
  if (count > 0) {
    return;
  }

  await slotsCollection().insertMany(
    seedDefaultSlots().map((slot) => ({
      ...slot,
      startsAt: new Date(slot.startsAt),
    })),
  );
}
