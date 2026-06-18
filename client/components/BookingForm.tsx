import { formatSlot } from "../time/formatAppointmentTime";
import type { Slot } from "../types";

type BookingFormProps = {
  email: string;
  name: string;
  pendingSlotId: string | null;
  phone: string;
  selected: Slot;
  onChange: (field: "name" | "email" | "phone", value: string) => void;
  onSubmit: (event: React.FormEvent) => void;
};

export function BookingForm({
  email,
  name,
  pendingSlotId,
  phone,
  selected,
  onChange,
  onSubmit,
}: BookingFormProps) {
  const isSubmitting = pendingSlotId === selected.id;

  return (
    <form className="booking-form" onSubmit={onSubmit}>
      <div>
        <h2>Confirm {formatSlot(selected.startsAt)}</h2>
        <p className="form-subtitle">{selected.durationMinutes} minute session</p>
      </div>
      <label>
        Name
        <input
          autoComplete="name"
          value={name}
          onChange={(event) => onChange("name", event.target.value)}
        />
      </label>
      <label>
        Email
        <input
          autoComplete="email"
          required
          type="email"
          value={email}
          onChange={(event) => onChange("email", event.target.value)}
        />
      </label>
      <label>
        Phone
        <input
          autoComplete="tel"
          value={phone}
          onChange={(event) => onChange("phone", event.target.value)}
        />
      </label>
      <button className="primary-action" type="submit" disabled={isSubmitting}>
        {isSubmitting ? "Confirming..." : "Confirm booking"}
      </button>
    </form>
  );
}
