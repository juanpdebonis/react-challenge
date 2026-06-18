import { randomUUID } from "node:crypto";
import { MongoServerError } from "mongodb";
import type { Booking } from "../../shared/types";
import { isMongoEnabled } from "../config";
import { bookings } from "../data/in-memory-store";
import { bookingsCollection, toBooking } from "../db/mongo";

export class DuplicateSlotBookingError extends Error {
  constructor() {
    super("slot already booked");
  }
}

export async function listBookings(): Promise<Booking[]> {
  if (isMongoEnabled()) {
    const documents = await bookingsCollection().find().toArray();
    return documents.map(toBooking);
  }

  return [...bookings];
}

export async function findBookingById(bookingId: string): Promise<Booking | undefined> {
  if (isMongoEnabled()) {
    const document = await bookingsCollection().findOne({ id: bookingId });
    return document ? toBooking(document) : undefined;
  }

  return bookings.find((booking) => booking.id === bookingId);
}

export async function isSlotBooked(slotId: string): Promise<boolean> {
  if (isMongoEnabled()) {
    const count = await bookingsCollection().countDocuments({ slotId }, { limit: 1 });
    return count > 0;
  }

  return bookings.some((booking) => booking.slotId === slotId);
}

export async function createBooking(input: Omit<Booking, "id" | "createdAt">): Promise<Booking> {
  if (isMongoEnabled()) {
    const booking = {
      ...input,
      id: "b-" + randomUUID(),
      createdAt: new Date(),
    };

    try {
      await bookingsCollection().insertOne(booking);
    } catch (error) {
      if (isDuplicateKeyError(error)) {
        throw new DuplicateSlotBookingError();
      }
      throw error;
    }

    return toBooking(booking);
  }

  if (bookings.some((booking) => booking.slotId === input.slotId)) {
    throw new DuplicateSlotBookingError();
  }

  const booking: Booking = {
    ...input,
    id: "b" + (bookings.length + 1),
    createdAt: new Date().toISOString(),
  };
  bookings.push(booking);
  return booking;
}

function isDuplicateKeyError(error: unknown): boolean {
  return error instanceof MongoServerError && error.code === 11000;
}
