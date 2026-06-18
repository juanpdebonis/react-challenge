import { formatSlot } from "../time/formatAppointmentTime";
import type { Slot } from "../types";

type SlotListItemProps = {
  pendingSlotId: string | null;
  slot: Slot;
  onSelectSlot: (slot: Slot) => void;
};

export function SlotListItem({
  pendingSlotId,
  slot,
  onSelectSlot,
}: SlotListItemProps) {
  const isPending = pendingSlotId === slot.id;
  const isDisabled = slot.taken || isPending;

  return (
    <div className={"slot" + (slot.taken ? " taken" : "")}>
      <div className="slot-details">
        <span className="slot-time">{formatSlot(slot.startsAt)}</span>
        <span className="slot-duration">{slot.durationMinutes} min</span>
      </div>
      <button
        className="slot-action"
        disabled={isDisabled}
        onClick={() => onSelectSlot(slot)}
      >
        {isPending ? "Booking..." : slot.taken ? "Booked" : "Choose"}
      </button>
    </div>
  );
}
