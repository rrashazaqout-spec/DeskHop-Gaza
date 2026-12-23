import { createFileRoute, Link } from '@tanstack/react-router';
import { X } from 'lucide-react';
import { useDeskHop } from '@/lib/deskhop-store';
import { canBook, regionName, venueName, type Venue } from '@/lib/deskhop-data';
import { hourLabel } from '@/lib/deskhop-booking';
import { pageHead, type TextKey } from '@/lib/deskhop-i18n';
import { EmptyState, Status } from '@/components/deskhop/shared';

export const Route = createFileRoute('/compare')({ head: () => pageHead('Compare spaces'), component: Compare });

function Compare() {
  const { t, lang, venues, compare, toggleCompare, ready } = useDeskHop();
  const list = venues.filter(v => compare.includes(v.id));
  const price = (v: Venue, u: 'phone' | 'laptop') => v.prices[u] ? `${v.prices[u]} ${t('nis')} ${t('perHour')}${v.adminDemo ? ` (${t('demo')})` : ''}` : t('unknown');
  const rows: [TextKey, (v: Venue) => string][] = [
    ['region', v => regionName(v.region, lang)],
    ['address', v => (lang === 'ar' ? v.addressAr : v.address) || t('unknown')],
    ['type', v => t(v.type)],
    ['facilities', v => v.facilities.map(f => t(f as 'wifi')).join(lang === 'ar' ? '، ' : ', ') || t('unknown')],
    ['laptops', v => t(v.laptop === 'own' ? 'own' : 'unknown')],
    ['phone', v => price(v, 'phone')],
    ['laptop', v => price(v, 'laptop')],
    ['hours', v => v.open !== null && v.close !== null ? `${hourLabel(v.open)}–${hourLabel(v.close)} (${t('demo')})` : t('unknown')],
  ];
  return <main className="page-main container">
    <div className="page-heading"><h1>{t('comparisonTitle')}</h1><p>{t('comparisonText')}</p></div>
    {!ready ? null : list.length < 2 ? <EmptyState title={t('comparisonEmpty')} /> : <div className="comparison-wrap"><table className="comparison-table">
      <thead><tr><th>{t('venues')}</th>{list.map(v => <th key={v.id}><h2>{venueName(v, lang)}</h2><Status venue={v} /><button className="remove-compare" onClick={() => toggleCompare(v.id)}><X size={13} />{t('remove')}</button></th>)}</tr></thead>
      <tbody>
        {rows.map(([key, value]) => <tr key={key}><th>{t(key)}</th>{list.map(v => <td key={v.id}>{value(v)}</td>)}</tr>)}
        <tr><th>{t('availability')}</th>{list.map(v => <td key={v.id}>{canBook(v) ? <Link className="btn primary" to="/book/$id" params={{ id: v.id }}>{t('book')}</Link> : t('disabledBooking')}</td>)}</tr>
      </tbody>
    </table></div>}
  </main>;
}
