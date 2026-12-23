import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { z } from 'zod';
import { initialVenues, enforceBranch, type Venue, type Lang } from './deskhop-data';
import { allocateBooking, type Booking, type BookingRequest } from './deskhop-booking';
import { text, type TextKey } from './deskhop-i18n';
const KEY = 'deskhop-v1';
const venueSchema = z.object({ id: z.string(), name: z.string(), nameAr: z.string(), region: z.enum(['nuseirat','deir','gaza','khan']), type: z.enum(['workspace','cafe','candidate']), verified: z.boolean(), address: z.string(), addressAr: z.string(), description: z.string(), descriptionAr: z.string(), facilities: z.array(z.string()), laptop: z.enum(['own','unknown']), prices: z.object({ phone: z.number().positive().optional(), laptop: z.number().positive().optional() }), capacity: z.number().int().min(1).max(100).nullable(), open: z.number().int().min(0).max(23).nullable(), close: z.number().int().min(1).max(24).nullable(), adminDemo: z.boolean() });
const bookingSchema = z.object({ venueId: z.string(), usage: z.enum(['phone','laptop']), date: z.string(), start: z.number().int(), duration: z.number().int(), id: z.string(), reference: z.string(), seatId: z.string(), total: z.number(), rate: z.number(), status: z.enum(['active','cancelled']), userName: z.string(), createdAt: z.string(), venueName: z.string(), venueNameAr: z.string() });
const storeSchema = z.object({ lang: z.enum(['en','ar']), venues: z.array(venueSchema), bookings: z.array(bookingSchema), favorites: z.array(z.string()), compare: z.array(z.string()).max(4), profile: z.string() });
interface Store { lang: Lang; venues: Venue[]; bookings: Booking[]; favorites: string[]; compare: string[]; profile: string }
function defaults(): Store { return { lang: 'en', venues: initialVenues, bookings: [], favorites: [], compare: [], profile: '' }; }
function read(): Store {
  const raw = localStorage.getItem(KEY);
  if (!raw) return defaults();
  const parsed = storeSchema.safeParse(JSON.parse(raw));
  if (!parsed.success) throw new Error('Invalid stored data');
  const data = parsed.data;
  const venues: Venue[] = data.venues.map(v => enforceBranch({ ...v, prices: { ...(v.prices.phone !== undefined ? { phone: v.prices.phone } : {}), ...(v.prices.laptop !== undefined ? { laptop: v.prices.laptop } : {}) } }));
  return { ...data, venues };
}
interface AppContext extends Store { ready: boolean; notice: string; t: (key: TextKey) => string; setLang: (lang: Lang) => void; toggleFavorite: (id: string) => void; toggleCompare: (id: string) => void; saveProfile: (name: string) => boolean; saveVenue: (v: Venue) => boolean; cancel: (id: string) => boolean; book: (r: BookingRequest) => Promise<{ id: string } | { error: TextKey }>; clearNotice: () => void }
const Context = createContext<AppContext | null>(null);
export function DeskHopProvider({ children }: { children: ReactNode }) {
  const [store, setStore] = useState<Store>(defaults); const [ready, setReady] = useState(false); const [notice, setNotice] = useState('');
  useEffect(() => {
    function sync() { try { setStore(read()); } catch { setNotice('storageError'); } }
    sync(); setReady(true);
    const onStorage = (e: StorageEvent) => { if (e.key === KEY) sync(); };
    window.addEventListener('storage', onStorage); window.addEventListener('focus', sync);
    return () => { window.removeEventListener('storage', onStorage); window.removeEventListener('focus', sync); };
  }, []);
  useEffect(() => { document.documentElement.lang = store.lang; document.documentElement.dir = store.lang === 'ar' ? 'rtl' : 'ltr'; }, [store.lang]);
  const update = (fn: (s: Store) => Store): boolean => {
    try { const next = fn(read()); localStorage.setItem(KEY, JSON.stringify(next)); setStore(next); setNotice(''); return true; }
    catch { setNotice('storageError'); return false; }
  };
  const book = async (request: BookingRequest): Promise<{ id: string } | { error: TextKey }> => {
    const allocate = (): { id: string } | { error: TextKey } => {
      try {
        const latest = read(); const venue = latest.venues.find(v => v.id === request.venueId);
        if (!venue) return { error: 'unavailable' };
        const result = allocateBooking(venue, request, latest.bookings, latest.profile || text(latest.lang, 'demoUser'));
        if ('error' in result) { setStore(latest); return result; }
        const next = { ...latest, bookings: [...latest.bookings, result.booking] };
        localStorage.setItem(KEY, JSON.stringify(next)); setStore(next); return { id: result.booking.id };
      } catch { return { error: 'storageError' }; }
    };
    return navigator.locks ? navigator.locks.request('deskhop-bookings', allocate) : allocate();
  };
  const value: AppContext = { ...store, ready, notice, t: key => text(store.lang, key), clearNotice: () => setNotice(''),
    setLang: lang => { update(s => ({ ...s, lang })); },
    toggleFavorite: id => { update(s => ({ ...s, favorites: s.favorites.includes(id) ? s.favorites.filter(f => f !== id) : [...s.favorites, id] })); },
    toggleCompare: id => { if (!store.compare.includes(id) && store.compare.length >= 4) { setNotice('compareLimit'); return; } update(s => ({ ...s, compare: s.compare.includes(id) ? s.compare.filter(f => f !== id) : [...s.compare, id].slice(0, 4) })); },
    saveProfile: profile => update(s => ({ ...s, profile: profile.trim() })),
    saveVenue: venue => update(s => ({ ...s, venues: s.venues.map(v => v.id === venue.id ? enforceBranch(venue) : v) })),
    cancel: id => update(s => ({ ...s, bookings: s.bookings.map(b => b.id === id ? { ...b, status: 'cancelled' } : b) })), book,
  };
  return <Context.Provider value={value}>{children}</Context.Provider>;
}
export function useDeskHop() { const ctx = useContext(Context); if (!ctx) throw new Error('DeskHop provider is missing'); return ctx; }
