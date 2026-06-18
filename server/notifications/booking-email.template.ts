import type { BookingResponse } from "../../shared/types";
import { emailFrom, emailReplyTo } from "../config";

export function createBookingConfirmationEmail(booking: BookingResponse) {
  const appointmentTime = formatOfficeAppointmentTime(
    booking.slot.startsAt,
    booking.officeTimeZone,
  );

  return {
    to: booking.customerEmail,
    from: emailFrom,
    replyTo: emailReplyTo,
    subject: `Booking confirmation ${booking.id}`,
    text: [
      `Your booking is confirmed.`,
      ``,
      `Booking id: ${booking.id}`,
      `Slot id: ${booking.slot.id}`,
      `Appointment time: ${appointmentTime}`,
      `Office timezone: ${booking.officeTimeZone}`,
      ``,
      `Customer: ${booking.customerName || booking.customerEmail}`,
      `Email: ${booking.customerEmail}`,
    ].join("\n"),
  };
}

function formatOfficeAppointmentTime(startsAtIso: string, timeZone: string): string {
  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    timeZone,
    timeZoneName: "short",
  }).format(new Date(startsAtIso));
}
