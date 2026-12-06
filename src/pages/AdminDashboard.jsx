import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { BadgeCheck, ClipboardList, Search, Wallet, X } from 'lucide-react';
import StatusPill from '../components/StatusPill';
import { Alert, Empty, PageShell, Spinner } from '../components/UI';
import { useLang } from '../context/LangContext';
import api, { errMsg } from '../utils/api';
import { AREAS, CATEGORIES, STATUSES, STATUS_STYLES, fmtDate, pkr } from '../utils/constants';

export default function AdminDashboard() {
  const { t, ts } = useLang();
  const [stats, setStats] = useState(null);
  const [pending, setPending] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [q, setQ] = useState('');
  const [status, setStatus] = useState('');
  const [category, setCategory] = useState('');
  const [area, setArea] = useState('');

 const load = useCallback(async () => {
  const [s, p, b] = await Promise.allSettled([
    api.get('/admin/stats'),
    api.get('/admin/providers', { params: { status: 'Pending' } }),
    api.get('/admin/bookings'),
  ]);
  if (s.status === 'fulfilled') setStats(s.value.data);
  if (p.status === 'fulfilled') setPending(p.value.data.providers || []);
  if (b.status === 'fulfilled') setBookings(b.value.data.bookings || []);
  const failed = [s, p, b].find((r) => r.status === 'rejected');
  if (failed) setError(errMsg(failed.reason, 'Could not load admin data'));
  setLoading(false);
}, []);

  useEffect(() => {
    load();
  }, [load]);

  const decide = async (id, action) => {
  try {
    await api.patch(`/admin/providers/${id}/verify`, {
      status: action === 'verify' ? 'Verified' : 'Rejected',
    });
    setPending((prev) => prev.filter((p) => (p._id || p.id) !== id));
  } catch (e) {
    setError(errMsg(e, 'Action failed'));
  }
};

  // Client-side search + filters over the bookings list.
  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return bookings.filter((b) => {
      if (status && b.status !== status) return false;
      if (category && b.category !== category) return false;
      if (area && b.area !== area) return false;
      if (!needle) return true;
      return [b.bookingNumber, b.customer?.name, b.provider?.name, b.address].some((v) =>
        String(v || '').toLowerCase().includes(needle)
      );
    });
  }, [bookings, q, status, category, area]);

  if (loading) return <Spinner full />;

  return (
    <PageShell title={t('overview')}>
      {error && <div className="mb-4"><Alert>{error}</Alert></div>}

      {/* Headline cards */}
      <div className="mb-6 flex flex-wrap gap-4">
        <StatCard icon={ClipboardList} label={t('totalBookings')} value={stats?.totalBookings ?? bookings.length} />
        <StatCard icon={Wallet} label={t('totalRevenue')} value={pkr(stats?.totalRevenue)} gold />
        <StatCard icon={BadgeCheck} label={t('verifyQueue')} value={pending.length} />
      </div>

      {/* Breakdowns */}
      <div className="mb-8 flex flex-col gap-4 lg:flex-row">
        <Breakdown title={t('byStatus')} data={stats?.bookingsByStatus} colorFor={(k) => STATUS_STYLES[k]?.fg} label={ts} />
        <Breakdown title={t('byCategory')} data={stats?.bookingsByCategory} />
<Breakdown title={t('byArea')} data={stats?.bookingsByArea} />
      </div>

      {/* Verification queue */}
      <section className="card mb-8 p-5">
        <h2 className="mb-4 text-base font-bold">{t('verifyQueue')}</h2>
        {pending.length === 0 ? (
          <Empty />
        ) : (
          <div className="flex flex-col divide-y divide-line">
            {pending.map((p) => {
              const id = p._id || p.id;
              return (
                <div key={id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                  <div>
                    <p className="font-semibold">{p.user?.name || p.name}</p>
                    <p className="text-xs text-ink-soft">
                      {p.providerProfile?.category} · {p.area} · {pkr(p.providerProfile?.hourlyRate)}
                    </p>
                  {p.providerProfile?.documentUrl && (
                      <a href={p.providerProfile?.documentUrl} target="_blank" rel="noreferrer" className="text-xs font-semibold text-emerald-dark underline">
                        Document
                      </a>
                    )}
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => decide(id, 'verify')} className="btn-primary !py-2">
                      <BadgeCheck className="h-4 w-4" /> {t('verify')}
                    </button>
                    <button onClick={() => decide(id, 'reject')} className="btn-danger !py-2">
                      <X className="h-4 w-4" /> {t('reject')}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Bookings table */}
      <section className="card p-5">
        <h2 className="mb-4 text-base font-bold">{t('allBookings')}</h2>
        <div className="mb-4 flex flex-wrap gap-2">
          <div className="relative min-w-52 flex-1">
            <Search className="pointer-events-none absolute start-3 top-3 h-4 w-4 text-slate-400" />
            <input className="input !ps-9" placeholder={t('searchBookings')} value={q} onChange={(e) => setQ(e.target.value)} />
          </div>
          <select className="input !w-auto" value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="">{t('allStatuses')}</option>
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {ts(s)}
              </option>
            ))}
          </select>
          <select className="input !w-auto" value={category} onChange={(e) => setCategory(e.target.value)}>
            <option value="">{t('allCategories')}</option>
            {CATEGORIES.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
          <select className="input !w-auto" value={area} onChange={(e) => setArea(e.target.value)}>
            <option value="">{t('allAreas')}</option>
            {AREAS.map((a) => (
              <option key={a}>{a}</option>
            ))}
          </select>
        </div>

        {filtered.length === 0 ? (
          <Empty />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-line text-start text-xs uppercase tracking-wide text-ink-soft">
                  {['#', t('customer'), t('provider'), t('category'), t('area'), t('schedule'), t('total'), t('status')].map((h) => (
                    <th key={h} className="px-3 py-2 text-start font-semibold">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map((b) => (
                  <tr key={b._id} className="border-b border-line last:border-0 hover:bg-canvas">
                    <td className="px-3 py-3 font-bold text-emerald-dark">
                      <Link to={`/bookings/${b._id}`}>{b.bookingNumber}</Link>
                    </td>
                    <td className="px-3 py-3">{b.customer?.name || '—'}</td>
                    <td className="px-3 py-3">{b.provider?.name || '—'}</td>
                    <td className="px-3 py-3">{b.category}</td>
                    <td className="px-3 py-3">{b.area}</td>
                    <td className="whitespace-nowrap px-3 py-3">{fmtDate(b.scheduledAt)}</td>
                    <td className="px-3 py-3 font-semibold">{pkr(b.price)}</td>
                    <td className="px-3 py-3">
                      <StatusPill status={b.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </PageShell>
  );
}

function StatCard({ icon: Icon, label, value, gold }) {
  return (
    <div className="card flex min-w-52 flex-1 items-center gap-4 p-5">
      <div
        className={`flex h-12 w-12 items-center justify-center rounded-2xl ${
          gold ? 'bg-gold-soft text-gold' : 'bg-emerald-50 text-emerald-dark'
        }`}
      >
        <Icon className="h-6 w-6" />
      </div>
      <div>
        <p className="text-xs font-semibold uppercase tracking-wide text-ink-soft">{label}</p>
        <p className="text-2xl font-extrabold">{value}</p>
      </div>
    </div>
  );
}

// Simple horizontal bars: width is relative to the largest value.
function Breakdown({ title, data, colorFor, label = (x) => x }) {
  const entries = Object.entries(data || {});
  const max = Math.max(1, ...entries.map(([, v]) => v));
  return (
    <div className="card flex-1 p-5">
      <h3 className="mb-4 text-sm font-bold">{title}</h3>
      {entries.length === 0 ? (
        <p className="text-sm text-ink-soft">—</p>
      ) : (
        <div className="space-y-3">
          {entries.map(([k, v]) => (
            <div key={k}>
              <div className="mb-1 flex justify-between text-xs">
                <span className="font-semibold">{label(k)}</span>
                <span className="text-ink-soft">{v}</span>
              </div>
              <div className="h-2 rounded-full bg-slate-100">
                <div
                  className="h-2 rounded-full"
                  style={{ width: `${(v / max) * 100}%`, background: colorFor?.(k) || '#059669' }}
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
