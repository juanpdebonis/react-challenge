import { useState } from "react";
import { createBooking } from "../api/bookings.api";
import { ApiClientError } from "../api/http";
import { formatAppointmentTime } from "../time/formatAppointmentTime";
import type { Slot } from "../types";

type BookingMessage = {
  kind: "ok" | "err";
  text: string;
};

type BookingFields = {
  name: string;
  email: string;
  phone: string;
};

type UseBookingFormInput = {
  refreshSlots: () => Promise<void>;
  setSlots: React.Dispatch<React.SetStateAction<Slot[]>>;
};

export function useBookingForm({ refreshSlots, setSlots }: UseBookingFormInput) {
  const [selected, setSelected] = useState<Slot | null>(null);
  const [pendingSlotId, setPendingSlotId] = useState<string | null>(null);
  const [fields, setFields] = useState<BookingFields>({
    name: "",
    email: "",
    phone: "",
  });
  const [message, setMessage] = useState<BookingMessage | null>(null);

  function updateField(field: keyof BookingFields, value: string) {
    setFields((current) => ({ ...current, [field]: value }));
  }

  async function submitBooking(event: React.FormEvent) {
    event.preventDefault();
    if (!selected) return;

    const selectedSlotId = selected.id;
    setPendingSlotId(selectedSlotId);
    setSlots((currentSlots) => markSlotTaken(currentSlots, selectedSlotId, true));

    try {
      const booking = await createBooking({
        slotId: selectedSlotId,
        customerName: fields.name,
        customerEmail: fields.email,
        customerPhone: fields.phone,
      });

      setMessage({
        kind: "ok",
        text: `Booked. Confirmation ${booking.id} at ${formatAppointmentTime(
          booking.slot.startsAt,
          booking.officeTimeZone,
        )}.`,
      });
      setSelected(null);
      setFields({ name: "", email: "", phone: "" });
      await refreshSlots();
    } catch (error) {
      setSlots((currentSlots) => markSlotTaken(currentSlots, selectedSlotId, false));
      setMessage({ kind: "err", text: (error as Error).message });

      if (shouldRefreshAfterError(error)) {
        await refreshSlots();
      }
    } finally {
      setPendingSlotId(null);
    }
  }

  return {
    fields,
    message,
    pendingSlotId,
    selected,
    selectSlot: setSelected,
    submitBooking,
    updateField,
  };
}

function markSlotTaken(slots: Slot[], slotId: string, taken: boolean): Slot[] {
  return slots.map((slot) =>
    slot.id === slotId ? { ...slot, taken } : slot,
  );
}

function shouldRefreshAfterError(error: unknown): boolean {
  return (
    error instanceof ApiClientError &&
    (error.code === "SLOT_ALREADY_BOOKED" ||
      error.code === "SLOT_IN_PAST" ||
      error.code === "SLOT_NOT_FOUND")
  );
}
