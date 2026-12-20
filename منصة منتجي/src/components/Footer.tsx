import { Link } from 'react-router-dom';
import { PLATFORM } from '../../shared/config';
import { useLang } from '../lib/i18n';
import { Logo } from './Logo';
import { Container } from './ui';

export function Footer() {
  const { tr } = useLang();
  const link = 'text-paper/75 transition-colors duration-150 hover:text-gold';
  return (
    <footer className="lattice mt-24 text-paper">
      <Container className="grid gap-10 py-14 md:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,1fr)]">
        <div className="max-w-sm">
          <Logo light />
          <p className="mt-4 text-paper/75">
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
      <Container className="border-t border-paper/15 py-5 text-sm text-paper/60">
        © {new Date().getFullYear()} {tr('منتجي، سلطنة عُمان', 'Montaji, Sultanate of Oman')}
      </Container>
    </footer>
  );
}
