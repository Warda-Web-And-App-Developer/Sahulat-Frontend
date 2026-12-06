import { createContext, useCallback, useContext, useState } from 'react';
import { Bell, CheckCircle2, XCircle } from 'lucide-react';

const ToastContext = createContext({ push: () => {} });

export function ToastProvider({ children }) {
  const [items, setItems] = useState([]);

  const push = useCallback((text, kind = 'info') => {
    const id = Math.random().toString(36).slice(2);
    setItems((prev) => [...prev, { id, text, kind }]);
    setTimeout(() => setItems((prev) => prev.filter((i) => i.id !== id)), 4500);
  }, []);

  const icon = { info: Bell, success: CheckCircle2, error: XCircle };

  return (
    <ToastContext.Provider value={{ push }}>
      {children}
      <div className="pointer-events-none fixed bottom-4 end-4 z-50 flex w-80 max-w-[calc(100vw-2rem)] flex-col gap-2">
        {items.map((i) => {
          const Icon = icon[i.kind] || Bell;
          return (
            <div
              key={i.id}
              className="pointer-events-auto flex items-start gap-2.5 rounded-xl border border-line bg-white px-3.5 py-3 text-sm shadow-card"
            >
              <Icon
                className={`mt-0.5 h-4 w-4 shrink-0 ${
                  i.kind === 'error' ? 'text-red-600' : 'text-emerald'
                }`}
              />
              <span>{i.text}</span>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export const useToast = () => useContext(ToastContext);
