"use server";

import { revalidatePath } from "next/cache";
import { auth, signIn, signOut } from "./auth";
import supabase from "./supabase";
import { getBookings } from "./data-service";
import { redirect } from "next/navigation";

export async function singInAction() {
  await signIn("google", { redirectTo: "/account" });
}

export async function signOutAction() {
  await signOut({ redirectTo: "/" });
}

export async function updateProfileAction(formData: FormData) {
  const session = await auth();
  if (!session) throw new Error("You must be logged in");

  const nationalID = formData.get("nationalID") as string;
  const [nationality, countryFlag] = (
    formData.get("nationality") as string
  ).split("%");

  if (!/^[a-zA-Z0-9]{6,12}$/.test(nationalID))
    throw new Error("Please provide a valid national ID");

  const updateData = { nationality, countryFlag, nationalID };

  const { error } = await supabase
    .from("guests")
    .update(updateData)
    .eq("id", session.user.guestId);

  if (error) throw new Error("Guest could not be updated");

  revalidatePath("/account/profile");
}

export async function deleteBooking(bookingId: string) {
  const session = await auth();
  if (!session || !session.user.guestId)
    throw new Error("You must be logged in");

  const bookings = await getBookings(session.user.guestId);
  const booking = bookings.find((b) => b.id === bookingId);
  if (!booking) throw new Error("Booking not found");

  const { error } = await supabase
    .from("bookings")
    .delete()
    .eq("id", bookingId);

  if (error) throw new Error("Booking could not be deleted");

  revalidatePath("/account/reservations");
}

export async function updateReservationAction(formData: FormData) {
  const session = await auth();
  if (!session || !session.user.guestId)
    throw new Error("You must be logged in");

  const bookingId = formData.get("bookingId") as string;
  const bookings = await getBookings(session.user.guestId);
  const booking = bookings.find((b) => Number(b.id) === Number(bookingId));
  console.log(bookingId, booking);

  if (!booking) throw new Error("Booking not found");

  const numGuests = +(formData.get("numGuests") as string);
  const observations = formData.get("observations") as string;

  const { error } = await supabase
    .from("bookings")
    .update({ numGuests, observations })
    .eq("id", bookingId)
    .select()
    .single();

  if (error) {
    console.error(error);
    throw new Error("Booking could not be updated");
  }

  revalidatePath("/account/reservations/");
  revalidatePath(`/account/reservations/edit/${bookingId}`);
  redirect("/account/reservations/");
}

export async function createBooking(
  bookingData: {
    startDate: Date;
    endDate: Date;
    numNights: number;
    cabinPrice: number;
    cabinId: string;
  },
  formData: FormData
) {
  const session = await auth();
  if (!session) throw new Error("You must be logged in");

  const newBooking = {
    ...bookingData,
    guestId: session.user.guestId,
    numGuests: Number(formData.get("numGuests")),
    observations: formData.get("observations")!.slice(0, 1000),
    extrasPrice: 0,
    totalPrice: bookingData.cabinPrice,
    isPaid: false,
    hasBreakfast: false,
    status: "unconfirmed",
  };

  const { error } = await supabase.from("bookings").insert([newBooking]);

  if (error) throw new Error("Booking could not be created");

  revalidatePath(`/cabins/${bookingData.cabinId}`);

  redirect("/cabins/thankyou");
}
