export const STATUSES = ['Requested', 'Accepted', 'On the way', 'In Progress', 'Completed', 'Cancelled'];

// Colours come straight from the brand brief.
export const STATUS_STYLES = {
  Requested: { bg: '#EFF6FF', fg: '#1D4ED8' },
  Accepted: { bg: '#F0FDF4', fg: '#15803D' },
  'On the way': { bg: '#FFFBEB', fg: '#B45309' },
  'In Progress': { bg: '#FAF5FF', fg: '#7E22CE' },
  Completed: { bg: '#ECFDF5', fg: '#065F46' },
  Cancelled: { bg: '#FEF2F2', fg: '#B91C1C' },
};

// Allowed next steps for a provider.
export const NEXT_STATUS = {
  Requested: ['Accepted', 'Cancelled'],
  Accepted: ['On the way', 'Cancelled'],
  'On the way': ['In Progress', 'Cancelled'],
  'In Progress': ['Completed'],
};

export const CATEGORIES = [
  'Plumbing',
  'Electrical',
  'Cleaning',
  'AC Repair',
  'Carpentry',
  'Painting',
  'Appliance Repair',
  'Pest Control',
];

export const AREAS = [
  'DHA',
  'Clifton',
  'Gulshan-e-Iqbal',
  'North Nazimabad',
  'Saddar',
  'Gulistan-e-Johar',
  'PECHS',
  'Bahria Town',
];

export const pkr = (n) => `PKR ${Number(n || 0).toLocaleString('en-PK')}`;

export const fmtDate = (d) =>
  d
    ? new Date(d).toLocaleString('en-PK', { dateStyle: 'medium', timeStyle: 'short' })
    : '—';

// Fresh key per payment attempt; the backend uses it to ignore duplicates.
export const makeIdempotencyKey = () =>
  crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(16).slice(2)}`;
