import type {
  BookingResponse,
  CreateBookingRequest,
} from "../../shared/types";
import { officeTimeZone } from "../config";
import {
  slotAlreadyBooked,
  slotInPast,
  slotNotFound,
} from "../errors/api-error";
import {
  createBooking as createBookingRecord,
  DuplicateSlotBookingError,
  findBookingById,
  isSlotBooked,
} from "../repositories/bookings.repository";
import { findSlotById } from "../repositories/slots.repository";
import { isFutureSlot } from "../time/slots-time";
import { sendBookingConfirmationEmail } from "../notifications/booking-email.service";

export async function createBooking(input: CreateBookingRequest): Promise<BookingResponse> {
  const slot = await findSlotById(input.slotId);
  if (!slot) {
    throw slotNotFound();
  }

  if (!isFutureSlot(slot)) {
    throw slotInPast();
  }

  if (await isSlotBooked(input.slotId)) {
    throw slotAlreadyBooked();
  }

  let booking;
  try {
    booking = await createBookingRecord({
      slotId: input.slotId,
      customerName: input.customerName ?? "",
      customerEmail: input.customerEmail,
      customerPhone: input.customerPhone ?? "",
    });
  } catch (error) {
    if (error instanceof DuplicateSlotBookingError) {
      throw slotAlreadyBooked();
    }
    throw error;
  }

  const response = { ...booking, slot, officeTimeZone };
  await sendBookingConfirmationEmail(response);
  return response;
}

export async function getBooking(bookingId: string): Promise<BookingResponse | undefined> {
  const booking = await findBookingById(bookingId);
  if (!booking) {
    return undefined;
  }

  const slot = await findSlotById(booking.slotId);
  if (!slot) {
    return undefined;
  }

  return { ...booking, slot, officeTimeZone };
}
