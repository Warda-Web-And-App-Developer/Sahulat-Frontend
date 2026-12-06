import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { LogOut, Menu, Wallet, X } from 'lucide-react';
import SahulatLogo from './SahulatLogo';
import NotificationBell from "./NotificationBell";
import { useAuth } from '../context/AuthContext';
import { useLang } from '../context/LangContext';
import { pkr } from '../utils/constants';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { lang, setLang, t } = useLang();
  const nav = useNavigate();
  const [open, setOpen] = useState(false);

  // Links depend on the signed-in role.
  const links = [];
  if (user?.role === 'Customer') {
    links.push({ to: '/', label: t('home') }, { to: '/dashboard', label: t('myBookings') });
  } else if (user?.role === 'Provider') {
    links.push({ to: '/dashboard', label: t('jobs') }, { to: '/provider/apply', label: t('apply') });
  } else if (user?.role === 'Admin') {
    links.push({ to: '/admin', label: t('admin') });
  } else {
    links.push({ to: '/', label: t('home') });
  }

  const linkCls = ({ isActive }) =>
    `rounded-lg px-3 py-2 text-sm font-semibold transition ${
      isActive ? 'bg-emerald-50 text-emerald-dark' : 'text-ink-soft hover:text-ink'
    }`;

  const doLogout = () => {
    logout();
    nav('/login');
  };

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
        <Link to="/">
          <SahulatLogo />
        </Link>

        <nav className="hidden items-center gap-1 md:flex">
          {links.map((l) => (
            <NavLink key={l.to} to={l.to} end className={linkCls}>
              {l.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          {user?.role === 'Customer' && (
            <span className="hidden items-center gap-1.5 rounded-xl bg-gold-soft px-3 py-2 text-sm font-bold text-gold sm:inline-flex">
              <Wallet className="h-4 w-4" />
              {pkr(user.walletBalance)}
            </span>
          )}

          <div className="flex overflow-hidden rounded-xl border border-line text-xs font-bold">
            <button
              onClick={() => setLang('en')}
              className={`px-2.5 py-2 ${lang === 'en' ? 'bg-emerald-dark text-white' : 'bg-white text-ink-soft'}`}
            >
              EN
            </button>
            <button
              onClick={() => setLang('ur')}
              className={`px-2.5 py-1.5 font-urdu ${lang === 'ur' ? 'bg-emerald-dark text-white' : 'bg-white text-ink-soft'}`}
            >
              اردو
            </button>
          </div>

          {user ? (
            <>
              <NotificationBell />
              <button onClick={doLogout} className="btn-ghost hidden !px-3 md:inline-flex" title={t('logout')}>
                <LogOut className="h-4 w-4" />
              </button>
            </>
          ) : (
            <div className="hidden gap-2 md:flex">
              <Link to="/login" className="btn-ghost">
                {t('login')}
              </Link>
              <Link to="/register" className="btn-primary">
                {t('register')}
              </Link>
            </div>
          )}

          <button className="btn-ghost !px-2.5 md:hidden" onClick={() => setOpen((o) => !o)} aria-label="Menu">
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {open && (
        <div className="flex flex-col gap-1 border-t border-line bg-white px-4 py-3 md:hidden" onClick={() => setOpen(false)}>
          {user?.role === 'Customer' && (
            <span className="mb-1 inline-flex items-center gap-1.5 self-start rounded-xl bg-gold-soft px-3 py-2 text-sm font-bold text-gold">
              <Wallet className="h-4 w-4" /> {pkr(user.walletBalance)}
            </span>
          )}
          {links.map((l) => (
            <NavLink key={l.to} to={l.to} end className={linkCls}>
              {l.label}
            </NavLink>
          ))}
          {user ? (
            <button onClick={doLogout} className="rounded-lg px-3 py-2 text-start text-sm font-semibold text-red-700">
              {t('logout')}
            </button>
          ) : (
            <>
              <NavLink to="/login" className={linkCls}>
                {t('login')}
              </NavLink>
              <NavLink to="/register" className={linkCls}>
                {t('register')}
              </NavLink>
            </>
          )}
        </div>
      )}
    </header>
  );
}
