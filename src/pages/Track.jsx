import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { CheckCircle2 } from 'lucide-react';
import StatusPill from '../components/StatusPill';
import { Alert, PageShell, Spinner } from '../components/UI';
import { useLang } from '../context/LangContext';
import api, { errMsg } from '../utils/api';
import { fmtDate } from '../utils/constants';

// Public page opened from the receipt QR code, so it needs no login.
export default function Track() {
  const { trackingNumber } = useParams();
  const { t } = useLang();
  const [booking, setBooking] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get(`/track/${trackingNumber}`)
      .then(({ data }) => setBooking(data.booking || data))
      .catch((e) => setError(errMsg(e, 'No booking matches this tracking number')));
  }, [trackingNumber]);

  if (error) return <PageShell><Alert>{error}</Alert></PageShell>;
  if (!booking) return <Spinner full />;

  return (
    <PageShell title={t('trackBooking')} subtitle={booking.trackingNumber}>
      <div className="mx-auto max-w-lg space-y-5">
        <div className="card flex items-center justify-between p-5">
          <div>
            <p className="text-xs font-semibold uppercase text-ink-soft">{booking.bookingNumber}</p>
            <p className="text-lg font-bold">{booking.category}</p>
            <p className="text-sm text-ink-soft">{booking.area}</p>
          </div>
          <StatusPill status={booking.status} />
        </div>

        <div className="card p-6">
          <h2 className="mb-5 text-sm font-bold uppercase tracking-wide text-ink-soft">{t('timeline')}</h2>
          <ol className="space-y-4">
            {(booking.statusHistory || []).map((h, i) => (
              <li key={i} className="flex items-center gap-3">
                <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald" />
                <StatusPill status={h.status} />
                <span className="ms-auto text-xs text-ink-soft">{fmtDate(h.at || h.timestamp)}</span>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </PageShell>
  );
}
