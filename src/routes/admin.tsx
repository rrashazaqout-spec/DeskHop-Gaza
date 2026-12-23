import { createFileRoute } from '@tanstack/react-router';
import { useState } from 'react';
import { useDeskHop } from '@/lib/deskhop-store';
import { regionName, venueName, type Venue } from '@/lib/deskhop-data';
import { bookingStatus } from '@/lib/deskhop-booking';
import { pageHead, type TextKey } from '@/lib/deskhop-i18n';
import { Choice, Status } from '@/components/deskhop/shared';
import { BookingRow } from '@/components/deskhop/bookings';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';

export const Route = createFileRoute('/admin')({ head: () => pageHead('Demo admin'), component: AdminPage });

function AdminPage() {
  const { ready } = useDeskHop();
  return ready ? <Admin /> : <main className="page-main container" />;
}

function Admin() {
  const { t, lang, venues, bookings, profile } = useDeskHop();
  const [tab, setTab] = useState<'bookings' | 'venues' | 'users'>('bookings');
  const [status, setStatus] = useState('all');
  const [editing, setEditing] = useState<Venue | null>(null);
  const count = (s: string) => bookings.filter(b => bookingStatus(b) === s).length;
  const shown = [...bookings].reverse().filter(b => status === 'all' || bookingStatus(b) === status);
  return <main className="page-main container">
    <div className="page-heading"><h1>{t('adminTitle')}</h1><p>{t('adminText')}</p></div>
    <div className="stats-grid admin-stats">
      <div className="stat"><span>{t('venues')}</span><strong>{venues.length}</strong></div>
      <div className="stat"><span>{t('totalBookings')}</span><strong>{bookings.length}</strong></div>
      <div className="stat"><span>{t('upcoming')}</span><strong>{count('active')}</strong></div>
      <div className="stat"><span>{t('cancelled')}</span><strong>{count('cancelled')}</strong></div>
    </div>
    <div className="tab-links">{(['bookings', 'venues', 'users'] as const).map(k => <button key={k} className={`btn ${tab === k ? 'primary' : 'outline'}`} onClick={() => setTab(k)}>{t(k)}</button>)}</div>
    {tab === 'bookings' && <>
      <Choice label={t('status')} value={status} onChange={setStatus} options={['all', 'active', 'cancelled', 'completed'].map(v => ({ value: v, label: t(v === 'all' ? 'allStatus' : v as TextKey) }))} />
      <div className="booking-list">{shown.length ? shown.map(b => <BookingRow key={b.id} booking={b} />) : <p>{t('noBookings')}</p>}</div>
    </>}
    {tab === 'venues' && <div className="table-wrap"><table className="data-table">
      <thead><tr><th>{t('venues')}</th><th>{t('region')}</th><th>{t('status')}</th><th>{t('capacity')}</th><th /></tr></thead>
      <tbody>{venues.map(v => <tr key={v.id}><td><strong>{venueName(v, lang)}</strong></td><td>{regionName(v.region, lang)}</td><td><Status venue={v} /></td><td>{v.capacity ?? t('unknown')}</td><td><button className="btn outline" onClick={() => setEditing(v)}>{t('edit')}</button></td></tr>)}</tbody>
    </table></div>}
    {tab === 'users' && <div className="surface"><h2>{profile || t('demoUser')}</h2><p>{t('noUsers')}</p><p>{t('totalBookings')}: {bookings.length}</p></div>}
    <Dialog open={!!editing} onOpenChange={open => { if (!open) setEditing(null); }}>
      <DialogContent className="admin-editor" dir={lang === 'ar' ? 'rtl' : 'ltr'}>
        <DialogHeader><DialogTitle>{t('editVenue')}</DialogTitle><DialogDescription>{t('adminEditNotice')}</DialogDescription></DialogHeader>
        {editing && <VenueEditor key={editing.id} venue={editing} done={() => setEditing(null)} />}
      </DialogContent>
    </Dialog>
  </main>;
}

const num = (s: string) => s.trim() === '' ? null : Number(s);

function VenueEditor({ venue, done }: { venue: Venue; done: () => void }) {
  const { t, saveVenue } = useDeskHop();
  const locked = venue.id === 'z2h-nuseirat';
  const [f, setF] = useState({ name: venue.name, nameAr: venue.nameAr, address: venue.address, addressAr: venue.addressAr, description: venue.description, descriptionAr: venue.descriptionAr, capacity: String(venue.capacity ?? ''), open: String(venue.open ?? ''), close: String(venue.close ?? ''), phone: String(venue.prices.phone ?? ''), laptop: String(venue.prices.laptop ?? '') });
  const [verified, setVerified] = useState(venue.verified);
  const [invalid, setInvalid] = useState(false);
  const field = (key: keyof typeof f, label: TextKey, props: { type?: string; disabled?: boolean; wide?: boolean } = {}) =>
    <label className={`field ${props.wide ? 'wide' : ''}`}><span>{t(label)}</span><input type={props.type ?? 'text'} disabled={props.disabled} value={f[key]} onChange={e => setF({ ...f, [key]: e.target.value })} /></label>;
  const save = () => {
    const capacity = num(f.capacity), open = num(f.open), close = num(f.close), phone = num(f.phone), laptop = num(f.laptop);
    const int = (n: number | null, min: number, max: number) => n === null || (Number.isInteger(n) && n >= min && n <= max);
    const price = (n: number | null) => n === null || (Number.isFinite(n) && n > 0);
    if (!f.name.trim() || !f.nameAr.trim() || !int(capacity, 1, 100) || !int(open, 0, 23) || !int(close, 1, 24) || !price(phone) || !price(laptop) || (open !== null && close !== null && open >= close)) { setInvalid(true); return; }
    const ok = saveVenue({ ...venue, name: f.name.trim(), nameAr: f.nameAr.trim(), address: f.address, addressAr: f.addressAr, description: f.description, descriptionAr: f.descriptionAr, capacity, open, close, prices: { ...(phone !== null ? { phone } : {}), ...(laptop !== null ? { laptop } : {}) }, verified, adminDemo: locked ? venue.adminDemo : true });
    if (ok) done();
  };
  return <form onSubmit={e => { e.preventDefault(); save(); }} noValidate>
    <div className="form-grid">
      {field('name', 'name')}{field('nameAr', 'arabicName')}
      {field('address', 'addressEn')}{field('addressAr', 'addressArabic')}
      {field('description', 'descriptionEn', { wide: true })}{field('descriptionAr', 'descriptionArabic', { wide: true })}
      {field('capacity', 'demoCapacity', { type: 'number' })}
      {field('open', 'demoOpen', { type: 'number' })}{field('close', 'demoClose', { type: 'number' })}
      {field('phone', 'phonePrice', { type: 'number', disabled: locked })}{field('laptop', 'laptopPrice', { type: 'number', disabled: locked })}
      <label className="check-label wide"><input type="checkbox" checked={verified} disabled={locked} onChange={e => setVerified(e.target.checked)} />{t('verified')}</label>
    </div>
    {invalid && <p className="error-line" role="alert">{t('invalidEdit')}</p>}
    <button className="btn primary full" type="submit">{t('saveChanges')}</button>
  </form>;
}
