# Sahulat (سہولت)

**Sahulat** means *ease / convenience* in Urdu. It is a home-services marketplace for Pakistan: customers book verified providers (plumbers, electricians, cleaners and more), pay from an in-app PKR wallet, and track the job live.

Built for **FemHack 2026 (MWAD-F)**.

| Part | Folder | Deployed as |
| --- | --- | --- |
| Frontend (React + Vite) | `client/` | Vercel project 1 |
| Backend (Node + Express + MongoDB) | `server/` | Separate deployment |

```
sahulat/
├── client/    frontend
├── server/    backend
└── README.md
```

---

## Features

**Everyone**
- English / Urdu (`EN | اردو`) toggle with right-to-left layout
- Role-based registration and login (Customer, Provider, Admin with invite code)
- Notification bell with unread count and mark-as-read
- Public tracking page opened from the receipt QR code

**Customer**
- Browse verified providers with category and area filters
- Create a booking (`SH-2026-XXXX`) with area, address, schedule and notes
- Live status timeline powered by Socket.IO
- Pay with the Sahulat Wallet, safe against double-clicks and retries (idempotency key)
- Receipt page with a QR code linking to the tracking page

**Provider**
- Onboarding form with verification document upload
- Live alerts for new jobs
- Status buttons: Accepted, On the way, In Progress, Completed, or Cancelled

**Admin**
- Analytics by status, category and area, plus total simulated PKR revenue
- Provider verification queue (Verify / Reject)
- Searchable, filterable bookings table

---

## Tech stack

| Layer | Tools |
| --- | --- |
| Frontend | React 18, Vite, Tailwind CSS, React Router v6, Context API, Axios, Socket.IO client, React Hook Form, `lucide-react`, `qrcode.react` |
| Backend | Node.js, Express, MongoDB (Atlas) with Mongoose, JWT, bcrypt, Socket.IO, Multer, Cloudinary, CORS |

---

## Getting started

**Requirements:** Node.js 18 or newer, a MongoDB Atlas connection string, and a Cloudinary account.

### 1. Backend (`server/`)

```bash
cd server
npm install
cp .env.example .env        # on Windows: copy .env.example .env
# edit .env (see the table below)
npm run dev
```

The API runs at `http://localhost:5000` (or the `PORT` you set).

| Variable | Example | Purpose |
| --- | --- | --- |
| `PORT` | `5000` | Server port |
| `MONGO_URI` | `mongodb+srv://user:pass@cluster.mongodb.net/sahulat` | MongoDB Atlas connection |
| `JWT_SECRET` | a long random string | Signs login tokens |
| `CLIENT_URL` | `http://localhost:5173` | Frontend origin allowed by CORS and Socket.IO |
| `ADMIN_INVITE_CODE` | `your-secret-code` | Required to register an Admin |
| `CLOUDINARY_CLOUD_NAME` | | Cloudinary account |
| `CLOUDINARY_API_KEY` | | Cloudinary key |
| `CLOUDINARY_API_SECRET` | | Cloudinary secret |

### 2. Frontend (`client/`)

```bash
cd client
npm install
cp .env.example .env        # on Windows: copy .env.example .env
npm run dev
```

The app runs at `http://localhost:5173`.

| Variable | Example | Purpose |
| --- | --- | --- |
| `VITE_API_URL` | `http://localhost:5000/api` | Base URL for REST calls |
| `VITE_SOCKET_URL` | `http://localhost:5000` | Socket.IO server (no `/api`) |

Vite reads these at build time, so restart the dev server or redeploy after changing them.

### Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Production build (`client/` only, output in `dist/`) |
| `npm run preview` | Preview the production build (`client/` only) |

---

## Admin invite code

Admin accounts cannot be created freely. On the **Sign up** page, choose **Admin** and a field called **Admin invite code** appears. It is sent to the backend as `adminInviteCode`, and the backend only creates the admin if it matches `ADMIN_INVITE_CODE`.

- The real code lives only in the backend `.env`, never in the frontend or in this README.
- Do not commit the real code to GitHub.
- To create a demo admin: open `/register`, select **Admin**, fill in the details, enter the code, and you are taken to `/admin`.

---

## Frontend structure (`client/`)

```
client/
├── .env.example          API and socket URLs
├── .gitignore
├── vercel.json           SPA rewrite so React Router routes never 404
├── package.json
├── vite.config.js
├── tailwind.config.js    Brand colours (emerald, gold, ink)
├── postcss.config.js
├── index.html
├── public/
│   └── favicon.svg
└── src/
    ├── main.jsx          Providers (Router, Lang, Auth, Socket, Toast)
    ├── App.jsx           All routes and role protection
    ├── index.css
    ├── utils/            api.js, constants.js, i18n.js
    ├── context/          AuthContext, SocketContext, LangContext
    ├── components/       SahulatLogo, Navbar, NotificationBell, ProviderCard,
    │                     StatusPill, ProtectedRoute, Toasts, UI
    └── pages/            AuthPage, Browse, BookingForm, BookingDetails, Receipt,
                          Track, Dashboard, ProviderApply, AdminDashboard
```

`pages` are screens, `components` are reusable pieces, `context` holds app-wide state, `utils` holds shared helpers.

### Frontend routes

| Path | Access | Screen |
| --- | --- | --- |
| `/` | Public (role redirect when logged in) | Browse services and providers |
| `/login`, `/register` | Public | Authentication |
| `/track/:trackingNumber` | Public | Booking tracking (from QR code) |
| `/book/:providerId` | Customer | New booking |
| `/dashboard` | Customer, Provider | My bookings / incoming jobs |
| `/bookings/:id` | Any signed-in role | Booking details, timeline, payment |
| `/receipt/:id` | Customer, Admin | Receipt with QR code |
| `/provider/apply` | Provider | Provider onboarding |
| `/admin` | Admin | Analytics, verification, bookings |

---

## Backend structure (`server/`)

> Adjust this section to match your actual folders and file names.

```
server/
├── .env.example
├── package.json
├── server.js             Express app, Socket.IO, CORS, route mounting
├── config/               Database and Cloudinary setup
├── models/               User, Provider, Booking, Notification
├── controllers/          Auth, providers, bookings, payments, admin
├── routes/               One router per area
└── middleware/           JWT auth, role check, file upload (Multer), errors
```

### API endpoints the frontend calls

All paths are relative to `VITE_API_URL`. Protected routes expect `Authorization: Bearer <token>`.

| Area | Method and path | Access |
| --- | --- | --- |
| Auth | `POST /auth/register`, `POST /auth/login`, `GET /auth/me` | Public / signed in |
| Providers | `GET /providers`, `GET /providers/:id` | Public / signed in |
| Providers | `GET /providers/me`, `POST /providers/apply` (multipart, field `document`) | Provider |
| Bookings | `POST /bookings` | Customer |
| Bookings | `GET /bookings/my` | Customer |
| Bookings | `GET /bookings/provider` | Provider |
| Bookings | `GET /bookings/:id` | Signed in |
| Bookings | `POST /bookings/:id/pay` (body: `idempotencyKey`) | Customer |
| Bookings | `PATCH /bookings/:id/status` | Provider |
| Tracking | `GET /track/:trackingNumber` | Public |
| Notifications | `GET /notifications`, `PATCH /notifications/:id/read`, `PATCH /notifications/read-all` | Signed in |
| Admin | `GET /admin/stats`, `GET /admin/bookings`, `GET /admin/providers/pending` | Admin |
| Admin | `PATCH /admin/providers/:id/verify`, `PATCH /admin/providers/:id/reject` | Admin |

### Socket.IO events

The client connects with `{ auth: { token } }`.

| Event | Direction | Purpose |
| --- | --- | --- |
| `join_booking`, `leave_booking` | Client to server | Join or leave a booking's room |
| `booking_status_updated` | Server to client | Live timeline update |
| `new_booking_alert` | Server to provider | New job request |
| `notification` | Server to user | New notification for the bell |

### Key backend behaviour

- **Passwords** are hashed with bcrypt. Login returns a signed JWT.
- **Roles** are checked on the server for every protected route. Frontend guards only improve the experience.
- **Idempotent payment:** the server stores the `idempotencyKey` with the result, so a repeated request returns the first result instead of charging twice.
- **Status history:** every status change is appended to `statusHistory` and never edited, which gives an audit trail and powers the timeline.
- **Uploads:** Multer receives the verification document and Cloudinary stores it.

---

## Deployment

### Frontend on Vercel

1. Push the project to GitHub and import it in Vercel.
2. Set **Framework Preset** to **Vite** and **Root Directory** to `client`.
3. Keep the defaults: build `npm run build`, output `dist`, install `npm install`.
4. Add `VITE_API_URL` and `VITE_SOCKET_URL` with your deployed backend URL.
5. Deploy. `vercel.json` rewrites every path to `index.html`, so refreshing `/receipt/:id` or `/track/:trackingNumber` does not 404.

### Backend

1. Set **Root Directory** to `server` on your host.
2. Add every variable from the backend table above. Set `CLIENT_URL` to your Vercel frontend URL.
3. In MongoDB Atlas, allow your host's IP addresses (or `0.0.0.0/0` for a demo).
4. After deploying, update the frontend variables with the real backend URL and redeploy the frontend.

> **Socket.IO note:** Vercel serverless functions do not keep long-lived connections, so live updates may fail there. Render or Railway are more reliable for the backend.

---

## Brand

| Use | Colour |
| --- | --- |
| Primary emerald | `#065F46`, `#059669` |
| Marigold gold | `#D97706`, `#FEF3C7` |
| Canvas / cards | `#F8FAFC` / `#FFFFFF` |
| Text | `#0F172A`, `#475569` |

Status pills: Requested (blue), Accepted (green), On the way (amber), In Progress (purple), Completed (emerald), Cancelled (red).

---

## Author

Built by **Warda (W.Dev)** for FemHack 2026.
