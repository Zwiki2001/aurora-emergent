from fastapi import FastAPI, APIRouter, HTTPException, Query, Depends
from dotenv import load_dotenv
from pathlib import Path

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')  # MUST be before reading env

from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pydantic import BaseModel, Field, ConfigDict, EmailStr
from typing import List, Optional
import uuid
from datetime import datetime, timezone, date, timedelta

import data as mock
from auth import build_router, seed_admin, ensure_indexes
from invoice_pdf import render_invoice_pdf
from assistant import build_assistant_router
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
    return lead


@api_router.get("/leads", response_model=List[Lead])
async def list_leads():
    docs = await db.leads.find({}, {"_id": 0}).sort("created_at", -1).to_list(500)
    for d in docs:
        if isinstance(d.get('created_at'), str):
            d['created_at'] = datetime.fromisoformat(d['created_at'])
    return docs


# -------- Dashboard (synthetic demo data, gated by auth) --------
@api_router.get("/dashboard/kpis")
async def get_kpis(range: str = Query("today", pattern="^(today|week|month)$"),
                   user: dict = Depends(current_user)):
    return mock.kpis(range)


@api_router.get("/dashboard/revenue-trend")
async def get_revenue_trend(days: int = Query(30, ge=7, le=90),
                            user: dict = Depends(current_user)):
    return mock.revenue_trend(days)


@api_router.get("/dashboard/noshow-trend")
async def get_noshow_trend(days: int = Query(30, ge=7, le=90),
                           user: dict = Depends(current_user)):
    return mock.noshow_trend(days)


@api_router.get("/dashboard/aging")
async def get_aging(user: dict = Depends(current_user)):
    return mock.aging_buckets()


@api_router.get("/dashboard/providers")
async def get_providers_perf(user: dict = Depends(current_user)):
    return mock.provider_performance()


@api_router.get("/dashboard/appointments")
async def get_appointments(d: Optional[str] = None, user: dict = Depends(current_user)):
    try:
        target = date.fromisoformat(d) if d else date.today()
    except ValueError as exc:
        raise HTTPException(status_code=422, detail="Invalid date format. Expected YYYY-MM-DD.") from exc
    return mock.appointments_for_date(target)


@api_router.get("/dashboard/appointments-week")
async def get_appointments_week(user: dict = Depends(current_user)):
    today = date.today()
    return mock.appointments_range(today - timedelta(days=3), today + timedelta(days=3))


@api_router.get("/dashboard/invoices")
async def get_invoices(status: Optional[str] = None, limit: int = 100,
                       user: dict = Depends(current_user)):
    items = mock.invoices()
    if status:
        items = [i for i in items if i["status"] == status]
    return items[:limit]


async def _first_user_clinic(user_id: str) -> Optional[dict]:
    doc = await db.clinics.find_one({"owner_id": user_id}, {"_id": 0}, sort=[("created_at", 1)])
    return doc


@api_router.get("/dashboard/invoices/{invoice_id}")
async def get_invoice(invoice_id: str, user: dict = Depends(current_user)):
    clinic = await _first_user_clinic(user["id"])
    detail = mock.invoice_detail(invoice_id, clinic)
    if detail is None:
        raise HTTPException(status_code=404, detail="Invoice not found")
    return detail


@api_router.get("/dashboard/invoices/{invoice_id}/pdf")
async def download_invoice(invoice_id: str, user: dict = Depends(current_user)):
    clinic = await _first_user_clinic(user["id"])
    detail = mock.invoice_detail(invoice_id, clinic)
    if detail is None:
        raise HTTPException(status_code=404, detail="Invoice not found")
    pdf_bytes = render_invoice_pdf(detail)
    safe_name = detail["number"].replace("/", "-")
    return Response(
        content=pdf_bytes,
        media_type="application/pdf",
        headers={
            "Content-Disposition": f'attachment; filename="{safe_name}.pdf"',
            "Cache-Control": "no-store",
        },
    )


@api_router.get("/dashboard/meta")
async def get_meta(user: dict = Depends(current_user)):
    return {
        "providers": mock.PROVIDERS,
        "clinics": mock.CLINICS,
        "today": date.today().isoformat(),
    }


@api_router.get("/notifications")
async def list_notifications(user: dict = Depends(current_user)):
    """Recent activity for the topbar bell:
    - New bookings (next/today's appointments not yet completed)
    - Lead signups (especially when someone picks a pricing plan)
    """
    now = datetime.now(timezone.utc)
    items = []

    # Today's upcoming/new bookings
    today_appts = mock.appointments_for_date(date.today())
    for a in today_appts:
        if a["status"] in ("confirmed", "checked-in"):
            items.append({
                "id": f"book-{a['id']}",
                "type": "booking",
                "title": f"New booking · {a['patient']}",
                "body": f"{a['procedure']} with {a['provider_name']} at {a['start'][11:16]}",
                "created_at": a["start"],
                "unread": True,
                "icon": "calendar",
            })

    # Leads (with extra emphasis when a plan was picked)
    lead_docs = await db.leads.find({}, {"_id": 0}).sort("created_at", -1).limit(20).to_list(20)
    for ld in lead_docs:
        title = "New lead"
        body = f"{ld.get('name','someone')} · {ld.get('email','')}"
        if ld.get("plan"):
            title = f"💎 Plan selected · {ld['plan']}"
            body = f"{ld.get('name','someone')} chose {ld['plan']}"
        elif ld.get("intent") == "demo":
            title = "Demo requested"
        items.append({
            "id": f"lead-{ld['id']}",
            "type": "lead-plan" if ld.get("plan") else "lead",
            "title": title,
            "body": body,
            "created_at": ld.get("created_at", now.isoformat()),
            "unread": True,
            "icon": "user-plus",
            "plan": ld.get("plan"),
            "intent": ld.get("intent"),
        })

    items.sort(key=lambda x: x["created_at"], reverse=True)
    items = items[:15]
    unread_count = sum(1 for i in items if i["unread"])
    return {"items": items, "unread": unread_count}


app.include_router(api_router)
app.include_router(auth_router)
app.include_router(clinic_router)
app.include_router(assistant_router)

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


@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
