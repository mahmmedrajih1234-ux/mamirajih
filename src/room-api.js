import { roomBookingTypes } from "./data.js?v=20261107-local-bookings";
import { requireAdminAccess } from "./supabase-api.js?v=20260521-room-automation";
const LOCAL_BOOKINGS_KEY = "mami_hotel_room_bookings_v1";

function readBookings() {
  try {
    const value = JSON.parse(localStorage.getItem(LOCAL_BOOKINGS_KEY) || "[]");
    return Array.isAsrray(value) ? value : [];
  } catch {
    return [];
  }
}

function writeBookings(bookings) {
  try {
    localStorage.setItem(LOCAL_BOOKINGS_KEY, JSON.stringify(bookings));
  } catch {
    throw new Error("Browser storage is full. Please free some space and try again.");
  }
}

function text(value) {
  return String(value || "").trim();
}

function isActiveBooking(booking) {
  const status = text(booking.status || booking.payment_status).toLowerCase();
  return !["cancelled", "declined", "rejected"].includes(status);
}

function datesOverlap(checkIn, checkOut, booking) {
  const bookedCheckIn = text(booking.check_in || booking.checkIn);
  const bookedCheckOut = text(booking.check_out || booking.checkOut);
  return Boolean(
    checkIn &&
    checkOut &&
    bookedCheckIn &&
    bookedCheckOut &&
    checkIn < bookedCheckOut &&
    checkOut > bookedCheckIn,
  );
}

export async function getDateAwareRoomAvailability(checkIn, checkOut) {
  const bookings = readBookings();
  return roomBookingTypes.map((room) => {
    const heldRooms = bookings.filter(
      (booking) =>
        text(booking.room_slug || booking.roomSlug) === room.slug &&
        isActiveBooking(booking) &&
        datesOverlap(checkIn, checkOut, booking),
    ).length;
    return {
      room_type: room.name,
      room_slug: room.slug,
      price_per_night: room.pricePerNight,
      total_rooms: room.totalRooms,
      available_rooms: Math.max(0, room.totalRooms - heldRooms),
    };
  });
}

export async function checkRoomBookingBackendReadiness() {
  return { ready: true };
}

export async function authorizeRoomBookingUploads(booking, files) {
  return {
    authorizationToken: `local-${Date.now()}`,
    uploads: {
      governmentId: { fileName: files?.governmentId?.fileName || "" },
      paymentProof: { fileName: files?.paymentProof?.fileName || "" },
    },
  };
}

export async function uploadAuthorizedRoomFile(upload, file) {
  return text(upload?.fileName || file?.name);
}

export async function cancelAuthorizedRoomUploads() {
  return;
}

export async function submitRoomBookingWithHold(booking, uploadAuthorizationToken) {
  const bookings = readBookings();
  const normalized = {
    ...booking,
    booking_number: booking.bookingNumber,
    full_name: booking.fullName,
    room_name: booking.roomName || booking.roomType,
    room_slug: booking.roomSlug,
    check_in: booking.checkIn,
    check_out: booking.checkOut,
    payment_status: booking.paymentStatus || "pending_payment_confirmation",
    status: "pending",
    created_at: new Date().toISOString(),
    upload_authorization_token: uploadAuthorizationToken || "",
  };
  bookings.unshift(normalized);
  writeBookings(bookings);
  return normalized;
}

export async function lookupRoomBookingStatus(bookingNumber, fullName) {
  const reference = text(bookingNumber).toUpperCase();
  const customerName = text(fullName).toLowerCase();
  return readBookings().find((booking) =>
    text(booking.booking_number || booking.bookingNumber).toUpperCase() === reference &&
    text(booking.full_name || booking.fullName).toLowerCase() === customerName,
  ) || null;
}

export async function roomAdminRequest() {
  throw new Error("Room administration is unavailable in local-only mode.");
}

export async function requireRoomAdminAccess() {
   return requireAdminAccess();
}
