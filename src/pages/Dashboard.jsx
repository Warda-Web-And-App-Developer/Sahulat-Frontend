import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BellRing, ChevronRight } from 'lucide-react';
import StatusPill from '../components/StatusPill';
import { Empty, PageShell, Spinner } from '../components/UI';
import { useToast } from '../components/Toasts';
import { useAuth } from '../context/AuthContext';
import { useLang } from '../context/LangContext';
import { useSocket } from '../context/SocketContext';
import api from '../utils/api';
import { fmtDate, pkr } from '../utils/constants';

// One screen, two roles: customers see their bookings, providers see their jobs.
export default function Dashboard() {
  const { user } = useAuth();
  const { t } = useLang();
  const { socket } = useSocket();
  const { push } = useToast();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pendingApproval, setPendingApproval] = useState(false);
  const isProvider = user.role === 'Provider';

  const load = useCallback(async () => {
    try {
      const { data } = await api.get(isProvider ? '/bookings/provider' : '/bookings/my');
      setBookings(data.bookings || data || []);
    } catch {
      setBookings([]);
    } finally {
      setLoading(false);
    }
  }, [isProvider]);

  useEffect(() => {
    load();
    if (isProvider) {
      api
        .get('/providers/me')
        .then(({ data }) => setPendingApproval(!(data.provider || data).verified))
        .catch(() => {});
    }
  }, [load, isProvider]);

  // Providers get a live alert when a customer books them.
  useEffect(() => {
    if (!socket) return undefined;
    const onAlert = (b) => {
      push(`${t('newJobAlert')}: ${b.bookingNumber}`, 'info');
      setBookings((prev) => [b, ...prev.filter((x) => x._id !== b._id)]);
    };
    const onStatus = (b) => setBookings((prev) => prev.map((x) => (x._id === b._id ? { ...x, ...b } : x)));
    socket.on('new_booking_alert', onAlert);
    socket.on('booking_status_updated', onStatus);
    return () => {
      socket.off('new_booking_alert', onAlert);
      socket.off('booking_status_updated', onStatus);
    };
  }, [socket, push, t]);

  if (loading) return <Spinner full />;

  return (
    <PageShell title={isProvider ? t('incomingJobs') : t('myBookings')}>
      {isProvider && pendingApproval && (
        <Link
          to="/provider/apply"
          className="mb-5 flex items-center gap-2 rounded-xl border border-gold/30 bg-gold-soft px-4 py-3 text-sm font-semibold text-gold"
        >
          <BellRing className="h-4 w-4" /> {t('pendingReview')}
        </Link>
      )}

      {bookings.length === 0 ? (
        <Empty />
      ) : (
        <div className="flex flex-col gap-3">
          {bookings.map((b) => (
            <Link
              key={b._id}
              to={`/bookings/${b._id}`}
              className="card flex flex-wrap items-center justify-between gap-3 p-4 transition hover:border-emerald"
            >
              <div className="min-w-0">
                <p className="text-sm font-extrabold text-emerald-dark">{b.bookingNumber}</p>
                <p className="font-semibold">{b.category}</p>
                <p className="text-xs text-ink-soft">
                  {b.area} · {fmtDate(b.scheduledAt)}
                </p>
              </div>
              <div className="flex items-center gap-4">
                <span className="text-sm font-bold">{pkr(b.price)}</span>
                <StatusPill status={b.status} />
                <ChevronRight className="h-4 w-4 text-slate-400 rtl:rotate-180" />
              </div>
            </Link>
          ))}
        </div>
      )}
    </PageShell>
  );
}
