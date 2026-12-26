import { BRAND } from '../config/brand';
import type {
  BookingItemRecord,
  BookingRecord,
  BookingStatus,
  BookingWithItems,
  CreateBookingInput,
  LabTest,
} from '../types/catalog';
import { formatMrp } from './catalogService';

const CART_STORAGE_KEY = 'qpd_cart_v1';
const BOOKINGS_STORAGE_KEY = 'qpd_bookings_v1';
const BOOKING_ITEMS_STORAGE_KEY = 'qpd_booking_items_v1';

export const TIME_SLOTS = [
  '07:00 AM – 09:00 AM (Morning / Fasting)',
  '09:00 AM – 11:00 AM',
  '11:00 AM – 01:00 PM',
  '02:00 PM – 05:00 PM',
  '05:00 PM – 07:00 PM',
] as const;

export function getStoredCart(): LabTest[] {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const seen = new Set<string>();
    const deduped: LabTest[] = [];
    for (const item of parsed) {
      if (item && typeof item.code === 'string' && typeof item.name === 'string') {
        const key = item.code.toLowerCase();
        if (!seen.has(key)) {
          seen.add(key);
          deduped.push(item as LabTest);
        }
      }
    }
    return deduped;
  } catch {
    return [];
  }
}

export function saveStoredCart(items: LabTest[]): void {
  try {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
  } catch {
    // Ignore storage quota errors silently
  }
}

export function clearStoredCart(): void {
  try {
    localStorage.removeItem(CART_STORAGE_KEY);
  } catch {
    // Ignore storage errors silently
  }
}

export function calculateCartTotals(items: LabTest[]): {
  subtotal: number;
  estimatedTotal: number;
  hasUnpricedItems: boolean;
} {
  let subtotal = 0;
  let hasUnpricedItems = false;

  for (const item of items) {
    if (typeof item.mrp === 'number' && item.mrp > 0) {
      subtotal += item.mrp;
    } else {
      hasUnpricedItems = true;
    }
  }

  return {
    subtotal,
    estimatedTotal: subtotal,
    hasUnpricedItems,
  };
}

function readBookingsTable(): BookingRecord[] {
  try {
    const raw = localStorage.getItem(BOOKINGS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as BookingRecord[]) : [];
  } catch {
    return [];
  }
}

function writeBookingsTable(records: BookingRecord[]): void {
  localStorage.setItem(BOOKINGS_STORAGE_KEY, JSON.stringify(records));
}

function readBookingItemsTable(): BookingItemRecord[] {
  try {
    const raw = localStorage.getItem(BOOKING_ITEMS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as BookingItemRecord[]) : [];
  } catch {
    return [];
  }
}

function writeBookingItemsTable(records: BookingItemRecord[]): void {
  localStorage.setItem(BOOKING_ITEMS_STORAGE_KEY, JSON.stringify(records));
}

function generateUniqueBookingId(existingIds: Set<string>): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  const datePart = `${y}${m}${d}`;

  for (let attempt = 0; attempt < 25; attempt++) {
    const randomPart = String(Math.floor(1000 + Math.random() * 9000));
    const candidate = `QPD-${datePart}-${randomPart}`;
    if (!existingIds.has(candidate)) {
      return candidate;
    }
  }

  const fallbackSuffix =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID().slice(0, 6).toUpperCase()
      : String(Date.now()).slice(-6);
  return `QPD-${datePart}-${fallbackSuffix}`;
}

export function createBooking(
  input: CreateBookingInput,
  items: LabTest[]
): BookingWithItems {
  if (!items || items.length === 0) {
    throw new Error('Cannot create a booking with an empty cart.');
  }
  if (!input.priceDisclaimerAccepted) {
    throw new Error('Please confirm that displayed prices are subject to laboratory confirmation.');
  }

  const existingBookings = readBookingsTable();
  const existingItems = readBookingItemsTable();
  const existingIds = new Set(existingBookings.map((b) => b.id));

  const bookingId = generateUniqueBookingId(existingIds);
  const { subtotal, estimatedTotal, hasUnpricedItems } = calculateCartTotals(items);

  const parentBooking: BookingRecord = {
    id: bookingId,
    status: 'Pending Confirmation',
    createdAt: new Date().toISOString(),
    fullName: input.fullName.trim(),
    mobileNumber: input.mobileNumber.trim(),
    whatsappNumber: input.whatsappNumber.trim(),
    age: input.age,
    gender: input.gender,
    fullAddress: input.fullAddress.trim(),
    pincode: input.pincode.trim(),
    collectionType: input.collectionType,
    preferredDate: input.preferredDate,
    preferredTimeSlot: input.preferredTimeSlot,
    additionalInstructions: input.additionalInstructions.trim(),
    subtotal,
    estimatedTotal,
    hasUnpricedItems,
    priceDisclaimerAccepted: input.priceDisclaimerAccepted,
  };

  // Deduplicate test items defensively by testCode while preserving one-to-many rows
  const seenCodes = new Set<string>();
  const childItems: BookingItemRecord[] = [];
  items.forEach((test, idx) => {
    const codeKey = test.code.toLowerCase();
    if (seenCodes.has(codeKey)) return;
    seenCodes.add(codeKey);
    childItems.push({
      id: `${bookingId}-ITEM-${idx + 1}`,
      bookingId,
      testCode: test.code,
      serialNumber: test.serialNumber,
      testName: test.name,
      testCategory: test.category,
      price: typeof test.mrp === 'number' ? test.mrp : null,
    });
  });

  // Persist parent booking and child booking_items atomically with rollback
  const nextBookings = [parentBooking, ...existingBookings];
  const nextItems = [...existingItems, ...childItems];

  writeBookingsTable(nextBookings);
  try {
    writeBookingItemsTable(nextItems);
  } catch (err) {
    writeBookingsTable(existingBookings);
    throw err;
  }

  return {
    ...parentBooking,
    items: childItems,
  };
}

export function getBookingWithItems(bookingId: string): BookingWithItems | null {
  const bookings = readBookingsTable();
  const booking = bookings.find((b) => b.id === bookingId);
  if (!booking) return null;

  const items = readBookingItemsTable().filter((item) => item.bookingId === booking.id);
  return {
    ...booking,
    items,
  };
}

export function listBookingsWithItems(): BookingWithItems[] {
  const bookings = readBookingsTable();
  const allItems = readBookingItemsTable();

  const itemsByBooking = new Map<string, BookingItemRecord[]>();
  for (const item of allItems) {
    const list = itemsByBooking.get(item.bookingId);
    if (list) list.push(item);
    else itemsByBooking.set(item.bookingId, [item]);
  }

  return bookings.map((b) => ({
    ...b,
    items: itemsByBooking.get(b.id) || [],
  }));
}

export function updateBookingStatus(
  bookingId: string,
  status: BookingStatus
): BookingWithItems | null {
  const bookings = readBookingsTable();
  const idx = bookings.findIndex((b) => b.id === bookingId);
  if (idx < 0) return null;

  const updated: BookingRecord = {
    ...bookings[idx],
    status,
  };
  const next = [...bookings];
  next[idx] = updated;
  writeBookingsTable(next);

  const items = readBookingItemsTable().filter((item) => item.bookingId === bookingId);
  return {
    ...updated,
    items,
  };
}

export function buildBookingWhatsAppMessage(booking: BookingWithItems): string {
  const testLines = booking.items
    .map(
      (item, idx) =>
        `${idx + 1}. ${item.testName} (${item.testCode}) — ${formatMrp(item.price)}`
    )
    .join('\n');

  const lines = [
    `Hello ${BRAND.name},`,
    `Here are my *Multi-Test Booking Details*:`,
    ``,
    `*Booking ID:* ${booking.id}`,
    `*Status:* ${booking.status}`,
    ``,
    `*Patient Details:*`,
    `• Name: ${booking.fullName}`,
    `• Age / Gender: ${booking.age} yrs / ${booking.gender}`,
    `• Mobile: ${booking.mobileNumber}`,
    `• WhatsApp: ${booking.whatsappNumber}`,
    `• Address: ${booking.fullAddress}, Pincode: ${booking.pincode}`,
    ``,
    `*Collection Preferences:*`,
    `• Type: ${booking.collectionType}`,
    `• Preferred Date: ${booking.preferredDate}`,
    `• Preferred Time Slot: ${booking.preferredTimeSlot}`,
    booking.additionalInstructions
      ? `• Instructions: ${booking.additionalInstructions}`
      : null,
    ``,
    `*Selected Tests (${booking.items.length}):*`,
    testLines,
    ``,
    `*Estimated Catalogue Total:* ₹${booking.estimatedTotal.toLocaleString('en-IN')}${
      booking.hasUnpricedItems ? ' (+ unpriced items to be confirmed)' : ''
    }`,
    `_Note: Displayed prices are indicative catalogue MRP and subject to laboratory confirmation._`,
    ``,
    `Please confirm availability, final charges, and my collection schedule.`,
  ];

  return lines.filter((line) => line !== null).join('\n');
}
