import type { BookingResponse } from "../../shared/types";
import { createBookingConfirmationEmail } from "./booking-email.template";
import { getEmailProvider } from "./email-provider";

export async function sendBookingConfirmationEmail(booking: BookingResponse) {
  const email = createBookingConfirmationEmail(booking);

  try {
    return await getEmailProvider().send(email);
  } catch (error) {
    console.error("[email] failed to send booking confirmation", {
      bookingId: booking.id,
      error,
    });
    return undefined;
  }
}
