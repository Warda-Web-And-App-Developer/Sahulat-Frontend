import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import ProviderCard from '../components/ProviderCard';
import { Empty, PageShell, Spinner } from '../components/UI';
import { useAuth } from '../context/AuthContext';
import { useLang } from '../context/LangContext';
import api from '../utils/api';
import { AREAS, CATEGORIES } from '../utils/constants';

export default function Browse() {
  const { t } = useLang();
  const { user } = useAuth();
  const nav = useNavigate();
  const [category, setCategory] = useState('');
  const [area, setArea] = useState('');
  const [providers, setProviders] = useState([]);
  const [loading, setLoading] = useState(true);

useEffect(() => {
  let alive = true;

  const load = (showSpinner) => {
    if (showSpinner) setLoading(true);
    api
      .get('/providers/verified', {
        params: { category: category || undefined, area: area || undefined },
      })
      .then(({ data }) => alive && setProviders(data.providers || []))
      .catch(() => alive && setProviders([]))
      .finally(() => alive && setLoading(false));
  };

  load(true);
  const timer = setInterval(() => load(false), 15000); // refreshes every 15 seconds
  return () => {
    alive = false;
    clearInterval(timer);
  };
}, [category, area]);
 

  const onBook = (p) => {
    const id = p._id || p.id;
    if (!user) return nav('/login', { state: { from: `/book/${id}` } });
    nav(`/book/${id}`);
  };

  return (
    <>
      <section className="border-b border-line bg-gradient-to-b from-emerald-50 to-canvas">
        <div className="mx-auto max-w-6xl px-4 py-12">
          <h1 className="max-w-2xl text-4xl font-extrabold leading-tight text-emerald-dark">{t('heroTitle')}</h1>
          <p className="mt-3 max-w-xl text-ink-soft">{t('heroSub')}</p>

          <div className="mt-6 flex flex-wrap gap-2">
            <button
              onClick={() => setCategory('')}
              className={`rounded-xl border px-3.5 py-2 text-sm font-semibold ${
                !category ? 'border-emerald-dark bg-emerald-dark text-white' : 'border-line bg-white text-ink-soft'
              }`}
            >
              {t('allCategories')}
            </button>
            {CATEGORIES.map((c) => (
              <button
                key={c}
                onClick={() => setCategory(c)}
                className={`rounded-xl border px-3.5 py-2 text-sm font-semibold ${
                  category === c ? 'border-emerald-dark bg-emerald-dark text-white' : 'border-line bg-white text-ink-soft'
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        </div>
      </section>

      <PageShell
        actions={
          <select className="input !w-auto" value={area} onChange={(e) => setArea(e.target.value)}>
            <option value="">{t('allAreas')}</option>
            {AREAS.map((a) => (
              <option key={a}>{a}</option>
            ))}
          </select>
        }
      >
        {loading ? (
          <Spinner />
        ) : providers.length === 0 ? (
          <Empty />
        ) : (
          <div className="flex flex-wrap gap-5">
            {providers.map((p) => (
              <div key={p._id || p.id} className="w-full sm:w-[calc(50%-0.625rem)] lg:w-[calc(33.333%-0.84rem)]">
                <ProviderCard provider={p} onBook={onBook} />
              </div>
            ))}
          </div>
        )}
      </PageShell>
    </>
  );
}
