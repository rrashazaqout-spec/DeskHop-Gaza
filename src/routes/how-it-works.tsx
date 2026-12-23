import { createFileRoute, Link } from '@tanstack/react-router';
import { useDeskHop } from '@/lib/deskhop-store';
import { pageHead } from '@/lib/deskhop-i18n';
import { DemoNotice } from '@/components/deskhop/shared';

export const Route = createFileRoute('/how-it-works')({ head: () => pageHead('How it works'), component: How });

function How() {
  const { t } = useDeskHop();
  return <main className="page-main container"><div className="about-copy">
    <div className="page-heading"><h1>{t('howTitle')}</h1></div>
    {(['step1', 'step2', 'step3'] as const).map(step => <section key={step}><h2>{t(step)}</h2><p>{t(`${step}Text`)}</p></section>)}
    <Link className="btn primary" to="/explore">{t('exploreCta')}</Link>
    <DemoNotice local />
  </div></main>;
}
