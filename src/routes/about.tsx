import { createFileRoute } from '@tanstack/react-router';
import { useDeskHop } from '@/lib/deskhop-store';
import { pageHead } from '@/lib/deskhop-i18n';
import { DemoNotice } from '@/components/deskhop/shared';

export const Route = createFileRoute('/about')({ head: () => pageHead('About'), component: About });

function About() {
  const { t } = useDeskHop();
  return <main className="page-main container"><div className="about-copy">
    <div className="page-heading"><h1>{t('aboutTitle')}</h1></div>
    <p>{t('aboutText')}</p>
    <DemoNotice local />
  </div></main>;
}
