import { useCallback, useEffect, useRef, useState } from 'react';
import { Bell, CheckCheck } from 'lucide-react';
import api from '../utils/api';
import { useSocket } from '../context/SocketContext';
import { useLang } from '../context/LangContext';
import { useToast } from './Toasts';
import { fmtDate } from '../utils/constants';

export default function NotificationBell() {
  const { socket } = useSocket();
  const { t } = useLang();
  const { push } = useToast();
  const [items, setItems] = useState([]);
  const [open, setOpen] = useState(false);
  const boxRef = useRef(null);

  const load = useCallback(async () => {
    try {
      const { data } = await api.get('/notifications');
      setItems(data.notifications || data || []);
    } catch {
      /* bell is non-critical */
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  // Server pushes a new notification over the socket.
  useEffect(() => {
    if (!socket) return undefined;
    const onNew = (n) => {
      setItems((prev) => [n, ...prev]);
      push(n.message || n.title || 'New notification');
    };
    socket.on('notification', onNew);
    return () => socket.off('notification', onNew);
  }, [socket, push]);

  // Close when clicking outside.
  useEffect(() => {
    const onDoc = (e) => boxRef.current && !boxRef.current.contains(e.target) && setOpen(false);
    document.addEventListener('mousedown', onDoc);
    return () => document.removeEventListener('mousedown', onDoc);
  }, []);

  const unread = items.filter((n) => !n.read).length;

  const markOne = async (n) => {
    if (n.read) return;
    setItems((prev) => prev.map((x) => (x._id === n._id ? { ...x, read: true } : x)));
    try {
      await api.patch(`/notifications/${n._id}/read`);
    } catch {
      load();
    }
  };

  const markAll = async () => {
    setItems((prev) => prev.map((x) => ({ ...x, read: true })));
    try {
      await api.patch('/notifications/read-all');
    } catch {
      load();
    }
  };

  return (
    <div className="relative" ref={boxRef}>
      <button
        onClick={() => setOpen((o) => !o)}
        className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-line bg-white text-ink hover:bg-canvas"
        aria-label={t('notifications')}
      >
        <Bell className="h-5 w-5" />
        {unread > 0 && (
          <span className="absolute -end-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-gold px-1 text-[11px] font-bold text-white">
            {unread > 9 ? '9+' : unread}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute end-0 z-50 mt-2 w-80 max-w-[calc(100vw-2rem)] overflow-hidden rounded-2xl border border-line bg-white shadow-card">
          <div className="flex items-center justify-between border-b border-line px-4 py-3">
            <span className="text-sm font-bold">{t('notifications')}</span>
            {unread > 0 && (
              <button onClick={markAll} className="flex items-center gap-1 text-xs font-semibold text-emerald-dark">
                <CheckCheck className="h-3.5 w-3.5" /> {t('markAllRead')}
              </button>
            )}
          </div>
          <div className="max-h-80 overflow-y-auto">
            {items.length === 0 && <p className="px-4 py-8 text-center text-sm text-ink-soft">{t('noNotifications')}</p>}
            {items.map((n) => (
              <button
                key={n._id}
                onClick={() => markOne(n)}
                className={`block w-full border-b border-line px-4 py-3 text-start last:border-0 hover:bg-canvas ${
                  n.read ? '' : 'bg-gold-soft/40'
                }`}
              >
                <p className={`text-sm ${n.read ? 'text-ink-soft' : 'font-semibold text-ink'}`}>
                  {n.message || n.title}
                </p>
                <p className="mt-0.5 text-xs text-slate-400">{fmtDate(n.createdAt)}</p>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
