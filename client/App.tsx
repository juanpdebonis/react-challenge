import { BookingForm } from "./components/BookingForm";
import { BookingMessage } from "./components/BookingMessage";
import { SlotList } from "./components/SlotList";
import { useBookingForm } from "./hooks/useBookingForm";
import { useSlots } from "./hooks/useSlots";

export function App() {
  const {
    isLoading,
    loadError,
    refreshSlots,
    setSlots,
    slots,
  } = useSlots();
  const {
    fields,
    message,
    pendingSlotId,
    selected,
    selectSlot,
    submitBooking,
    updateField,
  } = useBookingForm({ refreshSlots, setSlots });

  return (
    <main className="app-shell">
      <section className="booking-panel">
        <header className="page-header">
          <div>
            <h1>Book a session</h1>
            <p>{isLoading ? "Loading slots..." : `${slots.length} slots available`}</p>
          </div>
          <button className="secondary-action" onClick={() => void refreshSlots()}>
            Refresh
          </button>
        </header>

        {loadError && <p className="message err">{loadError}</p>}

        <div className="booking-layout">
          <SlotList
            pendingSlotId={pendingSlotId}
            slots={slots}
            onSelectSlot={selectSlot}
          />

          <aside className="booking-side">
            {selected ? (
              <BookingForm
                email={fields.email}
                name={fields.name}
                pendingSlotId={pendingSlotId}
                phone={fields.phone}
                selected={selected}
                onChange={updateField}
                onSubmit={submitBooking}
              />
            ) : (
              <div className="empty-selection">
                <h2>Select a time</h2>
                <p>Choose an available slot to continue.</p>
              </div>
            )}

            <BookingMessage message={message} />
          </aside>
        </div>
      </section>
    </main>
  );
}
