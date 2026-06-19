from fastapi import FastAPI, APIRouter, HTTPException, Query, Depends
from dotenv import load_dotenv
from pathlib import Path

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pydantic import BaseModel, Field, ConfigDict, EmailStr
from typing import List, Optional, Any, Dict
import uuid
from datetime import datetime, timezone, date, timedelta

from auth import build_router, seed_admin, ensure_indexes
from invoice_pdf import render_invoice_pdf
from assistant import build_assistant_router
from workspace import build_workspace_router
from booking import build_booking_routers
from fastapi.responses import Response


mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]


def get_db():
    return db


app = FastAPI()
api_router = APIRouter(prefix="/api")

auth_router, clinic_router, current_user = build_router(get_db)
assistant_router = build_assistant_router(current_user)
workspace_router, real_notif_router = build_workspace_router(get_db, current_user)
slots_router, sched_router, public_router = build_booking_routers(get_db, current_user)


# -------- Lead models --------
class LeadCreate(BaseModel):
    model_config = ConfigDict(extra="ignore")
    name: str = Field(..., min_length=1, max_length=120)
    email: EmailStr
    clinic: Optional[str] = Field(default=None, max_length=160)
    message: Optional[str] = Field(default=None, max_length=1000)
    intent: str = Field(default="trial")
    plan: Optional[str] = None


class Lead(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    email: str
    clinic: Optional[str] = None
    message: Optional[str] = None
    intent: str = "trial"
    plan: Optional[str] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))


@api_router.get("/")
async def root():
    return {"message": "Aurora API up"}


# -------- Leads --------
@api_router.post("/leads", response_model=Lead)
async def create_lead(payload: LeadCreate):
    lead = Lead(**payload.model_dump())
    doc = lead.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    try:
        await db.leads.insert_one(doc)
    except Exception as exc:
        logging.exception("Failed to insert lead")
        raise HTTPException(status_code=500, detail="Could not save lead") from exc

    # Emit admin notification for plan selections + queue an admin email
    admin = await db.users.find_one({"role": "owner"}, {"_id": 0, "id": 1})
    if admin:
        title = (f"💎 Plan selected · {payload.plan}" if payload.plan else "New lead")
        body = f"{payload.name} · {payload.email}" + (f" · {payload.message}" if payload.message else "")
        await db.notifications.insert_one({
            "id": str(uuid.uuid4()),
            "owner_id": admin["id"],
            "type": "lead_plan" if payload.plan else "lead",
            "title": title,
            "body": body,
            "ref_id": lead.id,
            "unread": True,
            "created_at": doc['created_at'],
        })
        admin_email = os.environ.get("ADMIN_NOTIFY_EMAIL") or os.environ.get("ADMIN_EMAIL")
        if admin_email:
            await db.outbox.insert_one({
                "id": str(uuid.uuid4()),
                "owner_id": admin["id"],
                "channel": "email",
                "to": admin_email,
                "subject": title,
                "body": body,
                "ref_id": lead.id,
                "status": "queued",
                "created_at": doc['created_at'],
                "sent_at": None,
                "error": None,
            })
    return lead


@api_router.get("/leads", response_model=List[Lead])
async def list_leads():
    docs = await db.leads.find({}, {"_id": 0}).sort("created_at", -1).to_list(500)
    for d in docs:
        if isinstance(d.get('created_at'), str):
            d['created_at'] = datetime.fromisoformat(d['created_at'])
    return docs


# -------- Invoice detail + PDF (real data) --------
NL_VAT = 0.21


def _split_lines(procedure: str, total_incl: float) -> List[dict]:
    """Generate 1-3 lines that sum to total_incl for a given procedure."""
    splits = {
        "Cleaning": [("Periodic oral examination", 0.35), ("Scaling & polish", 0.45), ("Fluoride application", 0.20)],
        "Filling": [("Composite filling", 0.70), ("Local anaesthesia", 0.15), ("Diagnostic X-ray", 0.15)],
        "Crown": [("Crown · porcelain", 0.78), ("Tooth preparation", 0.12), ("Diagnostic X-ray", 0.10)],
        "Root Canal": [("Endodontic treatment", 0.72), ("Pulp diagnosis", 0.10), ("Sedation & anaesthesia", 0.10), ("Post-op X-ray", 0.08)],
        "Extraction": [("Tooth extraction", 0.78), ("Local anaesthesia", 0.12), ("Diagnostic X-ray", 0.10)],
        "Whitening": [("In-clinic whitening session", 0.85), ("Custom tray fitting", 0.15)],
        "Implant Consult": [("Implant consultation", 0.55), ("3D imaging", 0.45)],
        "Ortho Check-up": [("Orthodontic adjustment", 0.70), ("Progress evaluation", 0.30)],
    }.get(procedure)
    if not splits:
        splits = [(procedure or "Service", 1.0)]
    lines = []
    remaining = float(total_incl)
    for i, (name, share) in enumerate(splits):
        line_total = round(total_incl * share, 2) if i < len(splits) - 1 else round(remaining, 2)
        remaining -= line_total
        unit_excl = round(line_total / (1 + NL_VAT), 2)
        vat = round(line_total - unit_excl, 2)
        lines.append({
            "description": name,
            "quantity": 1,
            "unit_price_excl": unit_excl,
            "unit_price_incl": line_total,
            "vat_rate": NL_VAT,
            "subtotal_excl": unit_excl,
            "vat_amount": vat,
            "total_incl": line_total,
        })
    return lines


def _clinic_billing(clinic: Optional[dict]) -> dict:
    import random
    if clinic is None:
        clinic = {"id": "default", "name": "Aurora Dental", "city": "Amsterdam", "address": "Herengracht 168"}
    rng = random.Random(42 + sum(ord(c) for c in clinic.get("id", "default")))
    kvk = f"{rng.randint(10000000, 99999999)}"
    btw = f"NL{rng.randint(100000000, 999999999)}B01"
    return {
        "name": clinic.get("name") or "Aurora Dental",
        "address": clinic.get("address") or "Herengracht 168",
        "city": clinic.get("city") or "Amsterdam",
        "postal_code": "1016 BP",
        "country": "Nederland",
        "kvk": kvk,
        "btw": btw,
        "iban": f"NL{rng.randint(10, 99)}ABNA{rng.randint(10**8, 10**9 - 1)}",
        "phone": f"+31 20 {rng.randint(1000000, 9999999)}",
        "email": f"billing@{(clinic.get('name') or 'aurora').lower().replace(' ', '')}.nl",
    }


def _patient_address(name: str) -> dict:
    import random
    rng = random.Random(42 + sum(ord(c) for c in name))
    streets = ["Keizersgracht", "Prinsengracht", "Herengracht", "Damrak", "Leidsestraat",
               "Singel", "Spuistraat", "Rokin", "Nieuwendijk", "Kalverstraat"]
    cities = [("Amsterdam", "1015 CJ"), ("Utrecht", "3511 LN"), ("Rotterdam", "3011 AD"),
              ("The Hague", "2511 CV"), ("Eindhoven", "5611 BA")]
    street = rng.choice(streets)
    nr = rng.randint(12, 240)
    city, postal = rng.choice(cities)
    return {"line1": f"{street} {nr}", "postal_code": postal, "city": city, "country": "Nederland"}


async def _build_invoice_detail(user_id: str, invoice_id: str) -> Optional[dict]:
    inv = await db.invoices.find_one({"id": invoice_id, "owner_id": user_id}, {"_id": 0})
    if not inv:
        return None
    clinic = await db.clinics.find_one({"id": inv.get("clinic_id"), "owner_id": user_id}, {"_id": 0})
    line_items = _split_lines(inv.get("procedure", ""), float(inv.get("amount") or 0))
    subtotal_excl = round(sum(l["subtotal_excl"] for l in line_items), 2)
    vat_total = round(sum(l["vat_amount"] for l in line_items), 2)
    total_incl = round(sum(l["total_incl"] for l in line_items), 2)
    return {
        "id": inv["id"],
        "number": inv.get("number") or f"INV-{inv['id'][:8].upper()}",
        "status": inv.get("status", "pending"),
        "issued": inv.get("issued"),
        "due": inv.get("due"),
        "currency": "EUR",
        "vat_rate": NL_VAT,
        "clinic": _clinic_billing(clinic),
        "provider": {"name": inv.get("provider_name", ""), "role": "Dentist"},
        "patient": {"name": inv.get("patient", ""), "address": _patient_address(inv.get("patient", ""))},
        "appointment": {
            "id": inv.get("appointment_id"),
            "date": inv.get("issued"),
            "time": inv.get("issued"),
            "procedure": inv.get("procedure", ""),
        },
        "line_items": line_items,
        "subtotal_excl": subtotal_excl,
        "vat_total": vat_total,
        "total_incl": total_incl,
        "notes": "Thank you for trusting Aurora Dental. Payment due within 30 days. "
                 "Please reference the invoice number when transferring.",
    }


@api_router.get("/dashboard/invoices/{invoice_id}")
async def get_invoice_real(invoice_id: str, user: dict = Depends(current_user)):
    detail = await _build_invoice_detail(user["id"], invoice_id)
    if not detail:
        raise HTTPException(status_code=404, detail="Invoice not found")
    return detail


@api_router.get("/dashboard/invoices/{invoice_id}/pdf")
async def download_invoice_real(invoice_id: str, user: dict = Depends(current_user)):
    detail = await _build_invoice_detail(user["id"], invoice_id)
    if not detail:
        raise HTTPException(status_code=404, detail="Invoice not found")
    pdf_bytes = render_invoice_pdf(detail)
    safe = detail["number"].replace("/", "-")
    return Response(content=pdf_bytes, media_type="application/pdf",
                    headers={"Content-Disposition": f'attachment; filename="{safe}.pdf"', "Cache-Control": "no-store"})


# -------- Aliased real dashboard endpoints (frontend keeps using /api/dashboard/*) --------
async def _proxy(user, fn, **kwargs):
    return await fn(**kwargs, user=user) if "user" in fn.__code__.co_varnames else await fn(**kwargs)


# Mount workspace router routes under /api/dashboard with simple delegates
# (kept inline to avoid major refactors)

@api_router.get("/dashboard/kpis")
async def dash_kpis(range: str = Query("today", pattern="^(today|week|month)$"), user: dict = Depends(current_user)):
    for r in workspace_router.routes:
        if getattr(r, "path", "") == "/api/workspace/kpis":
            return await r.endpoint(range=range, user=user)


@api_router.get("/dashboard/revenue-trend")
async def dash_revenue_trend(days: int = Query(14, ge=7, le=90), user: dict = Depends(current_user)):
    for r in workspace_router.routes:
        if getattr(r, "path", "") == "/api/workspace/revenue-trend":
            return await r.endpoint(days=days, user=user)


@api_router.get("/dashboard/aging")
async def dash_aging(user: dict = Depends(current_user)):
    for r in workspace_router.routes:
        if getattr(r, "path", "") == "/api/workspace/aging":
            return await r.endpoint(user=user)


@api_router.get("/dashboard/providers")
async def dash_providers(user: dict = Depends(current_user)):
    for r in workspace_router.routes:
        if getattr(r, "path", "") == "/api/workspace/providers":
            return await r.endpoint(user=user)


@api_router.get("/dashboard/appointments")
async def dash_appointments(d: Optional[str] = None, user: dict = Depends(current_user)):
    try:
        target = date.fromisoformat(d) if d else date.today()
    except ValueError as exc:
        raise HTTPException(status_code=422, detail="Invalid date") from exc
    for r in workspace_router.routes:
        if getattr(r, "path", "") == "/api/workspace/appointments":
            return await r.endpoint(clinic_id=None, on_date=target.isoformat(), from_date=None, to_date=None,
                                    status=None, limit=500, user=user)


@api_router.get("/dashboard/invoices")
async def dash_invoices(status: Optional[str] = None, limit: int = 100, user: dict = Depends(current_user)):
    for r in workspace_router.routes:
        if getattr(r, "path", "") == "/api/workspace/invoices":
            return await r.endpoint(status=status, limit=limit, user=user)


# Mount all routers
app.include_router(api_router)
app.include_router(auth_router)
app.include_router(clinic_router)
app.include_router(assistant_router)
app.include_router(workspace_router)
app.include_router(real_notif_router)
app.include_router(slots_router)
app.include_router(sched_router)
app.include_router(public_router)


app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(level=logging.INFO,
                    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)


@app.on_event("startup")
async def on_startup():
    await ensure_indexes(db)
    await seed_admin(db)
    await db.appointments.create_index([("owner_id", 1), ("date", 1)])
    await db.appointments.create_index([("owner_id", 1), ("start", 1)])
    await db.invoices.create_index([("owner_id", 1), ("issued", -1)])
    await db.notifications.create_index([("owner_id", 1), ("created_at", -1)])
    await db.outbox.create_index([("status", 1), ("created_at", 1)])
    await db.slots.create_index([("owner_id", 1), ("start", 1)])
    await db.slots.create_index([("clinic_id", 1), ("booked", 1), ("start", 1)])
    await db.slots.create_index("id", unique=True)


@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
