import { eachDayOfInterval } from "date-fns";
import supabase from "./supabase";
import {
  Booking,
  BookingInfo,
  BookingInsert,
  BookingsWithCabin,
  BookingUpdate,
  Cabin,
  Guest,
  GuestInsert,
  GuestUpdate,
  Setting,
} from "./types";
import { notFound } from "next/navigation";

/////////////
// GET

export async function getCabin(id: string): Promise<Cabin> {
  const { data, error } = await supabase
    .from("cabins")
    .select("*")
    .eq("id", id)
    .single();

  // For testing
  // await new Promise((res) => setTimeout(res, 1000));

  if (error) {
    console.error(error);
    notFound();
  }

  return data as Cabin;
}

export async function getCabinPrice(
  id: string
): Promise<{ regularPrice: number; discount: number }> {
  const { data, error } = await supabase
    .from("cabins")
    .select("regularPrice, discount")
    .eq("id", id)
    .single();

  if (error) {
    console.error(error);
  }

  return data || { regularPrice: 0, discount: 0 };
}

export const getCabins: () => Promise<Partial<Cabin>[]> = async function () {
  const { data, error } = await supabase
    .from("cabins")
    .select("id, name, maxCapacity, regularPrice, discount, image")
    .order("name");

  if (error) {
    console.error(error);
    throw new Error("Cabins could not be loaded");
  }

  return data;
};

// Guests are uniquely identified by their email address
export async function getGuest(email: string): Promise<Guest> {
  const { data } = await supabase
    .from("guests")
    .select("*")
    .eq("email", email)
    .single();

  // No error here! We handle the possibility of no guest in the sign in callback
  return data;
}

export async function getBooking(id: string): Promise<Booking> {
  const { data, error } = await supabase
    .from("bookings")
    .select("*")
    .eq("id", id)
    .single();

  if (error) {
    console.error(error);
    throw new Error("Booking could not get loaded");
  }

  return data as Booking;
}

export async function getBookings(
  guestId: string
): Promise<BookingsWithCabin[]> {
  const { data, error } = await supabase
    .from("bookings")
    .select(
      `
      id, created_at, startDate, endDate, numNights, numGuests, totalPrice, guestId, cabinId,
      cabins(name, image)
    `
    )
    .eq("guestId", guestId)
    .order("startDate");

  if (error) {
    console.error(error);
    throw new Error("Bookings could not get loaded");
  }

  const mapped = (data ?? []).map((b: BookingInfo & { cabins: unknown }) => {
    const rawCabins = b?.cabins;
    const cabinObj: { name: string; image: string } = Array.isArray(rawCabins)
      ? rawCabins[0] ?? { name: "Unknown Cabin", image: "" }
      : rawCabins ?? { name: "Unknown Cabin", image: "" };

    return {
      ...b,
      cabins: cabinObj,
    };
  });

  return mapped as BookingsWithCabin[];
}

export async function getBookedDatesByCabinId(
  cabinId: string
): Promise<Date[]> {
  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);
  const todayStr = today.toISOString();

  // Getting all bookings
  const { data, error } = await supabase
    .from("bookings")
    .select("*")
    .eq("cabinId", cabinId)
    .or(`startDate.gte.${todayStr},status.eq.checked-in`);

  if (error) {
    console.error(error);
    throw new Error("Bookings could not get loaded");
  }

  // Converting to actual dates to be displayed in the date picker
  const bookedDates = data
    .map((booking: Booking) => {
      return eachDayOfInterval({
        start: new Date(booking.startDate),
        end: new Date(booking.endDate),
      });
    })
    .flat();

  return bookedDates;
}

export async function getSettings(): Promise<Setting> {
  const { data, error } = await supabase.from("settings").select("*").single();

  if (error) {
    console.error(error);
    throw new Error("Settings could not be loaded");
  }

  return data as Setting;
}

export async function getCountries(): Promise<
  { name: string; flag: string }[]
> {
  try {
    const res = await fetch(
      "https://restcountries.com/v2/all?fields=name,flag"
    );
    const countries = await res.json();
    return countries;
  } catch {
    throw new Error("Could not fetch countries");
  }
}

/////////////
// CREATE

export async function createGuest(newGuest: GuestInsert): Promise<Guest[]> {
  const { data, error } = await supabase
    .from("guests")
    .insert([newGuest])
    .select();

  if (error) {
    console.error(error);
    throw new Error("Guest could not be created");
  }

  return data as Guest[];
}

export async function createBooking(
  newBooking: BookingInsert
): Promise<Booking> {
  const { data, error } = await supabase
    .from("bookings")
    .insert([newBooking])
    // So that the newly created object gets returned!
    .select()
    .single();

  if (error) {
    console.error(error);
    throw new Error("Booking could not be created");
  }

  return data as Booking;
}

/////////////
// UPDATE

// The updatedFields is an object which should ONLY contain the updated data
export async function updateGuest(
  id: string,
  updatedFields: GuestUpdate
): Promise<Guest> {
  const { data, error } = await supabase
    .from("guests")
    .update(updatedFields)
    .eq("id", id)
    .select()
    .single();

  if (error) {
    console.error(error);
    throw new Error("Guest could not be updated");
  }
  return data as Guest;
}

export async function updateBooking(
  id: string,
  updatedFields: BookingUpdate
): Promise<Booking> {
  const { data, error } = await supabase
    .from("bookings")
    .update(updatedFields)
    .eq("id", id)
    .select()
    .single();

  if (error) {
    console.error(error);
    throw new Error("Booking could not be updated");
  }
  return data as Booking;
}
