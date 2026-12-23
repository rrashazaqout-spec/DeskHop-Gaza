import { describe, expect, it } from 'vitest';
import { initialVenues, canBook } from '@/lib/deskhop-data';
import { allocateBooking, type Booking, type BookingRequest } from '@/lib/deskhop-booking';

const z2h = initialVenues[0]!;
const now = new Date('2030-01-01T05:00:00Z');
const req: BookingRequest = { venueId: z2h.id, usage: 'phone', date: '2030-01-02', start: 10, duration: 2 };
const make = (r: BookingRequest, list: Booking[] = []) => allocateBooking(z2h, r, list, 'test', now);
const ok = (r: BookingRequest, list: Booking[] = []) => { const x = make(r, list); if ('error' in x) throw new Error(x.error); return x.booking; };

describe('booking rules', () => {
  it('prices phone and laptop', () => {
    expect(ok(req).total).toBe(6);
    expect(ok({ ...req, usage: 'laptop', duration: 5 }).total).toBe(20);
  });
  it('assigns different seats, fills up, and frees a cancelled seat', () => {
    const list: Booking[] = [];
    for (let i = 0; i < 10; i++) list.push(ok(req, list));
    expect(new Set(list.map(b => b.seatId)).size).toBe(10);
    expect(make({ ...req, start: 11 }, list)).toEqual({ error: 'noSpace' });
    expect(ok({ ...req, start: 12 }, list).seatId).toBe(list[0]!.seatId);
    list[3]!.status = 'cancelled';
    expect(ok(req, list).seatId).toBe(list[3]!.seatId);
  });
  it('rejects past, closed hours and unverified venues', () => {
    expect(make({ ...req, date: '2029-12-31' })).toEqual({ error: 'past' });
    expect(make({ ...req, start: 16 })).toEqual({ error: 'invalidTime' });
    expect(make({ ...req, start: 8 })).toEqual({ error: 'invalidTime' });
    expect(initialVenues.filter(canBook)).toHaveLength(1);
  });
});
