"use client";

import { useOptimistic } from "react";
import { BookingsWithCabin } from "../_lib/types";
import ReservationCard from "./ReservationCard";
import { deleteBooking } from "../_lib/action";

export default function ReservationList({
  bookings,
}: {
  bookings: BookingsWithCabin[];
}) {
  const [optimisticBooking, setOptimisticBooking] = useOptimistic(
    bookings,
    (currBookings, bookingId: string) => {
      return currBookings.filter((b) => b.id !== bookingId);
    }
  );

  async function handleDelete(bookingId: string) {
    setOptimisticBooking(bookingId);
    await deleteBooking(bookingId);
  }

  return (
    <ul className="space-y-6">
      {optimisticBooking.map((booking) => (
        <ReservationCard
          booking={booking}
          key={booking.id}
          onDelete={handleDelete}
        />
      ))}
    </ul>
  );
}
