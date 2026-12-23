import { createFileRoute, Link } from '@tanstack/react-router';
import { CircleCheck } from 'lucide-react';
import { useDeskHop } from '@/lib/deskhop-store';
import { bookingStatus, hourLabel } from '@/lib/deskhop-booking';
import { pageHead } from '@/lib/deskhop-i18n';
import { DemoNotice, EmptyState } from '@/components/deskhop/shared';
import { CancelButton } from '@/components/deskhop/bookings';

export const Route = createFileRoute('/booking/$id')({ head: () => pageHead('Booking details'), component: BookingDetails });

function BookingDetails() {
  const { id } = Route.useParams();
  const { t, lang, bookings, ready } = useDeskHop();
  if (!ready) return <main className="page-main container" />;
  const b = bookings.find(x => x.id === id);
  if (!b) return <main className="page-main container"><EmptyState title={t('notFound')} /></main>;
  const status = bookingStatus(b);
  return <main className="page-main container"><div className="confirmation-wrap">
    <div className="confirmation-heading">{status === 'active' && <CircleCheck />}<h1>{t(status === 'active' ? 'confirmed' : 'bookingDetails')}</h1>{status === 'active' && <p>{t('confirmedText')}</p>}</div>
    <div className="booking-reference">{t('reference')}<strong dir="ltr">{b.reference}</strong></div>
    <div className="surface">
      <span className={`status ${status}`}>{t(status)}</span>
      <dl className="summary-list">
        <div><dt>{t('venues')}</dt><dd>{lang === 'ar' ? b.venueNameAr : b.venueName}{b.venueId === 'z2h-nuseirat' && ` · ${t('branch')}`}</dd></div>
        <div><dt>{t('usage')}</dt><dd>{t(b.usage)}</dd></div>
        <div><dt>{t('date')}</dt><dd dir="ltr">{b.date}</dd></div>
        <div><dt>{t('start')}</dt><dd dir="ltr">{hourLabel(b.start)}</dd></div>
        <div><dt>{t('end')}</dt><dd dir="ltr">{hourLabel(b.start + b.duration)}</dd></div>
        <div><dt>{t('duration')}</dt><dd>{b.duration} {t(b.duration === 1 ? 'hourUnit' : 'hoursUnit')}</dd></div>
        <div><dt>{t('assignedSeat')}</dt><dd dir="ltr">{b.seatId}</dd></div>
        <div><dt>{t('hourly')}</dt><dd>{b.rate} {t('nis')}</dd></div>
      </dl>
      <div className="summary-total"><span>{t('total')}</span><strong>{b.total} <small>{t('nis')}</small></strong></div>
    </div>
    <div className="confirmation-actions"><Link className="btn primary" to="/dashboard">{t('viewBookings')}</Link><Link className="btn outline" to="/explore">{t('returnExplore')}</Link><CancelButton booking={b} /></div>
    <DemoNotice local />
  </div></main>;
}
