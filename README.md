<div align="center">

# 🦷 Aurora

**The live operations & analytics platform for modern dental clinics.**

One command center for revenue, appointments, no-shows, A/R and patient bookings — built for clinic owners who'd rather grow than guess.

[![Stack](https://img.shields.io/badge/Stack-FastAPI%20·%20React%2019%20·%20MongoDB-023020?style=for-the-badge)](#tech-stack)
[![License](https://img.shields.io/badge/License-Proprietary-D4A373?style=for-the-badge)](#license)
[![Status](https://img.shields.io/badge/Status-Live%20Demo-1f6e4a?style=for-the-badge)](#)

</div>

---

## ✨ Why Aurora

Most clinic owners only see what really happened at the end of the month — when it's too late. Aurora turns appointments, invoices and chair time into **clear, live insights** so you grow revenue without guessing.

- **No more spreadsheet archaeology** — billed vs. collected, aging buckets, no-show heatmaps, all live.
- **Patients book themselves** — public booking PWA with first-come-first-served slot claiming, instant confirmations.
- **AI co-pilot ("Ask Aurora")** — drafts patient messages, surfaces hidden trends, answers ops questions in plain language.
- **Dutch-ready invoicing** — BTW 21% built-in, KVK + IBAN on every PDF, generated from real appointments.

---

## 🎯 Features

### For the clinic owner
- **Premium landing page** with hero, ROI calculator (live no-show leak estimator), video walkthrough, pricing, FAQ
- **Real-time dashboard** — KPI cards (revenue, appointments, no-show rate, new patients) with delta vs. prior period
- **Performance scorecards** by dentist and clinic, sorted by production
- **Revenue & A/R clarity** — billed vs. collected chart, aging buckets, overdue recovery hints
- **Multi-clinic management** — unlimited clinics, each with stable KVK + BTW + IBAN
- **Recurring weekly availability** — set Mon-Fri 09:00–17:00 once, Aurora auto-publishes 6 weeks of slots
- **One-off slot publishing** for exceptions (Saturday clinics, holiday hours)
- **Beautiful PDF invoices** with embedded Aurora logo, BTW breakdown, IBAN payment instructions
- **Notification bell** — live updates for new bookings, plan selections, demo requests
- **Live activity feed** — emails + WhatsApp queued in outbox for plug-in delivery
- **AI assistant** — streaming responses via Emergent Universal LLM key

### For the patient
- **Public booking PWA** at `/book` — installable on iPhone/Android home screen
- **Real-time slot availability** — fastest-finger-first booking, atomic claim
- **No login required** — name + email + phone, done
- **Clean confirmation page** with appointment summary
- **(Wired but key-gated)** WhatsApp + email confirmations via Twilio + Resend

---

## 🖼️ Screenshots

> Replace these with real screenshots after pushing — they live in `/app/frontend/public/generated/` and `/tmp/`.

| | |
|---|---|
| **Landing — hero** | **Dashboard — overview** |
| ![hero](./docs/screenshots/landing-hero.png) | ![overview](./docs/screenshots/dashboard-overview.png) |
| **Public booking** | **Invoice PDF** |
| ![book](./docs/screenshots/booking.png) | ![invoice](./docs/screenshots/invoice.png) |

---

## 🛠️ Tech Stack

| Layer | Tech |
|---|---|
| **Frontend** | React 19, React Router 7, Tailwind CSS, shadcn/ui, Recharts, Lucide, Sonner |
| **Backend** | FastAPI, Motor (async MongoDB), Pydantic v2, PyJWT, bcrypt, Reportlab |
| **AI** | Emergent Universal LLM key (gpt-5.4) via `emergentintegrations` |
| **PDF** | Reportlab (custom A4 invoice with brand colors) |
| **Auth** | JWT Bearer (7-day TTL) stored in `localStorage`, seeded owner on startup |
| **DB** | MongoDB (single collection-per-domain: users, clinics, appointments, invoices, slots, schedules, notifications, outbox, leads) |
| **Imagery** | Gemini Nano Banana (one-off generation, stored as static PNGs) |
| **Hosting** | Kubernetes (Emergent) — supervisor-managed services |

---

## 🚀 Local setup

> Requires Python 3.11+, Node 20+, Yarn, and MongoDB 6+ (or use a hosted Mongo URI).

```bash
# 1. Clone
git clone https://github.com/Zwiki2001/aurora-emergent.git
cd aurora-emergent

# 2. Backend
cd backend
pip install -r requirements.txt
cp .env.example .env   # then fill in your values (see below)

# 3. Frontend
cd ../frontend
yarn install
cp .env.example .env   # set REACT_APP_BACKEND_URL=http://localhost:8001

# 4. Run (in two terminals)
# Terminal 1 — backend
cd backend && uvicorn server:app --host 0.0.0.0 --port 8001 --reload

# Terminal 2 — frontend
cd frontend && yarn start
```

Open **http://localhost:3000** → log in with the seeded admin (see below).

### Required environment variables

**`backend/.env`**
```env
MONGO_URL="mongodb://localhost:27017"
DB_NAME="aurora"
CORS_ORIGINS="*"
JWT_SECRET="<generate with: python -c 'import secrets;print(secrets.token_hex(48))'>"
ADMIN_EMAIL="owner@aurora.app"
ADMIN_PASSWORD="Aurora123!"
ADMIN_NAME="Zakaria"
ADMIN_NOTIFY_EMAIL="you@example.com"
EMERGENT_LLM_KEY="<your-emergent-universal-key>"
```

**`frontend/.env`**
```env
REACT_APP_BACKEND_URL=http://localhost:8001
```

### Seeded test credentials

After first backend start, log in with:

```
Email:    owner@aurora.app
Password: Aurora123!
```

> Stored in `/memory/test_credentials.md`. Change immediately in any non-local environment.

---

## 📡 API overview

All routes are prefixed with `/api`. Auth via `Authorization: Bearer <token>`.

| Method | Endpoint | Auth | Purpose |
|---|---|---|---|
| `POST` | `/api/auth/register` | — | Sign up |
| `POST` | `/api/auth/login` | — | Sign in → returns access token |
| `GET`  | `/api/auth/me` | ✅ | Current user |
| `GET`  | `/api/clinics` | ✅ | List your clinics |
| `POST` | `/api/clinics` | ✅ | Create clinic |
| `GET`  | `/api/workspace/appointments` | ✅ | List (filter by `from_date`, `to_date`, `status`) |
| `POST` | `/api/workspace/appointments` | ✅ | Create appointment (notifies owner) |
| `POST` | `/api/workspace/schedules` | ✅ | Create recurring weekly schedule (auto-publishes slots) |
| `POST` | `/api/workspace/slots` | ✅ | Publish a batch of one-off slots |
| `GET`  | `/api/workspace/kpis?range=today\|week\|month` | ✅ | Live KPIs |
| `GET`  | `/api/dashboard/invoices/{id}/pdf` | ✅ | Download invoice PDF |
| `POST` | `/api/assistant/chat` | ✅ | Streaming AI chat (SSE) |
| `GET`  | `/api/notifications` | ✅ | Notification bell feed |
| `GET`  | `/api/public/clinics` | — | Public booking — list of clinics with open slots |
| `GET`  | `/api/public/slots?clinic_id=…` | — | Available slots for a clinic |
| `POST` | `/api/public/book` | — | Patient books a slot (atomic) |
| `POST` | `/api/leads` | — | Capture leads from landing CTAs |

---

## 🗂️ Repository layout

```
aurora-emergent/
├── backend/
│   ├── server.py           # FastAPI app, route wiring, lifecycle
│   ├── auth.py             # JWT bearer auth + clinic CRUD + seed admin
│   ├── workspace.py        # Real per-user data: appointments, invoices, KPIs, providers
│   ├── booking.py          # Public booking + recurring schedules + slot materialization
│   ├── assistant.py        # AI co-pilot (streaming via emergentintegrations)
│   ├── invoice_pdf.py      # Reportlab A4 invoice generator
│   ├── data.py             # (legacy synthetic seed data — unused in live mode)
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── App.js
│   │   ├── pages/          # Landing, Dashboard, Booking
│   │   ├── auth/           # AuthContext, Login, Signup, ProtectedRoute
│   │   ├── components/
│   │   │   ├── aurora/     # Marketing components (Hero, Pricing, RoiCalculator, …)
│   │   │   ├── dashboard/  # Sidebar, Topbar, KpiCard, views/*
│   │   │   └── ui/         # shadcn primitives
│   │   └── index.css
│   ├── public/
│   │   ├── brand/          # logo-transparent.png, logo-mark.png
│   │   ├── generated/      # hero & feature imagery (Gemini Nano Banana)
│   │   └── manifest.json   # PWA manifest
│   └── package.json
├── memory/
│   ├── PRD.md              # Product requirements + roadmap
│   └── test_credentials.md
├── design_guidelines.json  # Color palette, typography, layout rules
└── README.md
```

---

## 🎨 Brand

| | |
|---|---|
| **Primary** | `#023020` (dark forest green) |
| **Accent** | `#D4A373` (pale gold) |
| **Background** | `#FBFBF9` (off-white) |
| **Display font** | Outfit |
| **Body font** | Manrope |

No dark mode. No gradient overload. Premium, clinical, calm.

---

## 🗺️ Roadmap

- [x] Premium landing page + lead capture
- [x] Multi-tenant auth (JWT)
- [x] Real-data dashboards (KPIs, revenue, performance, A/R)
- [x] Multi-clinic management
- [x] Appointments CRUD + notifications
- [x] BTW-compliant invoice PDFs with KVK
- [x] AI co-pilot (streaming)
- [x] Public patient booking PWA
- [x] Recurring weekly availability with auto-publish
- [ ] Resend → real email delivery (queued in outbox today)
- [ ] Twilio WhatsApp → real WA confirmations (queued in outbox today)
- [ ] Stripe self-serve checkout + annual pricing toggle
- [ ] iDEAL deposit at booking (kills no-shows)
- [ ] Recall reminders (auto WhatsApp 6 months post-visit)
- [ ] Blackout dates + buffer time between appointments

---

## 🙏 Credits

Built on [Emergent](https://emergent.sh) with FastAPI, React, MongoDB, shadcn/ui, Recharts and Gemini.

---

## 📜 License

Proprietary. Copyright © 2026 Aurora Dental Systems — all rights reserved.
