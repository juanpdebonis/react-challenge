import type { BookingResponse, CreateBookingRequest } from "../types";
import { ApiClientError, parseApiResponse } from "./http";

export async function createBooking(
  input: Required<CreateBookingRequest>,
): Promise<BookingResponse> {
  const response = await fetch("/api/bookings", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });

  const booking = await parseApiResponse<BookingResponse>(response);
  if (!booking.slot || !booking.officeTimeZone) {
    throw new ApiClientError(
      "The booking API returned an unexpected response. Check the /api routing configuration.",
    );
  }

  return booking;
}
