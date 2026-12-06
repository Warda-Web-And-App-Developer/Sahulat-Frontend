import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { CheckCircle2, Circle, MapPin, Receipt as ReceiptIcon, Wallet } from 'lucide-react';
import StatusPill from '../components/StatusPill';
import { Alert, PageShell, Spinner } from '../components/UI';
import { useToast } from '../components/Toasts';
import { useAuth } from '../context/AuthContext';
import { useLang } from '../context/LangContext';
import { useSocket } from '../context/SocketContext';
import api, { errMsg } from '../utils/api';
import { NEXT_STATUS, fmtDate, makeIdempotencyKey, pkr } from '../utils/constants';

export default function BookingDetails() {
  const { id } = useParams();
  const { user, refreshUser } = useAuth();
  const { t, ts } = useLang();
  const { socket } = useSocket();
  const { push } = useToast();
  const [booking, setBooking] = useState(null);
  const [error, setError] = useState('');
  const [paying, setPaying] = useState(false);
  const [busyStatus, setBusyStatus] = useState('');

  // One key per payment attempt: a double-click or network retry re-sends the SAME key,
  // so the server can safely ignore the duplicate instead of charging twice.
  const payKey = useRef(makeIdempotencyKey());

  const load = useCallback(async () => {
    try {
      const { data } = await api.get(`/bookings/${id}`);
      setBooking(data.booking || data);
    } catch (e) {
      setError(errMsg(e, 'Booking not found'));
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  // Live updates: join this booking's room and listen for status changes.
  useEffect(() => {
    if (!socket) return undefined;
    socket.emit('join_booking', id);
    const onUpdate = (updated) => {
      if ((updated._id || updated.id) !== id) return;
      setBooking((prev) => ({ ...prev, ...updated }));
      push(`${updated.bookingNumber || 'Booking'}: ${ts(updated.status)}`, 'success');
    };
    socket.on('booking_status_updated', onUpdate);
    return () => {
      socket.off('booking_status_updated', onUpdate);
      socket.emit('leave_booking', id);
    };
  }, [socket, id, push, ts]);

  const pay = async () => {
    if (paying) return;
    setPaying(true);
    setError('');
    try {
      const { data } = await api.post(`/bookings/${id}/pay`, { idempotencyKey: payKey.current });
      setBooking(data.booking || data);
      await refreshUser(); // wallet balance in navbar
      push('Payment successful', 'success');
    } catch (e) {
      setError(errMsg(e, 'Payment failed'));
    } finally {
      setPaying(false);
    }
  };

  const changeStatus = async (status) => {
    setBusyStatus(status);
    setError('');
    try {
      const { data } = await api.patch(`/bookings/${id}/status`, { status });
      setBooking(data.booking || data);
    } catch (e) {
      setError(errMsg(e, 'Could not update status'));
    } finally {
      setBusyStatus('');
    }
  };

  if (!booking && !error) return <Spinner full />;
  if (!booking) return <PageShell><Alert>{error}</Alert></PageShell>;

  const isCustomer = user.role === 'Customer';
  const isProvider = user.role === 'Provider';
  const paid = booking.paymentStatus === 'Paid';
  const canPay = isCustomer && !paid && booking.status !== 'Cancelled';
  const nextSteps = isProvider ? NEXT_STATUS[booking.status] || [] : [];
  const history = booking.statusHistory || [];

  return (
    <PageShell
      title={booking.bookingNumber}
      subtitle={t('bookingDetails')}
      actions={<StatusPill status={booking.status} />}
    >
      {error && <div className="mb-4"><Alert>{error}</Alert></div>}

      <div className="flex flex-col gap-6 lg:flex-row">
        <div className="card flex-1 space-y-4 p-6">
          <Row label={t('category')} value={booking.category} />
          <Row label={t('area')} value={booking.area} />
          <Row
            label={t('address')}
            value={
              <span className="flex items-center gap-1">
                <MapPin className="h-4 w-4 text-ink-soft" /> {booking.address}
              </span>
            }
          />
          <Row label={t('schedule')} value={fmtDate(booking.scheduledAt)} />
          {booking.notes && <Row label={t('notes')} value={booking.notes} />}
          <Row
            label={isCustomer ? t('provider') : t('customer')}
            value={(isCustomer ? booking.provider?.name : booking.customer?.name) || '—'}
          />
          <div className="flex items-center justify-between border-t border-line pt-4">
            <span className="text-sm font-semibold text-ink-soft">{t('total')}</span>
            <span className="text-2xl font-extrabold text-emerald-dark">{pkr(booking.price)}</span>
          </div>

          {canPay && (
            <button onClick={pay} disabled={paying} className="btn-gold w-full">
              <Wallet className="h-4 w-4" />
              {paying ? t('loading') : `${t('payWallet')} · ${pkr(booking.price)}`}
            </button>
          )}
          {paid && (
            <div className="flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-50 px-3 py-2 text-sm font-bold text-emerald-dark">
                <CheckCircle2 className="h-4 w-4" /> {t('paid')}
              </span>
              {isCustomer && (
                <Link to={`/receipt/${booking._id}`} className="btn-primary">
                  <ReceiptIcon className="h-4 w-4" /> {t('viewReceipt')}
                </Link>
              )}
            </div>
          )}

          {nextSteps.length > 0 && (
            <div className="flex flex-wrap gap-2 border-t border-line pt-4">
              {nextSteps.map((s) => (
                <button
                  key={s}
                  disabled={!!busyStatus}
                  onClick={() => changeStatus(s)}
                  className={s === 'Cancelled' ? 'btn-danger' : 'btn-primary'}
                >
                  {busyStatus === s ? t('loading') : ts(s)}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Timeline built from the immutable statusHistory array */}
        <div className="card p-6 lg:w-96">
          <h2 className="mb-5 text-sm font-bold uppercase tracking-wide text-ink-soft">{t('timeline')}</h2>
          <ol className="space-y-5">
            {history.map((h, i) => {
              const last = i === history.length - 1;
              return (
                <li key={`${h.status}-${i}`} className="flex gap-3">
                  <div className="flex flex-col items-center">
                    {last ? (
                      <CheckCircle2 className="h-5 w-5 text-emerald" />
                    ) : (
                      <Circle className="h-5 w-5 fill-emerald text-emerald" />
                    )}
                    {!last && <div className="mt-1 w-px flex-1 bg-line" />}
                  </div>
                  <div className="pb-1">
                    <StatusPill status={h.status} />
                    <p className="mt-1 text-xs text-ink-soft">{fmtDate(h.at || h.timestamp)}</p>
                    {h.note && <p className="mt-0.5 text-xs text-ink-soft">{h.note}</p>}
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </PageShell>
  );
}

function Row({ label, value }) {
  return (
    <div className="flex items-start justify-between gap-4 text-sm">
      <span className="font-semibold text-ink-soft">{label}</span>
      <span className="text-end font-medium text-ink">{value}</span>
    </div>
  );
}
