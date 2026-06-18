export type Slot = {
  id: string;
  // ISO datetime with timezone information.
  startsAt: string;
  durationMinutes: number;
};

export type SlotWithAvailability = Slot & {
  taken: boolean;
};

export type Booking = {
  id: string;
  slotId: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  createdAt: string;
};

export type BookingResponse = Booking & {
  slot: Slot;
  officeTimeZone: string;
};

export type CreateBookingRequest = {
  slotId: string;
  customerName?: string;
  customerEmail: string;
  customerPhone?: string;
};

export type SlotsResponse = {
  slots: SlotWithAvailability[];
};

export type ApiErrorResponse = {
  error: string;
  code:
    | "INVALID_REQUEST"
    | "SLOT_NOT_FOUND"
    | "SLOT_ALREADY_BOOKED"
    | "SLOT_IN_PAST";
};
