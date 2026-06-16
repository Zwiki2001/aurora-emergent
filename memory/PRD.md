# Aurora — Dental Clinic Operations & Analytics SaaS

## Original problem
Build a premium $10k-quality SaaS landing page for "Aurora" — a dental clinic operations & analytics platform. Dark green #023020 + pale gold #D4A373 on off-white background. AI-generated imagery via Gemini Nano Banana. Lead capture saved to MongoDB. Iteration 2: add a real demo dashboard linked from the landing page, same palette, showing revenue, no-shows, appointments and invoices.

## User personas
- **Clinic owner / DSO** — wants live revenue, no-show, A/R visibility across locations.
- **Dentist** — sees own schedule & performance.
- **Reception** — manages appointments and payments.

## Stack
- Backend: FastAPI + Motor (MongoDB) — `/api/leads` (Mongo) and `/api/dashboard/*` (synthetic demo data via `data.py`).
- Frontend: React 19, React Router, Tailwind, shadcn/ui (Dialog, Accordion, Sonner), Recharts, Lucide.
- Fonts: Outfit (display) + Manrope (body).
- Images: 7 PNGs generated via Gemini Nano Banana (`gemini-3.1-flash-image-preview`), stored under `/app/frontend/public/generated/`. Regen with `python /app/backend/generate_images.py`.

## Implemented (Dec 2025)
### Landing page (`/`)
- Sticky navbar with Aurora wordmark, anchor links, Book demo + Start free trial + View live demo.
- Hero with headline, gold pill, dashboard mockup (uses generated PNG + floating KPI/appointment chips, fallback CSS dashboard), trial/demo CTAs, "explore the live demo dashboard" link.
- Social proof logos row, Problem section with bullets + illustration, Solution overview (3 icon cards), 4 alternating feature rows (laptop/tablet mockups with generated screenshots), How-it-works (3 steps), Pricing (4 plans, Growing Practice highlighted with gold border + "Most popular" badge), FAQ (shadcn Accordion, 6 items), Final CTA, Footer.
- Lead capture: shadcn Dialog opens from every CTA. Saves to MongoDB via `POST /api/leads`. Intents: trial / demo / sales / custom. Plan attached when from a pricing card.

### Dashboard (`/dashboard`)
- Layout: persistent sidebar (Overview, Performance, Revenue, Appointments, Invoices) + sticky topbar with search/notif/user.
- **Overview**: 4 KPI cards (today revenue accent, appointments, no-show rate, new patients) with delta vs prior period. Range switcher (today/7d/30d). Billed-vs-collected area chart (14d). Overdue card with smart "recover 30% = $X" hint. Live agenda list.
- **Performance**: Top performer hero card. Provider scorecards table with production bar gradient (green→gold), sorted by production.
- **Revenue**: KPI cards (billed/collected/overdue). Daily billed-vs-collected bar chart (30d). A/R aging buckets horizontal chart with 4 colored buckets.
- **Appointments**: Day switcher (yesterday/today/tomorrow) + status filter chips. Full table with patient avatars, procedure, provider, clinic, price, status pill.
- **Invoices**: Tabbed by status (all/paid/pending/overdue) + Export CSV button (stub). Table with age, status, amount.
- All synthetic data deterministically seeded server-side (SEED=42) for consistent demo.

### Backend endpoints
- `POST /api/leads`, `GET /api/leads`
- `GET /api/dashboard/{kpis|revenue-trend|noshow-trend|aging|providers|appointments|appointments-week|invoices|meta}`

## Testing
- Iteration 1: 7/7 backend lead tests pass; all frontend flows verified.
- Iteration 2: 20/20 dashboard backend tests + 8 leads regression pass; all 5 dashboard views verified; zero console errors. Followed up: invalid date now returns 422; Recharts re-render via key prop.

## Backlog / Next
- P1: Wire pricing/CTA to Stripe for real trial signup.
- P1: Replace synthetic dashboard data with real PMS integration (Dentrix, Open Dental).
- P2: Auth (Owner/Dentist/Reception roles) — dashboard is currently public demo.
- P2: Filters on Overview (by clinic / by provider).
- P2: No-show analytics view (we have the endpoint, no UI yet).
- P3: CSV export real implementation.
- P3: Mobile drawer sidebar (<lg currently hidden — content still usable).
