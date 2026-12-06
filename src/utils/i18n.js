// Small dictionary: key -> { en, ur }. Anything missing falls back to English.
const dict = {
  // nav
  home: { en: 'Services', ur: 'خدمات' },
  myBookings: { en: 'My Bookings', ur: 'میری بکنگز' },
  jobs: { en: 'Jobs', ur: 'کام' },
  admin: { en: 'Admin', ur: 'ایڈمن' },
  apply: { en: 'Become a Pro', ur: 'پرو بنیں' },
  login: { en: 'Log in', ur: 'لاگ ان' },
  register: { en: 'Sign up', ur: 'رجسٹر' },
  logout: { en: 'Log out', ur: 'لاگ آؤٹ' },
  notifications: { en: 'Notifications', ur: 'اطلاعات' },
  markAllRead: { en: 'Mark all read', ur: 'سب پڑھا ہوا' },
  noNotifications: { en: 'You are all caught up', ur: 'کوئی نئی اطلاع نہیں' },
  wallet: { en: 'Wallet', ur: 'والیٹ' },

  // common
  search: { en: 'Search', ur: 'تلاش' },
  category: { en: 'Category', ur: 'زمرہ' },
  area: { en: 'Area', ur: 'علاقہ' },
  allCategories: { en: 'All categories', ur: 'تمام زمرے' },
  allAreas: { en: 'All areas', ur: 'تمام علاقے' },
  allStatuses: { en: 'All statuses', ur: 'تمام حالتیں' },
  address: { en: 'Address', ur: 'پتہ' },
  notes: { en: 'Notes', ur: 'نوٹس' },
  schedule: { en: 'Schedule', ur: 'وقت' },
  status: { en: 'Status', ur: 'حالت' },
  total: { en: 'Total', ur: 'کل' },
  rate: { en: 'Rate / visit', ur: 'فی وزٹ ریٹ' },
  cancel: { en: 'Cancel', ur: 'منسوخ' },
  save: { en: 'Save', ur: 'محفوظ' },
  loading: { en: 'Loading…', ur: 'لوڈ ہو رہا ہے…' },
  noResults: { en: 'Nothing found', ur: 'کچھ نہیں ملا' },
  email: { en: 'Email', ur: 'ای میل' },
  password: { en: 'Password', ur: 'پاس ورڈ' },
  name: { en: 'Full name', ur: 'پورا نام' },
  phone: { en: 'Phone', ur: 'فون' },
  role: { en: 'I am a', ur: 'میں ہوں' },
  customer: { en: 'Customer', ur: 'کسٹمر' },
  provider: { en: 'Provider', ur: 'سروس پرووائیڈر' },
  adminRole: { en: 'Admin', ur: 'ایڈمن' },
  inviteCode: { en: 'Admin invite code', ur: 'ایڈمن انوائٹ کوڈ' },

  // hero / browse
  heroTitle: { en: 'Trusted home services, made easy', ur: 'گھریلو خدمات، اب آسان' },
  heroSub: {
    en: 'Book verified professionals across Karachi in minutes. Pay safely from your Sahulat Wallet.',
    ur: 'کراچی بھر میں تصدیق شدہ ماہرین منٹوں میں بک کریں۔ سہولت والیٹ سے محفوظ ادائیگی کریں۔',
  },
  verifiedPro: { en: 'Verified Sahulat Pro', ur: 'تصدیق شدہ سہولت پرو' },
  bookNow: { en: 'Book now', ur: 'ابھی بک کریں' },

  // booking
  newBooking: { en: 'New booking', ur: 'نئی بکنگ' },
  confirmBooking: { en: 'Confirm booking', ur: 'بکنگ کنفرم کریں' },
  bookingDetails: { en: 'Booking details', ur: 'بکنگ کی تفصیل' },
  timeline: { en: 'Live status timeline', ur: 'لائیو اسٹیٹس ٹائم لائن' },
  payWallet: { en: 'Pay with Sahulat Wallet', ur: 'سہولت والیٹ سے ادائیگی' },
  paid: { en: 'Paid', ur: 'ادا شدہ' },
  viewReceipt: { en: 'View receipt', ur: 'رسید دیکھیں' },
  receipt: { en: 'Receipt', ur: 'رسید' },
  scanToTrack: { en: 'Scan to track this booking', ur: 'ٹریک کرنے کے لیے اسکین کریں' },
  trackBooking: { en: 'Track booking', ur: 'بکنگ ٹریک کریں' },
  print: { en: 'Print', ur: 'پرنٹ' },

  // provider
  incomingJobs: { en: 'Incoming jobs', ur: 'آنے والے کام' },
  newJobAlert: { en: 'New job request', ur: 'نئی جاب کی درخواست' },
  applyTitle: { en: 'Become a Sahulat Pro', ur: 'سہولت پرو بنیں' },
  verifyDoc: { en: 'Verification document (CNIC / certificate)', ur: 'تصدیقی دستاویز (شناختی کارڈ / سرٹیفکیٹ)' },
  submitApplication: { en: 'Submit application', ur: 'درخواست جمع کرائیں' },
  pendingReview: { en: 'Your application is under review', ur: 'آپ کی درخواست زیرِ جائزہ ہے' },

  // admin
  overview: { en: 'Overview', ur: 'جائزہ' },
  totalBookings: { en: 'Total bookings', ur: 'کل بکنگز' },
  totalRevenue: { en: 'Simulated revenue', ur: 'فرضی آمدنی' },
  byStatus: { en: 'By status', ur: 'حالت کے لحاظ سے' },
  byCategory: { en: 'By category', ur: 'زمرے کے لحاظ سے' },
  byArea: { en: 'By area', ur: 'علاقے کے لحاظ سے' },
  verifyQueue: { en: 'Provider verification queue', ur: 'پرووائیڈر تصدیقی قطار' },
  verify: { en: 'Verify', ur: 'تصدیق' },
  reject: { en: 'Reject', ur: 'مسترد' },
  allBookings: { en: 'All bookings', ur: 'تمام بکنگز' },
  searchBookings: { en: 'Search booking no., customer…', ur: 'بکنگ نمبر، کسٹمر تلاش کریں…' },
};

// Status badges
const statusDict = {
  Requested: 'درخواست کی گئی',
  Accepted: 'قبول',
  'On the way': 'راستے میں',
  'In Progress': 'کام جاری',
  Completed: 'مکمل',
  Cancelled: 'منسوخ',
};

export const translate = (lang, key) => dict[key]?.[lang] || dict[key]?.en || key;
export const translateStatus = (lang, s) => (lang === 'ur' ? statusDict[s] || s : s);
