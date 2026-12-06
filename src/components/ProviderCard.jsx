const p = provider.providerProfile || {};
const category = p.category || provider.category;
const rate = p.hourlyRate ?? provider.rate;
const verified = p.verificationStatus === 'Verified' || provider.verified;

import { BadgeCheck, MapPin } from 'lucide-react';
import { useLang } from '../context/LangContext';
import { pkr } from '../utils/constants';

// Non-circular avatar frame (rounded-2xl) per the brand rules.
export default function ProviderCard({ provider, onBook }) {
  const { t } = useLang();
  const name = provider.user?.name || provider.name || 'Provider';
  const initials = name
    .split(' ')
    .map((p) => p[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  return (
    <div className="card flex flex-col gap-4 p-5">
      <div className="flex items-start gap-4">
        <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-emerald-dark text-lg font-bold text-gold-soft">
          {provider.avatar ? (
            <img src={provider.avatar} alt={name} className="h-full w-full object-cover" />
          ) : (
            initials
          )}
        </div>
        <div className="min-w-0">
          <h3 className="truncate text-base font-bold">{name}</h3>
          <p className="text-sm text-ink-soft">{provider.category}</p>
          {provider.verified && (
            <span className="mt-1.5 inline-flex items-center gap-1 rounded-lg bg-gold-soft px-2 py-0.5 text-xs font-bold text-gold">
              <BadgeCheck className="h-3.5 w-3.5" /> {t('verifiedPro')}
            </span>
          )}
        </div>
      </div>

      <div className="flex items-center justify-between text-sm">
        <span className="flex items-center gap-1 text-ink-soft">
          <MapPin className="h-4 w-4" /> {provider.area}
        </span>
        <span className="font-bold text-emerald-dark">
          {pkr(provider.rate)} <span className="text-xs font-medium text-ink-soft">/ visit</span>
        </span>
      </div>

      <button onClick={() => onBook(provider)} className="btn-primary w-full">
        {t('bookNow')}
      </button>
    </div>
  );
}
