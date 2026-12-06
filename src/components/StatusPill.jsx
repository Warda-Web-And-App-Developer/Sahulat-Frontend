import { STATUS_STYLES } from '../utils/constants';
import { useLang } from '../context/LangContext';

export default function StatusPill({ status }) {
  const { ts } = useLang();
  const s = STATUS_STYLES[status] || { bg: '#F1F5F9', fg: '#475569' };
  return (
    <span
      className="inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold whitespace-nowrap"
      style={{ background: s.bg, color: s.fg }}
    >
      {ts(status)}
    </span>
  );
}
