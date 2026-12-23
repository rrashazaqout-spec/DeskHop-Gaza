import { createFileRoute } from '@tanstack/react-router';
import { useDeskHop } from '@/lib/deskhop-store';
import { pageHead } from '@/lib/deskhop-i18n';
import { EmptyState, VenueCard } from '@/components/deskhop/shared';

export const Route = createFileRoute('/favorites')({ head: () => pageHead('Favorites'), component: Favorites });

function Favorites() {
  const { t, venues, favorites, ready } = useDeskHop();
  const list = venues.filter(v => favorites.includes(v.id));
  return <main className="page-main container">
    <div className="page-heading"><h1>{t('favoritesTitle')}</h1><p>{t('favoritesText')}</p></div>
    {ready && (list.length ? <div className="venue-grid">{list.map((v, i) => <VenueCard key={v.id} venue={v} index={i} />)}</div> : <EmptyState title={t('noFavorites')} description={t('noFavoritesText')} />)}
  </main>;
}
