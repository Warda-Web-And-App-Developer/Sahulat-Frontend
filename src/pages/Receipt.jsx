import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { QRCodeSVG } from 'qrcode.react';
import { Printer } from 'lucide-react';
import SahulatLogo from '../components/SahulatLogo';
import StatusPill from '../components/StatusPill';
import { Alert, PageShell, Spinner } from '../components/UI';
import { useLang } from '../context/LangContext';
import api, { errMsg } from '../utils/api';
import { fmtDate, pkr } from '../utils/constants';

export default function Receipt() {
  const { id } = useParams();
  const { t } = useLang();
  const [booking, setBooking] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get(`/bookings/${id}`)
      .then(({ data }) => setBooking(data.booking || data))
      .catch((e) => setError(errMsg(e, 'Receipt not found')));
  }, [id]);

  if (error) return <PageShell><Alert>{error}</Alert></PageShell>;
  if (!booking) return <Spinner full />;

  // The QR encodes the public tracking page for this booking.
  const trackUrl = `${window.location.origin}/track/${booking.trackingNumber}`;

  return (
    <PageShell>
      <div className="mx-auto max-w-md">
        <div className="card overflow-hidden">
          <div className="flex items-center justify-between bg-emerald-dark px-6 py-4">
            <SahulatLogo light size={32} />
            <span className="text-xs font-semibold uppercase tracking-wider text-gold-soft">{t('receipt')}</span>
          </div>

          <div className="space-y-3 p-6 text-sm">
            <Line label="Booking" value={booking.bookingNumber} bold />
            <Line label="Tracking" value={booking.trackingNumber} />
            <Line label={t('category')} value={booking.category} />
            <Line label={t('area')} value={booking.area} />
            <Line label={t('schedule')} value={fmtDate(booking.scheduledAt)} />
            <Line label={t('paid')} value={fmtDate(booking.paidAt)} />
            <Line label={t('status')} value={<StatusPill status={booking.status} />} />

            <div className="flex items-center justify-between border-t border-dashed border-slate-300 pt-4">
              <span className="font-semibold text-ink-soft">{t('total')}</span>
              <span className="text-2xl font-extrabold text-emerald-dark">{pkr(booking.price)}</span>
            </div>

            <div className="flex flex-col items-center gap-2 pt-4">
              <div className="rounded-2xl border border-line bg-white p-3">
                <QRCodeSVG value={trackUrl} size={150} fgColor="#065F46" level="M" />
              </div>
              <p className="text-xs text-ink-soft">{t('scanToTrack')}</p>
            </div>
          </div>
        </div>

        <button onClick={() => window.print()} className="btn-ghost mt-4 w-full print:hidden">
          <Printer className="h-4 w-4" /> {t('print')}
        </button>
      </div>
    </PageShell>
  );
}

function Line({ label, value, bold }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <span className="text-ink-soft">{label}</span>
      <span className={bold ? 'font-extrabold' : 'font-medium'}>{value}</span>
    </div>
  );
}
