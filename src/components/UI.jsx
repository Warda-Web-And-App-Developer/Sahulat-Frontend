import { Loader2, Inbox } from 'lucide-react';
import { useLang } from '../context/LangContext';

export function Spinner({ full = false }) {
  const { t } = useLang();
  return (
    <div className={`flex items-center justify-center gap-2 text-ink-soft ${full ? 'min-h-[60vh]' : 'py-10'}`}>
      <Loader2 className="h-5 w-5 animate-spin text-emerald" />
      <span className="text-sm">{t('loading')}</span>
    </div>
  );
}

export function Empty({ text }) {
  const { t } = useLang();
  return (
    <div className="flex flex-col items-center gap-2 py-12 text-ink-soft">
      <Inbox className="h-8 w-8 text-slate-300" />
      <p className="text-sm">{text || t('noResults')}</p>
    </div>
  );
}

export function PageShell({ title, subtitle, actions, children }) {
  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-8">
      {(title || actions) && (
        <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="text-2xl font-extrabold text-ink">{title}</h1>
            {subtitle && <p className="mt-1 text-sm text-ink-soft">{subtitle}</p>}
          </div>
          {actions}
        </div>
      )}
      {children}
    </main>
  );
}

export function Field({ label, error, children }) {
  return (
    <div>
      <label className="label">{label}</label>
      {children}
      {error && <p className="err">{error}</p>}
    </div>
  );
}

export function Alert({ kind = 'error', children }) {
  const styles =
    kind === 'error'
      ? 'bg-red-50 text-red-700 border-red-200'
      : 'bg-emerald-50 text-emerald-dark border-emerald-200';
  return <div className={`rounded-xl border px-3.5 py-2.5 text-sm ${styles}`}>{children}</div>;
}
