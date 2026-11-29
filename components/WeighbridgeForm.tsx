'use client';

import { useState } from 'react';
import { logWeighbridgeAndPayout } from '@/lib/actions';
import PendingButton from './PendingButton';
import type { AdminBooking } from '@/lib/types';

const FIELD_CLASS =
  'rounded-md border border-line-strong bg-surface px-3 py-2 text-sm text-ink placeholder:text-ink-faint focus:border-ink focus:outline-none';

const READ_ONLY_CLASS = `${FIELD_CLASS} bg-subtle text-ink-muted`;

// Choosing a booking already identifies the farmer and the mill, so those two
// are filled from the booking and locked; only the ticket's own figures are typed.
export default function WeighbridgeForm({ bookings }: { bookings: AdminBooking[] }) {
  const [bookingId, setBookingId] = useState('');
  const booking = bookings.find((b) => b.booking_id === bookingId) ?? null;

  return (
    <form action={logWeighbridgeAndPayout} className="grid grid-cols-1 gap-3 sm:grid-cols-3">
      <select
        name="booking_id"
        required
        value={bookingId}
        onChange={(event) => setBookingId(event.target.value)}
        className={`${FIELD_CLASS} sm:col-span-3`}
      >
        <option value="">Select farmer booking…</option>
        {bookings.map((b) => (
          <option key={b.booking_id} value={b.booking_id}>
            {b.booking_id} — {b.full_name} ({b.farmer_id}) → {b.factory_name} ({b.est_tonnage}T)
          </option>
        ))}
      </select>
      <input
        name="farmer_id"
        required
        readOnly
        value={booking?.farmer_id ?? ''}
        placeholder="Farmer ID (from booking)"
        className={READ_ONLY_CLASS}
      />
      <input
        name="factory_id"
        required
        readOnly
        value={booking?.factory_id ?? ''}
        placeholder="Factory ID (from booking)"
        className={READ_ONLY_CLASS}
      />
      <input name="ticket_no" required placeholder="Weighbridge ticket no." className={FIELD_CLASS} />
      <input
        name="factory_truck_plate"
        placeholder="Factory lorry plate (e.g. KDG 123A)"
        className={FIELD_CLASS}
      />
      <input
        name="gross_tonnes"
        type="number"
        step="0.001"
        inputMode="decimal"
        required
        placeholder="Gross weight (tonnes)"
        className={FIELD_CLASS}
      />
      <input
        name="tare_tonnes"
        type="number"
        step="0.001"
        inputMode="decimal"
        required
        placeholder="Tare weight (tonnes)"
        className={FIELD_CLASS}
      />
      <input
        name="trash_percent"
        type="number"
        step="0.1"
        inputMode="decimal"
        defaultValue="5"
        placeholder="Trash % (e.g. 5)"
        className={FIELD_CLASS}
      />
      {/* Seeded from the booking's factory price, but editable: the payout uses
          the price on the day of delivery, which can differ from the booking. */}
      <input
        key={bookingId}
        name="price_per_tonne_kes"
        type="number"
        inputMode="decimal"
        required
        defaultValue={booking?.price_per_tonne_kes ?? ''}
        placeholder="Factory price/tonne (KES)"
        className={FIELD_CLASS}
      />
      <input
        name="transport_kes"
        type="number"
        inputMode="decimal"
        required
        placeholder="Transport deducted (KES)"
        className={FIELD_CLASS}
      />
      <input
        name="harvesting_kes"
        type="number"
        inputMode="decimal"
        defaultValue="0"
        placeholder="Harvesting deducted (KES)"
        className={FIELD_CLASS}
      />
      <input
        name="input_loan_kes"
        type="number"
        inputMode="decimal"
        defaultValue="0"
        placeholder="Input loan deducted (KES)"
        className={FIELD_CLASS}
      />
      <input
        name="cess_levy_kes"
        type="number"
        inputMode="decimal"
        defaultValue="0"
        placeholder="Cess / levy (KES)"
        className={FIELD_CLASS}
      />
      <PendingButton
        pendingLabel="Recording ticket…"
        className="rounded-md bg-inverse px-4 py-2.5 text-sm font-medium text-inverse-ink hover:bg-inverse-hover sm:col-span-3"
      >
        Record weighbridge ticket &amp; publish farmer statement
      </PendingButton>
    </form>
  );
}
