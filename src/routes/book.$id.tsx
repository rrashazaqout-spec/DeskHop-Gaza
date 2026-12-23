import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { useState } from 'react';
import { Laptop, Smartphone } from 'lucide-react';
import { useDeskHop } from '@/lib/deskhop-store';
import { canBook, venueName, type Usage, type Venue } from '@/lib/deskhop-data';
import { availableSeatIds, eligibleStarts, gazaNow, hourLabel, DURATIONS, type BookingRequest } from '@/lib/deskhop-booking';
import { pageHead, type TextKey } from '@/lib/deskhop-i18n';
import { Choice, DemoNotice, EmptyState } from '@/components/deskhop/shared';

export const Route = createFileRoute('/book/$id')({ head: () => pageHead('Book a space'), component: BookPage });

function BookPage() {
  const { id } = Route.useParams();
  const { t, venues, ready } = useDeskHop();
  if (!ready) return <main className="page-main container" />;
  const venue = venues.find(v => v.id === id);
  if (!venue || !canBook(venue)) return <main className="page-main container"><EmptyState title={t('unavailable')} /></main>;
  return <BookingForm key={venue.id} venue={venue} />;
}

function firstBookableDate(venue: Venue) {
  const today = gazaNow().date;
  if (eligibleStarts(venue, today, 1).length) return today;
  return new Date(Date.parse(`${today}T12:00:00Z`) + 86400000).toISOString().slice(0, 10);
}

function BookingForm({ venue }: { venue: Venue }) {
  const { t, lang, venues, bookings, book } = useDeskHop();
  const navigate = useNavigate();
  const usages = (['phone', 'laptop'] as Usage[]).filter(u => venue.prices[u]);
  const [usage, setUsage] = useState<Usage>(usages[0] ?? 'phone');
  const [date, setDate] = useState(() => firstBookableDate(venue));
  const [start, setStart] = useState('');
  const [duration, setDuration] = useState('1');
  const [review, setReview] = useState(false);
  const [agree, setAgree] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<TextKey | ''>('');

  const hours = Number(duration);
  const starts = eligibleStarts(venue, date, hours);
  const selected = starts.includes(Number(start)) && start !== '' ? Number(start) : null;
  const request: BookingRequest | null = selected === null ? null : { venueId: venue.id, usage, date, start: selected, duration: hours };
  const seats = request ? availableSeatIds(venue, request, bookings).length : null;
  const rate = venue.prices[usage] ?? 0;
  const change = (fn: () => void) => { fn(); setReview(false); setAgree(false); setError(''); };

  const confirm = async () => {
    if (!request || busy) return;
    setBusy(true); setError('');
    const result = await book(request);
    setBusy(false);
    if ('error' in result) { setError(result.error); return; }
    void navigate({ to: '/booking/$id', params: { id: result.id } });
  };

  return <main className="page-main container">
    <div className="page-heading"><h1>{t('bookingTitle')}</h1><p>{t('bookingText')}</p></div>
    <div className="booking-layout">
      <section className="surface">
        <div className="form-grid">
          <div className="wide"><Choice label={t('venues')} value={venue.id} onChange={v => void navigate({ to: '/book/$id', params: { id: v } })} options={venues.filter(canBook).map(v => ({ value: v.id, label: venueName(v, lang) }))} /></div>
          <div className="wide"><h3>{t('usage')}</h3><div className="usage-options">{usages.map(u => <button type="button" key={u} aria-pressed={usage === u} className={`usage-option ${usage === u ? 'selected' : ''}`} onClick={() => change(() => setUsage(u))}>{u === 'phone' ? <Smartphone /> : <Laptop />}<strong>{t(u)}</strong><span>{venue.prices[u]} {t('nis')} {t('perHour')}</span></button>)}</div></div>
          <label className="field wide"><span>{t('date')}</span><input type="date" min={gazaNow().date} value={date} onChange={e => change(() => setDate(e.target.value))} /></label>
          <Choice label={t('duration')} value={duration} onChange={v => change(() => setDuration(v))} options={DURATIONS.map(d => ({ value: String(d), label: `${d} ${t(d === 1 ? 'hourUnit' : 'hoursUnit')}` }))} />
          <Choice label={t('start')} value={selected === null ? '' : String(selected)} onChange={v => change(() => setStart(v))} disabled={!starts.length} options={starts.map(h => ({ value: String(h), label: hourLabel(h) }))} />
        </div>
        {!starts.length && <p className="error-line">{t('noTimes')}</p>}
        {seats !== null && (seats > 0 ? <p className="availability-line">{seats} {t('availableSeats')}</p> : <p className="error-line">{t('noSpace')}</p>)}
        <p className="session-info">{t('autoSeat')}</p>
      </section>
      <aside>
        <div className="surface">
          <h2>{t('summary')}</h2>
          <dl className="summary-list">
            <div><dt>{t('venues')}</dt><dd>{venueName(venue, lang)}{venue.id === 'z2h-nuseirat' && ` · ${t('branch')}`}</dd></div>
            <div><dt>{t('usage')}</dt><dd>{t(usage)}</dd></div>
            <div><dt>{t('date')}</dt><dd dir="ltr">{date}</dd></div>
            <div><dt>{t('start')}</dt><dd dir="ltr">{selected === null ? '—' : hourLabel(selected)}</dd></div>
            <div><dt>{t('end')}</dt><dd dir="ltr">{selected === null ? '—' : hourLabel(selected + hours)}</dd></div>
            <div><dt>{t('duration')}</dt><dd>{hours} {t(hours === 1 ? 'hourUnit' : 'hoursUnit')}</dd></div>
            <div><dt>{t('hourly')}</dt><dd>{rate} {t('nis')}</dd></div>
          </dl>
          <div className="summary-total"><span>{t('total')}</span><strong data-testid="total">{rate * hours} <small>{t('nis')}</small></strong></div>
          {review && <label className="check-label"><input type="checkbox" checked={agree} onChange={e => setAgree(e.target.checked)} />{t('acknowledge')}</label>}
          {error && <p className="error-line" role="alert">{t(error)}</p>}
          {review
            ? <div className="review-actions"><button className="btn outline" onClick={() => setReview(false)}>{t('back')}</button><button className="btn primary" disabled={!agree || busy || !seats} onClick={() => void confirm()}>{t(busy ? 'confirming' : 'confirm')}</button></div>
            : <button className="btn primary full" disabled={!request || !seats} onClick={() => setReview(true)}>{t('review')}</button>}
        </div>
        <DemoNotice local />
      </aside>
    </div>
  </main>;
}
