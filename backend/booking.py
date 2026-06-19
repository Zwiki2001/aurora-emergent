"""Owner-published slots + public patient booking endpoints.

Slot model: each slot is a one-off bookable timeslot for (clinic, provider).
When booked, slot.booked=True and an appointment is auto-created in the owner's workspace.
"""
from __future__ import annotations
import os
import uuid
import logging
from datetime import datetime, timezone, timedelta, date as date_cls
from typing import Optional, List, Dict, Any

from fastapi import APIRouter, Depends, HTTPException, Query
from pydantic import BaseModel, Field, ConfigDict, EmailStr

logger = logging.getLogger(__name__)


# ---------------- Models ----------------
class SlotBatchCreate(BaseModel):
    model_config = ConfigDict(extra="ignore")
    clinic_id: str
    provider_name: str = Field(..., min_length=1, max_length=120)
    date: str  # YYYY-MM-DD
    start_time: str  # HH:MM
    end_time: str  # HH:MM
    duration_min: int = Field(default=30, ge=10, le=240)
    procedure: Optional[str] = Field(default=None, max_length=160)
    price: float = Field(default=0, ge=0)


class SlotCreate(BaseModel):
    model_config = ConfigDict(extra="ignore")
    clinic_id: str
    provider_name: str
    start: datetime
    duration_min: int = 30
    procedure: Optional[str] = None
    price: float = 0


class PublicBooking(BaseModel):
    model_config = ConfigDict(extra="ignore")
    slot_id: str
    patient_name: str = Field(..., min_length=1, max_length=120)
    patient_email: EmailStr
    patient_phone: str = Field(..., min_length=5, max_length=40)
    reason: Optional[str] = Field(default=None, max_length=600)


class DayHours(BaseModel):
    model_config = ConfigDict(extra="ignore")
    open: bool = False
    start: str = "09:00"
    end: str = "17:00"


class ScheduleCreate(BaseModel):
    model_config = ConfigDict(extra="ignore")
    clinic_id: str
    provider_name: str = Field(..., min_length=1, max_length=120)
    # 7 entries: Mon, Tue, Wed, Thu, Fri, Sat, Sun
    week: List[DayHours] = Field(..., min_length=7, max_length=7)
    slot_duration_min: int = Field(default=30, ge=10, le=240)
    procedure: Optional[str] = Field(default=None, max_length=160)
    price: float = Field(default=0, ge=0)
    horizon_weeks: int = Field(default=6, ge=1, le=12)


def _hms(s: str) -> tuple[int, int]:
    h, m = s.split(":")
    return int(h), int(m)


def build_booking_routers(get_db, current_user):
    owner_router = APIRouter(prefix="/api/workspace/slots", tags=["slots"])
    sched_router = APIRouter(prefix="/api/workspace/schedules", tags=["schedules"])
    public_router = APIRouter(prefix="/api/public", tags=["public"])

    async def _materialize(db, schedule: dict) -> int:
        """Generate concrete slots for the next horizon_weeks from a schedule.
        Idempotent — won't duplicate existing slots."""
        today = date_cls.today()
        end_date = today + timedelta(weeks=schedule.get("horizon_weeks", 6))
        slot_dur = int(schedule.get("slot_duration_min", 30))
        week = schedule["week"]  # list of 7
        created = 0
        cur = today
        while cur <= end_date:
            day_cfg = week[cur.weekday()]  # 0=Mon ... 6=Sun
            if day_cfg.get("open"):
                try:
                    sh, sm = _hms(day_cfg["start"])
                    eh, em = _hms(day_cfg["end"])
                except (KeyError, ValueError):
                    cur += timedelta(days=1)
                    continue
                start_dt = datetime(cur.year, cur.month, cur.day, sh, sm, tzinfo=timezone.utc)
                end_dt = datetime(cur.year, cur.month, cur.day, eh, em, tzinfo=timezone.utc)
                t = start_dt
                while t + timedelta(minutes=slot_dur) <= end_dt:
                    iso = t.isoformat()
                    existing = await db.slots.find_one({
                        "owner_id": schedule["owner_id"],
                        "clinic_id": schedule["clinic_id"],
                        "provider_name": schedule["provider_name"],
                        "start": iso,
                    }, {"_id": 0, "id": 1})
                    if not existing:
                        await db.slots.insert_one({
                            "id": str(uuid.uuid4()),
                            "owner_id": schedule["owner_id"],
                            "clinic_id": schedule["clinic_id"],
                            "clinic_name": schedule["clinic_name"],
                            "provider_name": schedule["provider_name"],
                            "procedure": schedule.get("procedure"),
                            "price": float(schedule.get("price") or 0),
                            "start": iso,
                            "date": cur.isoformat(),
                            "duration_min": slot_dur,
                            "booked": False,
                            "booked_at": None,
                            "appointment_id": None,
                            "schedule_id": schedule["id"],
                            "created_at": datetime.now(timezone.utc).isoformat(),
                        })
                        created += 1
                    t += timedelta(minutes=slot_dur)
            cur += timedelta(days=1)
        return created

    # ---- Owner: create slots in bulk for a date range ----
    @owner_router.post("", status_code=201)
    async def create_slot_batch(payload: SlotBatchCreate, user: dict = Depends(current_user)):
        db = get_db()
        clinic = await db.clinics.find_one({"id": payload.clinic_id, "owner_id": user["id"]}, {"_id": 0})
        if not clinic:
            raise HTTPException(status_code=404, detail="Clinic not found")
        try:
            d = date_cls.fromisoformat(payload.date)
            sh, sm = _hms(payload.start_time)
            eh, em = _hms(payload.end_time)
        except (ValueError, AttributeError) as exc:
            raise HTTPException(status_code=422, detail="Invalid date or time format.") from exc
        start_dt = datetime(d.year, d.month, d.day, sh, sm, tzinfo=timezone.utc)
        end_dt = datetime(d.year, d.month, d.day, eh, em, tzinfo=timezone.utc)
        if end_dt <= start_dt:
            raise HTTPException(status_code=422, detail="End time must be after start time.")

        cur = start_dt
        created = []
        while cur + timedelta(minutes=payload.duration_min) <= end_dt:
            slot = {
                "id": str(uuid.uuid4()),
                "owner_id": user["id"],
                "clinic_id": clinic["id"],
                "clinic_name": clinic["name"],
                "provider_name": payload.provider_name.strip(),
                "procedure": (payload.procedure or "").strip() or None,
                "price": float(payload.price),
                "start": cur.isoformat(),
                "date": cur.date().isoformat(),
                "duration_min": payload.duration_min,
                "booked": False,
                "booked_at": None,
                "appointment_id": None,
                "created_at": datetime.now(timezone.utc).isoformat(),
            }
            created.append(slot)
            cur += timedelta(minutes=payload.duration_min)

        if created:
            await db.slots.insert_many(created)
            for c in created:
                c.pop("_id", None)
        return {"count": len(created), "slots": created}

    @owner_router.get("")
    async def list_slots(only_open: bool = False, user: dict = Depends(current_user)):
        db = get_db()
        q: Dict[str, Any] = {"owner_id": user["id"]}
        if only_open:
            q["booked"] = False
        docs = await db.slots.find(q, {"_id": 0}).sort("start", 1).to_list(2000)
        return docs

    @owner_router.delete("/{slot_id}", status_code=204)
    async def delete_slot(slot_id: str, user: dict = Depends(current_user)):
        db = get_db()
        # Only allow deleting unbooked slots
        res = await db.slots.delete_one({"id": slot_id, "owner_id": user["id"], "booked": False})
        if res.deleted_count == 0:
            raise HTTPException(status_code=404, detail="Slot not found or already booked")
        return None

    # ---- Owner: recurring weekly schedules ----
    @sched_router.post("", status_code=201)
    async def create_schedule(payload: ScheduleCreate, user: dict = Depends(current_user)):
        db = get_db()
        clinic = await db.clinics.find_one({"id": payload.clinic_id, "owner_id": user["id"]}, {"_id": 0})
        if not clinic:
            raise HTTPException(status_code=404, detail="Clinic not found")
        sched = {
            "id": str(uuid.uuid4()),
            "owner_id": user["id"],
            "clinic_id": clinic["id"],
            "clinic_name": clinic["name"],
            "provider_name": payload.provider_name.strip(),
            "week": [d.model_dump() for d in payload.week],
            "slot_duration_min": payload.slot_duration_min,
            "procedure": (payload.procedure or "").strip() or None,
            "price": float(payload.price),
            "horizon_weeks": payload.horizon_weeks,
            "active": True,
            "created_at": datetime.now(timezone.utc).isoformat(),
        }
        await db.schedules.insert_one(sched)
        sched.pop("_id", None)
        created = await _materialize(db, sched)
        return {"schedule": sched, "slots_created": created}

    @sched_router.get("")
    async def list_schedules(user: dict = Depends(current_user)):
        db = get_db()
        docs = await db.schedules.find({"owner_id": user["id"]}, {"_id": 0}).sort("created_at", -1).to_list(200)
        return docs

    @sched_router.delete("/{schedule_id}", status_code=204)
    async def delete_schedule(schedule_id: str, user: dict = Depends(current_user)):
        db = get_db()
        res = await db.schedules.delete_one({"id": schedule_id, "owner_id": user["id"]})
        if res.deleted_count == 0:
            raise HTTPException(status_code=404, detail="Schedule not found")
        # Remove future unbooked slots tied to this schedule
        await db.slots.delete_many({
            "schedule_id": schedule_id,
            "owner_id": user["id"],
            "booked": False,
            "start": {"$gte": datetime.now(timezone.utc).isoformat()},
        })
        return None

    @sched_router.post("/{schedule_id}/extend")
    async def extend_schedule(schedule_id: str, user: dict = Depends(current_user)):
        db = get_db()
        sched = await db.schedules.find_one({"id": schedule_id, "owner_id": user["id"]}, {"_id": 0})
        if not sched:
            raise HTTPException(status_code=404, detail="Schedule not found")
        created = await _materialize(db, sched)
        return {"slots_created": created}

    # ---- Public: clinics list & available slots ----
    @public_router.get("/clinics")
    async def public_clinics():
        db = get_db()
        # Show clinics that have at least one open future slot
        now_iso = datetime.now(timezone.utc).isoformat()
        cursor = db.slots.aggregate([
            {"$match": {"booked": False, "start": {"$gte": now_iso}}},
            {"$group": {"_id": "$clinic_id",
                        "clinic_name": {"$first": "$clinic_name"},
                        "open_slots": {"$sum": 1},
                        "next_slot": {"$min": "$start"}}},
        ])
        groups = {g["_id"]: g async for g in cursor}
        if not groups:
            return []
        clinic_docs = await db.clinics.find({"id": {"$in": list(groups.keys())}}, {"_id": 0}).to_list(200)
        out = []
        for c in clinic_docs:
            g = groups.get(c["id"])
            if not g:
                continue
            out.append({
                "id": c["id"],
                "name": c["name"],
                "city": c.get("city"),
                "address": c.get("address"),
                "open_slots": g["open_slots"],
                "next_slot": g["next_slot"],
            })
        out.sort(key=lambda x: x["next_slot"])
        return out

    @public_router.get("/clinics/{clinic_id}")
    async def public_clinic_detail(clinic_id: str):
        db = get_db()
        clinic = await db.clinics.find_one({"id": clinic_id}, {"_id": 0})
        if not clinic:
            raise HTTPException(status_code=404, detail="Clinic not found")
        # Strip private-only fields just in case
        return {
            "id": clinic["id"],
            "name": clinic["name"],
            "city": clinic.get("city"),
            "address": clinic.get("address"),
            "chairs": clinic.get("chairs"),
        }

    @public_router.get("/slots")
    async def public_slots(
        clinic_id: str = Query(...),
        from_date: Optional[str] = None,
        to_date: Optional[str] = None,
    ):
        db = get_db()
        q: Dict[str, Any] = {
            "clinic_id": clinic_id,
            "booked": False,
            "start": {"$gte": datetime.now(timezone.utc).isoformat()},
        }
        if from_date:
            q["start"]["$gte"] = from_date + "T00:00:00+00:00"
        if to_date:
            q["start"]["$lte"] = to_date + "T23:59:59+00:00"
        docs = await db.slots.find(q, {"_id": 0, "owner_id": 0}).sort("start", 1).to_list(500)
        return docs

    @public_router.post("/book")
    async def public_book(payload: PublicBooking):
        db = get_db()
        # Atomic claim — first writer wins
        now_iso = datetime.now(timezone.utc).isoformat()
        claimed = await db.slots.find_one_and_update(
            {"id": payload.slot_id, "booked": False},
            {"$set": {"booked": True, "booked_at": now_iso}},
            return_document=True,
            projection={"_id": 0},
        )
        if not claimed:
            raise HTTPException(status_code=409, detail="This slot was just taken. Please pick another time.")

        # Create the appointment in the owner's workspace
        appt = {
            "id": str(uuid.uuid4()),
            "owner_id": claimed["owner_id"],
            "patient_name": payload.patient_name.strip(),
            "patient_email": payload.patient_email.strip(),
            "patient_phone": payload.patient_phone.strip(),
            "clinic_id": claimed["clinic_id"],
            "clinic_name": claimed["clinic_name"],
            "provider_name": claimed["provider_name"],
            "procedure": claimed.get("procedure") or "Consultation",
            "price": float(claimed.get("price") or 0),
            "start": claimed["start"],
            "date": claimed["date"],
            "duration_min": claimed.get("duration_min", 30),
            "status": "confirmed",
            "notes": (payload.reason or "").strip() or None,
            "source": "public_booking",
            "slot_id": claimed["id"],
            "created_at": now_iso,
        }
        await db.appointments.insert_one(appt)
        appt.pop("_id", None)
        await db.slots.update_one({"id": claimed["id"]}, {"$set": {"appointment_id": appt["id"]}})

        # Notify owner + queue email/whatsapp
        when = datetime.fromisoformat(claimed["start"])
        when_str = when.strftime("%a %b %d · %H:%M")
        title = f"New booking · {appt['patient_name']}"
        body = (f"{appt['procedure']} with {appt['provider_name']} at {when_str} · "
                f"{appt['clinic_name']} · {appt['patient_email']} · {appt['patient_phone']}")
        await db.notifications.insert_one({
            "id": str(uuid.uuid4()),
            "owner_id": appt["owner_id"],
            "type": "appointment_created",
            "title": title,
            "body": body,
            "ref_id": appt["id"],
            "unread": True,
            "created_at": now_iso,
        })
        # Outbox messages
        admin_email = os.environ.get("ADMIN_NOTIFY_EMAIL") or os.environ.get("ADMIN_EMAIL")
        targets = [
            {"channel": "email", "to": admin_email} if admin_email else None,
            {"channel": "email", "to": appt["patient_email"]},
            {"channel": "whatsapp", "to": appt["patient_phone"]},
        ]
        for t in [x for x in targets if x]:
            await db.outbox.insert_one({
                "id": str(uuid.uuid4()),
                "owner_id": appt["owner_id"],
                "channel": t["channel"],
                "to": t["to"],
                "subject": title,
                "body": body,
                "ref_id": appt["id"],
                "status": "queued",
                "created_at": now_iso,
                "sent_at": None,
                "error": None,
            })

        return {
            "ok": True,
            "appointment_id": appt["id"],
            "when": claimed["start"],
            "clinic": claimed["clinic_name"],
            "provider": claimed["provider_name"],
            "procedure": claimed.get("procedure") or "Consultation",
            "price": claimed.get("price") or 0,
        }

    return owner_router, sched_router, public_router
