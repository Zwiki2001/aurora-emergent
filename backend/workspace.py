"""Real (per-user) data model for Aurora — clinics → providers → appointments → invoices.

Replaces the synthetic mock layer for any authenticated workspace.
The mock module is kept around as a reference but no longer drives the dashboards.
"""
from __future__ import annotations
import os
import uuid
import logging
from datetime import datetime, timezone, timedelta, date
from typing import Optional, List, Dict, Any

from fastapi import APIRouter, Depends, HTTPException, Query
from pydantic import BaseModel, Field, ConfigDict
from motor.motor_asyncio import AsyncIOMotorDatabase

logger = logging.getLogger(__name__)


# ---------------- Models ----------------
class AppointmentCreate(BaseModel):
    model_config = ConfigDict(extra="ignore")
    patient_name: str = Field(..., min_length=1, max_length=120)
    patient_email: Optional[str] = Field(default=None, max_length=200)
    patient_phone: Optional[str] = Field(default=None, max_length=40)
    clinic_id: str
    provider_name: str = Field(..., min_length=1, max_length=120)
    procedure: str = Field(..., min_length=1, max_length=160)
    price: float = Field(..., ge=0)
    start: datetime
    duration_min: int = Field(default=30, ge=5, le=480)
    status: str = Field(default="confirmed")
    notes: Optional[str] = Field(default=None, max_length=1000)


class AppointmentUpdate(BaseModel):
    model_config = ConfigDict(extra="ignore")
    status: Optional[str] = None
    procedure: Optional[str] = None
    price: Optional[float] = None
    notes: Optional[str] = None


VALID_STATUSES = {"confirmed", "checked-in", "completed", "no-show", "cancelled"}


# ---------------- Notification + outbox helpers ----------------
async def _emit_notification(db: AsyncIOMotorDatabase, *, owner_id: str, type_: str, title: str, body: str,
                              ref_id: Optional[str] = None, channel_email: Optional[str] = None,
                              channel_whatsapp: Optional[str] = None) -> None:
    now = datetime.now(timezone.utc).isoformat()
    notif = {
        "id": str(uuid.uuid4()),
        "owner_id": owner_id,
        "type": type_,
        "title": title,
        "body": body,
        "ref_id": ref_id,
        "unread": True,
        "created_at": now,
    }
    await db.notifications.insert_one(notif)

    # Outbox: stored for later email + whatsapp dispatch
    outbox_targets = []
    if channel_email:
        outbox_targets.append({"channel": "email", "to": channel_email})
    if channel_whatsapp:
        outbox_targets.append({"channel": "whatsapp", "to": channel_whatsapp})
    # Always queue an email to the admin
    admin_email = os.environ.get("ADMIN_NOTIFY_EMAIL") or os.environ.get("ADMIN_EMAIL")
    if admin_email:
        outbox_targets.append({"channel": "email", "to": admin_email})

    for t in outbox_targets:
        await db.outbox.insert_one({
            "id": str(uuid.uuid4()),
            "owner_id": owner_id,
            "channel": t["channel"],
            "to": t["to"],
            "subject": title,
            "body": body,
            "ref_id": ref_id,
            "status": "queued",
            "created_at": now,
            "sent_at": None,
            "error": None,
        })


def _hydrate(doc: dict) -> dict:
    for k, v in list(doc.items()):
        if isinstance(v, str) and k in ("start", "created_at", "updated_at"):
            try:
                doc[k] = datetime.fromisoformat(v)
            except ValueError:
                pass
    return doc


# ---------------- Router factory ----------------
def build_workspace_router(get_db, current_user):
    router = APIRouter(prefix="/api/workspace", tags=["workspace"])
    notif_router = APIRouter(prefix="/api/notifications", tags=["notifications"])

    async def _owned_clinic(db, clinic_id: str, user_id: str) -> dict:
        c = await db.clinics.find_one({"id": clinic_id, "owner_id": user_id})
        if not c:
            raise HTTPException(status_code=404, detail="Clinic not found")
        return c

    # ---- Appointments ----
    @router.get("/appointments")
    async def list_appointments(
        clinic_id: Optional[str] = None,
        on_date: Optional[str] = None,
        from_date: Optional[str] = None,
        to_date: Optional[str] = None,
        status: Optional[str] = None,
        limit: int = 500,
        user: dict = Depends(current_user),
    ):
        db = get_db()
        q: Dict[str, Any] = {"owner_id": user["id"]}
        if clinic_id:
            q["clinic_id"] = clinic_id
        if on_date:
            q["date"] = on_date
        elif from_date or to_date:
            d: Dict[str, Any] = {}
            if from_date:
                d["$gte"] = from_date
            if to_date:
                d["$lte"] = to_date
            q["date"] = d
        if status:
            q["status"] = status
        docs = await db.appointments.find(q, {"_id": 0}).sort("start", 1).to_list(limit)
        for d in docs:
            _hydrate(d)
        return docs

    @router.post("/appointments", status_code=201)
    async def create_appointment(payload: AppointmentCreate, user: dict = Depends(current_user)):
        db = get_db()
        clinic = await _owned_clinic(db, payload.clinic_id, user["id"])
        if payload.status not in VALID_STATUSES:
            raise HTTPException(status_code=422, detail=f"Invalid status. Use one of: {sorted(VALID_STATUSES)}")
        start_iso = payload.start.isoformat()
        d_iso = payload.start.date().isoformat()
        doc = {
            "id": str(uuid.uuid4()),
            "owner_id": user["id"],
            "patient_name": payload.patient_name.strip(),
            "patient_email": (payload.patient_email or "").strip() or None,
            "patient_phone": (payload.patient_phone or "").strip() or None,
            "clinic_id": clinic["id"],
            "clinic_name": clinic["name"],
            "provider_name": payload.provider_name.strip(),
            "procedure": payload.procedure.strip(),
            "price": float(payload.price),
            "start": start_iso,
            "date": d_iso,
            "duration_min": payload.duration_min,
            "status": payload.status,
            "notes": (payload.notes or "").strip() or None,
            "created_at": datetime.now(timezone.utc).isoformat(),
        }
        await db.appointments.insert_one(doc)
        doc.pop("_id", None)
        # Auto-create a pending invoice when completed at creation time
        if doc["status"] == "completed" and doc["price"] > 0:
            await _ensure_invoice(db, doc)
            doc.pop("_id", None)
        # Notification
        time_str = payload.start.strftime("%a %b %d · %H:%M")
        await _emit_notification(
            db,
            owner_id=user["id"],
            type_="appointment_created",
            title=f"New appointment · {doc['patient_name']}",
            body=f"{doc['procedure']} with {doc['provider_name']} at {time_str} · {clinic['name']}",
            ref_id=doc["id"],
            channel_email=doc["patient_email"],
            channel_whatsapp=doc["patient_phone"],
        )
        _hydrate(doc)
        return doc

    @router.patch("/appointments/{appt_id}")
    async def update_appointment(appt_id: str, payload: AppointmentUpdate, user: dict = Depends(current_user)):
        db = get_db()
        appt = await db.appointments.find_one({"id": appt_id, "owner_id": user["id"]}, {"_id": 0})
        if not appt:
            raise HTTPException(status_code=404, detail="Appointment not found")
        update = {k: v for k, v in payload.model_dump(exclude_unset=True).items() if v is not None}
        if "status" in update and update["status"] not in VALID_STATUSES:
            raise HTTPException(status_code=422, detail="Invalid status")
        if update:
            update["updated_at"] = datetime.now(timezone.utc).isoformat()
            await db.appointments.update_one({"id": appt_id, "owner_id": user["id"]}, {"$set": update})
            appt.update(update)
        # Auto-invoice when completed
        if appt.get("status") == "completed" and appt.get("price", 0) > 0:
            await _ensure_invoice(db, appt)
        _hydrate(appt)
        return appt

    @router.delete("/appointments/{appt_id}", status_code=204)
    async def delete_appointment(appt_id: str, user: dict = Depends(current_user)):
        db = get_db()
        res = await db.appointments.delete_one({"id": appt_id, "owner_id": user["id"]})
        if res.deleted_count == 0:
            raise HTTPException(status_code=404, detail="Appointment not found")
        await db.invoices.delete_many({"appointment_id": appt_id, "owner_id": user["id"]})
        return None

    # ---- Invoices (auto-generated when an appointment is completed) ----
    async def _ensure_invoice(db, appt: dict) -> dict:
        existing = await db.invoices.find_one({"appointment_id": appt["id"], "owner_id": appt["owner_id"]}, {"_id": 0})
        if existing:
            return existing
        now = datetime.now(timezone.utc)
        issued = appt.get("date") or now.date().isoformat()
        try:
            due = (date.fromisoformat(issued) + timedelta(days=30)).isoformat()
        except Exception:
            due = (now + timedelta(days=30)).date().isoformat()
        invoice = {
            "id": str(uuid.uuid4()),
            "number": "INV-" + datetime.now(timezone.utc).strftime("%Y%m%d") + "-" + appt["id"][:4].upper(),
            "owner_id": appt["owner_id"],
            "appointment_id": appt["id"],
            "clinic_id": appt["clinic_id"],
            "clinic_name": appt.get("clinic_name", ""),
            "patient": appt["patient_name"],
            "provider_name": appt["provider_name"],
            "procedure": appt["procedure"],
            "amount": float(appt["price"]),
            "issued": issued,
            "due": due,
            "status": "pending",
            "created_at": now.isoformat(),
        }
        await db.invoices.insert_one(invoice)
        invoice.pop("_id", None)
        return invoice

    @router.get("/invoices")
    async def list_invoices(status: Optional[str] = None, limit: int = 500, user: dict = Depends(current_user)):
        db = get_db()
        q: Dict[str, Any] = {"owner_id": user["id"]}
        if status:
            q["status"] = status
        docs = await db.invoices.find(q, {"_id": 0}).sort("issued", -1).to_list(limit)
        today = date.today()
        for d in docs:
            try:
                d["age_days"] = (today - date.fromisoformat(d["issued"])).days
            except Exception:
                d["age_days"] = 0
        return docs

    @router.patch("/invoices/{invoice_id}")
    async def update_invoice(invoice_id: str, status: str, user: dict = Depends(current_user)):
        if status not in ("paid", "pending", "overdue"):
            raise HTTPException(status_code=422, detail="Invalid status")
        db = get_db()
        res = await db.invoices.update_one(
            {"id": invoice_id, "owner_id": user["id"]},
            {"$set": {"status": status, "updated_at": datetime.now(timezone.utc).isoformat()}}
        )
        if res.matched_count == 0:
            raise HTTPException(status_code=404, detail="Invoice not found")
        doc = await db.invoices.find_one({"id": invoice_id}, {"_id": 0})
        return doc

    # ---- KPIs / dashboards (real data) ----
    def _money(items, key="price"):
        return round(sum(float(i.get(key, 0) or 0) for i in items), 2)

    @router.get("/kpis")
    async def workspace_kpis(range: str = Query("today", pattern="^(today|week|month)$"),
                              user: dict = Depends(current_user)):
        db = get_db()
        today = date.today()
        if range == "today":
            start = today
            label = "Today"
            today_label = today.strftime("%A · %b %d")
        elif range == "week":
            start = today - timedelta(days=6)
            label = "Last 7 days"
            today_label = today.strftime("%A · %b %d")
        else:
            start = today - timedelta(days=29)
            label = "Last 30 days"
            today_label = today.strftime("%A · %b %d")

        q = {"owner_id": user["id"], "date": {"$gte": start.isoformat(), "$lte": today.isoformat()}}
        appts = await db.appointments.find(q, {"_id": 0}).to_list(2000)

        # Prior period
        span = (today - start).days + 1
        prior_start = start - timedelta(days=span)
        prior_end = start - timedelta(days=1)
        prior_q = {"owner_id": user["id"], "date": {"$gte": prior_start.isoformat(), "$lte": prior_end.isoformat()}}
        prior_appts = await db.appointments.find(prior_q, {"_id": 0}).to_list(2000)

        def revenue(items):
            return _money([a for a in items if a.get("status") in ("completed", "checked-in")])
        rev = revenue(appts)
        prev_rev = revenue(prior_appts) or 1

        total = max(1, len(appts))
        no_show = sum(1 for a in appts if a.get("status") == "no-show")
        cancellations = sum(1 for a in appts if a.get("status") == "cancelled")
        completed = sum(1 for a in appts if a.get("status") == "completed")
        remaining = sum(1 for a in appts if a.get("status") in ("confirmed", "checked-in"))
        patients = len({a.get("patient_name") for a in appts if a.get("patient_name")})

        # Overdue amount from invoices >30d old + status=pending|overdue
        cutoff = (today - timedelta(days=30)).isoformat()
        overdue_docs = await db.invoices.find(
            {"owner_id": user["id"], "status": {"$in": ["pending", "overdue"]}, "issued": {"$lt": cutoff}},
            {"_id": 0},
        ).to_list(2000)
        overdue_amount = _money(overdue_docs, "amount")

        return {
            "range": range,
            "label": label,
            "today_label": today_label,
            "revenue": rev,
            "revenue_change_pct": round((rev - prev_rev) / prev_rev * 100, 1) if prev_rev else 0,
            "appointments_total": len(appts),
            "appointments_completed": completed,
            "appointments_remaining": remaining,
            "no_show_rate": round(no_show / total * 100, 1),
            "no_shows": no_show,
            "cancellations": cancellations,
            "new_patients": patients,
            "chair_utilization": 0.0,  # n/a without chair count
            "overdue_amount": overdue_amount,
        }

    @router.get("/revenue-trend")
    async def workspace_revenue_trend(days: int = 14, user: dict = Depends(current_user)):
        db = get_db()
        today = date.today()
        start = today - timedelta(days=days - 1)
        appts = await db.appointments.find(
            {"owner_id": user["id"], "date": {"$gte": start.isoformat(), "$lte": today.isoformat()}},
            {"_id": 0},
        ).to_list(5000)
        invoices = await db.invoices.find(
            {"owner_id": user["id"], "issued": {"$gte": start.isoformat(), "$lte": today.isoformat()}},
            {"_id": 0},
        ).to_list(5000)
        by_day: Dict[str, Dict[str, float]] = {}
        cur = start
        while cur <= today:
            by_day[cur.isoformat()] = {"billed": 0.0, "collected": 0.0}
            cur += timedelta(days=1)
        for a in appts:
            if a.get("status") in ("completed", "checked-in"):
                by_day.setdefault(a["date"], {"billed": 0.0, "collected": 0.0})["billed"] += float(a.get("price") or 0)
        for inv in invoices:
            if inv.get("status") == "paid":
                by_day.setdefault(inv["issued"], {"billed": 0.0, "collected": 0.0})["collected"] += float(inv.get("amount") or 0)
        return [
            {"date": d, "label": date.fromisoformat(d).strftime("%b %d"),
             "billed": round(v["billed"], 2), "collected": round(v["collected"], 2)}
            for d, v in sorted(by_day.items())
        ]

    @router.get("/aging")
    async def workspace_aging(user: dict = Depends(current_user)):
        db = get_db()
        today = date.today()
        invoices = await db.invoices.find(
            {"owner_id": user["id"], "status": {"$in": ["pending", "overdue"]}},
            {"_id": 0},
        ).to_list(5000)
        buckets = {"0–30 days": 0.0, "31–60 days": 0.0, "61–90 days": 0.0, "90+ days": 0.0}
        for inv in invoices:
            try:
                age = (today - date.fromisoformat(inv["issued"])).days
            except Exception:
                age = 0
            amt = float(inv.get("amount") or 0)
            if age <= 30:
                buckets["0–30 days"] += amt
            elif age <= 60:
                buckets["31–60 days"] += amt
            elif age <= 90:
                buckets["61–90 days"] += amt
            else:
                buckets["90+ days"] += amt
        ordered = [{"bucket": k, "amount": round(v, 2)} for k, v in buckets.items()]
        overdue_total = round(sum(b["amount"] for b in ordered if b["bucket"] != "0–30 days"), 2)
        return {"buckets": ordered, "overdue_total": overdue_total}

    @router.get("/providers")
    async def workspace_providers(user: dict = Depends(current_user)):
        db = get_db()
        today = date.today()
        start = today - timedelta(days=29)
        appts = await db.appointments.find(
            {"owner_id": user["id"], "date": {"$gte": start.isoformat(), "$lte": today.isoformat()}},
            {"_id": 0},
        ).to_list(5000)
        by_prov: Dict[str, Dict[str, Any]] = {}
        for a in appts:
            name = a.get("provider_name") or "Unassigned"
            slot = by_prov.setdefault(name, {"name": name, "role": "Dentist", "avatar": "".join(p[0] for p in name.split())[:2].upper(),
                                            "appointments": 0, "production": 0.0, "no_shows": 0, "patients": set()})
            slot["appointments"] += 1
            if a.get("status") in ("completed", "checked-in"):
                slot["production"] += float(a.get("price") or 0)
            if a.get("status") == "no-show":
                slot["no_shows"] += 1
            if a.get("patient_name"):
                slot["patients"].add(a["patient_name"])
        out = []
        for v in by_prov.values():
            total = max(1, v["appointments"])
            out.append({
                "id": v["name"],
                "name": v["name"],
                "role": v["role"],
                "avatar": v["avatar"],
                "appointments": v["appointments"],
                "production": round(v["production"], 2),
                "no_show_rate": round(v["no_shows"] / total * 100, 1),
                "chair_utilization": 0.0,
                "patients": len(v["patients"]),
            })
        out.sort(key=lambda x: x["production"], reverse=True)
        return out

    # ---- Notifications ----
    @notif_router.get("")
    async def list_notifications_real(user: dict = Depends(current_user)):
        db = get_db()
        docs = await db.notifications.find({"owner_id": user["id"]}, {"_id": 0}).sort("created_at", -1).limit(50).to_list(50)
        unread = sum(1 for d in docs if d.get("unread"))
        return {"items": [{
            "id": d["id"],
            "type": d.get("type"),
            "title": d.get("title"),
            "body": d.get("body"),
            "created_at": d.get("created_at"),
            "unread": d.get("unread", True),
            "icon": "calendar" if d.get("type") == "appointment_created" else "user-plus",
        } for d in docs], "unread": unread}

    @notif_router.post("/mark-read")
    async def mark_read(user: dict = Depends(current_user)):
        db = get_db()
        await db.notifications.update_many({"owner_id": user["id"], "unread": True}, {"$set": {"unread": False}})
        return {"ok": True}

    return router, notif_router
