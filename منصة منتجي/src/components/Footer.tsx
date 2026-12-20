import { Link } from 'react-router-dom';
import { PLATFORM } from '../../shared/config';
import { useLang } from '../lib/i18n';
import { Logo } from './Logo';
import { Container } from './ui';

export function Footer() {
  const { tr } = useLang();
  const link = 'text-ink/70 transition-colors duration-150 hover:text-ink';
  return (
    <footer className="mt-28 border-t border-rule/60 text-ink">
      <Container className="grid gap-10 py-14 md:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,1fr)]">
        <div className="max-w-sm">
          <Logo />
          <p className="mt-4 text-ink/70">
            {tr('سوق عُماني للأسر المنتجة وأصحاب المشاريع المنزلية. كل منتج هنا وراه بيت وقصة.', 'An Omani market for home-based makers. Every product here has a home and a story behind it.')}
          </p>
        </div>
        <nav className="flex flex-col gap-2" aria-label={tr('روابط', 'Links')}>
          <Link className={link} to="/market">{tr('السوق', 'Market')}</Link>
          <Link className={link} to="/sell">{tr('افتح متجرك', 'Start selling')}</Link>
          <Link className={link} to="/legal">{tr('الشروط والخصوصية', 'Terms & privacy')}</Link>
        </nav>
        <div className="flex flex-col gap-2">
          <a className={link} href={`https://wa.me/${PLATFORM.supportWhatsapp}`} target="_blank" rel="noopener noreferrer">
            {tr('واتساب الدعم', 'WhatsApp support')}
          </a>
          <a className={link} href={PLATFORM.instagram} target="_blank" rel="noopener noreferrer">Instagram</a>
        </div>
      </Container>
      <Container>
        <p aria-hidden className="select-none font-display text-[clamp(5rem,24vw,19rem)] font-extrabold leading-[0.9] tracking-tight text-[#e3e0d8]">منتجي</p>
      </Container>
      <Container className="border-t border-rule/60 py-5 text-sm text-muted">
        © {new Date().getFullYear()} {tr('منتجي، سلطنة عُمان', 'Montaji, Sultanate of Oman')}
      </Container>
    </footer>
  );
}
