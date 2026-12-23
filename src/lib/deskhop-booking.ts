import { canBook, type Venue, type Usage } from './deskhop-data';
export interface BookingRequest { venueId: string; usage: Usage; date: string; start: number; duration: number }
export interface Booking extends BookingRequest { id: string; reference: string; seatId: string; total: number; rate: number; status: 'active' | 'cancelled'; userName: string; createdAt: string; venueName: string; venueNameAr: string }
export type BookingError = 'past' | 'invalidTime' | 'invalidUsage' | 'unavailable' | 'noSpace';
export const DURATIONS = [1, 2, 3, 5];
export function gazaNow(now = new Date()): { date: string; hour: number } {
  const parts = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Gaza', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(now);
  const value = (key: Intl.DateTimeFormatPartTypes) => parts.find(p => p.type === key)?.value ?? '00';
  return { date: `${value('year')}-${value('month')}-${value('day')}`, hour: Number(value('hour')) + Number(value('minute')) / 60 };
}
export function bookingStatus(b: Booking, now = new Date()): 'active' | 'cancelled' | 'completed' {
  if (b.status === 'cancelled') return 'cancelled';
  const current = gazaNow(now);
  return b.date < current.date || (b.date === current.date && b.start + b.duration <= current.hour) ? 'completed' : 'active';
}
export function validateRequest(v: Venue, r: BookingRequest, now = new Date()): BookingError | null {
  if (!canBook(v) || v.id !== r.venueId) return 'unavailable';
  if (!(typeof v.prices[r.usage] === 'number' && (v.prices[r.usage] ?? 0) > 0)) return 'invalidUsage';
  if (!/^\d{4}-\d{2}-\d{2}$/.test(r.date) || Number.isNaN(Date.parse(r.date)) || new Date(`${r.date}T12:00:00Z`).toISOString().slice(0, 10) !== r.date) return 'past';
  const current = gazaNow(now);
  if (r.date < current.date || (r.date === current.date && r.start <= current.hour)) return 'past';
  if (!Number.isInteger(r.start) || !DURATIONS.includes(r.duration) || r.start < (v.open ?? 24) || r.start + r.duration > (v.close ?? 0)) return 'invalidTime';
  return null;
}
export function availableSeatIds(v: Venue, r: BookingRequest, bookings: Booking[], now = new Date()): string[] {
  if (validateRequest(v, r, now)) return [];
  const occupied = new Set(bookings.filter(b => b.venueId === v.id && b.date === r.date && bookingStatus(b, now) === 'active' && b.start < r.start + r.duration && b.start + b.duration > r.start).map(b => b.seatId));
  return Array.from({ length: v.capacity ?? 0 }, (_, i) => `${v.id}-S${String(i + 1).padStart(2, '0')}`).filter(id => !occupied.has(id));
}
export function allocateBooking(v: Venue, r: BookingRequest, bookings: Booking[], userName: string, now = new Date()): { booking: Booking } | { error: BookingError } {
  const error = validateRequest(v, r, now);
  if (error) return { error };
  const seatId = availableSeatIds(v, r, bookings, now)[0];
  if (!seatId) return { error: 'noSpace' };
  const id = crypto.randomUUID(); const rate = v.prices[r.usage] ?? 0;
  return { booking: { ...r, id, reference: `DH-${id.slice(0, 8).toUpperCase()}`, seatId, rate, total: rate * r.duration, status: 'active', userName, createdAt: now.toISOString(), venueName: v.name, venueNameAr: v.nameAr } };
}
export function eligibleStarts(v: Venue, date: string, duration: number, now = new Date()): number[] {
  const current = gazaNow(now);
  return Array.from({ length: Math.max(0, (v.close ?? 0) - (v.open ?? 0)) }, (_, i) => (v.open ?? 0) + i).filter(h => h + duration <= (v.close ?? 0) && date >= current.date && (date !== current.date || h > current.hour));
}
export const hourLabel = (hour: number) => `${String(hour).padStart(2, '0')}:00`;
