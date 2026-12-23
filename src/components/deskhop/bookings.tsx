import { Link } from '@tanstack/react-router';
import { useDeskHop } from '@/lib/deskhop-store';
import { bookingStatus, hourLabel, type Booking } from '@/lib/deskhop-booking';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';

export function CancelButton({ booking }: { booking: Booking }) {
  const { t, lang, cancel } = useDeskHop();
  if (bookingStatus(booking) !== 'active') return null;
  return <AlertDialog>
    <AlertDialogTrigger className="cancel-action">{t('cancelBooking')}</AlertDialogTrigger>
    <AlertDialogContent dir={lang === 'ar' ? 'rtl' : 'ltr'}>
      <AlertDialogHeader><AlertDialogTitle>{t('cancelTitle')}</AlertDialogTitle><AlertDialogDescription>{t('cancelText')}</AlertDialogDescription></AlertDialogHeader>
      <AlertDialogFooter><AlertDialogCancel>{t('keepBooking')}</AlertDialogCancel><AlertDialogAction onClick={() => cancel(booking.id)}>{t('confirmCancel')}</AlertDialogAction></AlertDialogFooter>
    </AlertDialogContent>
  </AlertDialog>;
}

export function BookingRow({ booking: b }: { booking: Booking }) {
  const { t, lang } = useDeskHop();
  const status = bookingStatus(b);
  return <article className="booking-row">
    <div className="booking-row-header"><div><h3>{lang === 'ar' ? b.venueNameAr : b.venueName}</h3><span dir="ltr">{b.reference}</span></div><span className={`status ${status}`}>{t(status)}</span></div>
    <div className="booking-meta"><span dir="ltr">{b.date}</span><span dir="ltr">{hourLabel(b.start)}–{hourLabel(b.start + b.duration)}</span><span>{t(b.usage)}</span><span dir="ltr">{b.seatId}</span><span>{t('bookedBy')}: {b.userName}</span></div>
    <div className="booking-row-footer"><strong>{b.total} {t('nis')}</strong><div className="inline-items"><Link className="text-link" to="/booking/$id" params={{ id: b.id }}>{t('viewBooking')}</Link><CancelButton booking={b} /></div></div>
  </article>;
}
