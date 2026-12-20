import { Menu, ShoppingBag, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { useAuth } from '../lib/auth';
import { useCart } from '../lib/cart';
import { useLang } from '../lib/i18n';
import { Logo } from './Logo';
import { Container } from './ui';

export function Header() {
  const { tr, lang, setLang } = useLang();
  const { user, store, isAdmin, openAuth, logout } = useAuth();
  const { count } = useCart();
  const [open, setOpen] = useState(false);
  const loc = useLocation();
  useEffect(() => { setOpen(false); }, [loc.pathname]);

  const links = [
    { to: '/market', label: tr('السوق', 'Market') },
    store ? { to: '/dashboard', label: tr('متجري', 'My store') } : { to: '/sell', label: tr('افتح متجرك', 'Start selling') },
    ...(user ? [{ to: '/orders', label: tr('طلباتي', 'My orders') }, { to: '/saved', label: tr('المحفوظات', 'Saved') }] : []),
    ...(isAdmin ? [{ to: '/admin', label: tr('الإدارة', 'Admin') }] : []),
  ];
  const navCls = ({ isActive }: { isActive: boolean }) =>
    `rounded-lg px-3 py-2 transition-colors duration-150 hover:text-petrol ${isActive ? 'text-petrol font-semibold' : 'text-muted'}`;

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-sand/95 backdrop-blur">
      <Container className="flex h-16 items-center gap-4">
        <Link to="/" aria-label={tr('منتجي، الرئيسية', 'Montaji home')}>
          <Logo />
        </Link>
        <nav className="ms-6 hidden items-center gap-1 md:flex" aria-label={tr('التنقل الرئيسي', 'Main')}>
          {links.map((l) => (
            <NavLink key={l.to} to={l.to} className={navCls}>{l.label}</NavLink>
          ))}
        </nav>
        <div className="ms-auto flex items-center gap-2">
          <button
            className="rounded-lg px-2.5 py-2 text-sm text-muted transition-colors duration-150 hover:text-petrol"
            onClick={() => setLang(lang === 'ar' ? 'en' : 'ar')}
          >
            {lang === 'ar' ? 'English' : 'العربية'}
          </button>
          <Link to="/cart" className="relative rounded-lg p-2 text-petrol transition-colors duration-150 hover:bg-petrol-soft" aria-label={tr(`السلة، ${count} منتج`, `Cart, ${count} items`)}>
            <ShoppingBag size={22} aria-hidden />
            {count > 0 && (
              <span className="absolute -top-0.5 -end-0.5 grid min-w-5 place-items-center rounded-full bg-gold px-1 text-xs font-bold text-petrol-deep">{count}</span>
            )}
          </Link>
          {user ? (
            <button className="btn btn-ghost hidden md:inline-flex" onClick={logout}>{tr('خروج', 'Sign out')}</button>
          ) : (
            <button className="btn btn-primary hidden md:inline-flex" onClick={openAuth}>{tr('دخول', 'Sign in')}</button>
          )}
          <button className="rounded-lg p-2 text-petrol md:hidden" aria-expanded={open} aria-label={tr('القائمة', 'Menu')} onClick={() => setOpen(!open)}>
            {open ? <X size={24} aria-hidden /> : <Menu size={24} aria-hidden />}
          </button>
        </div>
      </Container>
      {open && (
        <nav className="border-t border-line bg-paper md:hidden" aria-label={tr('القائمة', 'Menu')}>
          <Container className="flex flex-col py-3">
            {links.map((l) => (
              <NavLink key={l.to} to={l.to} className={navCls}>{l.label}</NavLink>
            ))}
            {user ? (
              <button className="btn btn-ghost mt-2" onClick={logout}>{tr('خروج', 'Sign out')}</button>
            ) : (
              <button className="btn btn-primary mt-2" onClick={openAuth}>{tr('دخول', 'Sign in')}</button>
            )}
          </Container>
        </nav>
      )}
    </header>
  );
}
