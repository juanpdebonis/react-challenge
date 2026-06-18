import type { Slot } from "../types";
import { SlotListItem } from "./SlotListItem";

type SlotListProps = {
  pendingSlotId: string | null;
  slots: Slot[];
  onSelectSlot: (slot: Slot) => void;
};

export function SlotList({ pendingSlotId, slots, onSelectSlot }: SlotListProps) {
  if (slots.length === 0) {
    return <p className="empty-state">No available slots.</p>;
  }

  return (
    <div className="slot-list" aria-label="Available appointment slots">
      {slots.map((slot) => (
        <SlotListItem
          key={slot.id}
          pendingSlotId={pendingSlotId}
          slot={slot}
          onSelectSlot={onSelectSlot}
        />
      ))}
    </div>
  );
}
