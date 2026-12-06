// Mark = home roofline (gold) + eight-pointed star (two rotated squares) with a check (emerald).
export function SahulatMark({ size = 40 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" aria-hidden="true">
      <rect width="48" height="48" rx="12" fill="#065F46" />
      <path d="M6 22 24 7l18 15" stroke="#D97706" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" />
      <g transform="translate(24 31)">
        <rect x="-9" y="-9" width="18" height="18" rx="1.5" fill="#FEF3C7" />
        <rect x="-9" y="-9" width="18" height="18" rx="1.5" fill="#FEF3C7" transform="rotate(45)" />
        <path d="m-4.5 0.5 3.2 3.2 6-6.6" stroke="#059669" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
      </g>
    </svg>
  );
}

export default function SahulatLogo({ size = 36, light = false }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <SahulatMark size={size} />
      <span className="flex items-center gap-2">
        <span className={`text-xl font-extrabold tracking-tight ${light ? 'text-white' : 'text-emerald-dark'}`}>
          Sahulat
        </span>
        <span
          className="rounded-md bg-gold-soft px-1.5 py-0.5 font-urdu text-xs font-semibold text-gold"
          dir="rtl"
        >
          سہولت
        </span>
      </span>
    </span>
  );
}
