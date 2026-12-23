import { createFileRoute } from '@tanstack/react-router';
import { useState } from 'react';
import { useDeskHop } from '@/lib/deskhop-store';
import { bookingStatus } from '@/lib/deskhop-booking';
import { pageHead } from '@/lib/deskhop-i18n';
import { DemoNotice, EmptyState, VenueCard } from '@/components/deskhop/shared';
import { BookingRow } from '@/components/deskhop/bookings';

export const Route = createFileRoute('/dashboard')({ head: () => pageHead('My bookings'), component: DashboardPage });

function DashboardPage() {
  const { ready } = useDeskHop();
  return ready ? <Dashboard /> : <main className="page-main container" />;
}

function Dashboard() {
  const { t, profile, saveProfile, bookings, venues, favorites } = useDeskHop();
  const [name, setName] = useState(profile);
  const [saved, setSaved] = useState(false);
  const favoriteVenues = venues.filter(v => favorites.includes(v.id));
  return <main className="page-main container">
    <div className="page-heading"><h1>{t('dashboardTitle')}</h1><p>{t('dashboardText')}</p></div>
    <div className="dashboard-grid">
      <form className="surface profile-card" onSubmit={e => { e.preventDefault(); setSaved(saveProfile(name)); }}>
        <div className="profile-avatar">{(profile || t('demoUser')).charAt(0)}</div>
        <h2>{t('profile')}</h2>
        <label className="field"><span>{t('profileName')}</span><input maxLength={60} value={name} onChange={e => { setName(e.target.value); setSaved(false); }} /></label>
        <button className="btn primary full" type="submit">{t('saveProfile')}</button>
        {saved && <p className="saved-line" role="status">{t('saved')}</p>}
      </form>
      <div>
        <div className="stats-grid">
          <div className="stat"><span>{t('upcoming')}</span><strong>{bookings.filter(b => bookingStatus(b) === 'active').length}</strong></div>
          <div className="stat"><span>{t('totalBookings')}</span><strong>{bookings.length}</strong></div>
          <div className="stat"><span>{t('favoriteCount')}</span><strong>{favoriteVenues.length}</strong></div>
        </div>
        <section className="detail-section"><h2>{t('myBookings')}</h2>
          {bookings.length ? <div className="booking-list">{[...bookings].reverse().map(b => <BookingRow key={b.id} booking={b} />)}</div> : <EmptyState title={t('noBookings')} description={t('noBookingsText')} />}
        </section>
        {favoriteVenues.length > 0 && <section className="detail-section"><h2>{t('favorites')}</h2><div className="venue-grid explore-cards">{favoriteVenues.map((v, i) => <VenueCard key={v.id} venue={v} index={i} />)}</div></section>}
        <DemoNotice local />
      </div>
    </div>
  </main>;
}
