"""Deterministic mock data for the Aurora dashboard demo.
All numbers are seeded so the dashboard always shows consistent, lively data."""
from __future__ import annotations
import random
from datetime import date, datetime, time, timedelta, timezone
from typing import List, Dict, Any

SEED = 42

PROVIDERS = [
    {"id": "p1", "name": "Dr. Anya Patel", "role": "Dentist", "avatar": "AP"},
    {"id": "p2", "name": "Dr. Marco Romano", "role": "Dentist", "avatar": "MR"},
    {"id": "p3", "name": "Dr. Lin Liu", "role": "Orthodontist", "avatar": "LL"},
    {"id": "p4", "name": "Dr. Omar Khan", "role": "Dentist", "avatar": "OK"},
]

CLINICS = [
    {"id": "c1", "name": "Aurora Downtown"},
    {"id": "c2", "name": "Aurora Northside"},
]

PROCEDURES = [
    ("Cleaning", 120, 30),
    ("Filling", 240, 45),
    ("Crown", 850, 60),
    ("Root Canal", 950, 90),
    ("Extraction", 320, 45),
    ("Whitening", 380, 60),
    ("Implant Consult", 180, 30),
    ("Ortho Check-up", 150, 30),
]

PATIENT_FIRSTS = ["Sara", "John", "Maya", "Daniel", "Olivia", "Liam", "Aisha", "Noah", "Emma",
                  "Lucas", "Sofia", "Mason", "Layla", "Ethan", "Hana", "Zoe", "Arjun", "Maria",
                  "Diego", "Yara", "Ben", "Iris", "Theo", "Lara", "Ravi", "Nora"]
PATIENT_LASTS = ["R.", "L.", "P.", "K.", "M.", "S.", "T.", "C.", "G.", "B.", "N.", "D.", "F."]

STATUSES = ["confirmed", "checked-in", "completed", "no-show", "cancelled"]


def _rng_for(d: date) -> random.Random:
    """Deterministic RNG per date."""
    return random.Random(SEED + d.toordinal())


def _patient_name(rng: random.Random) -> str:
    return f"{rng.choice(PATIENT_FIRSTS)} {rng.choice(PATIENT_LASTS)}"


def appointments_for_date(d: date) -> List[Dict[str, Any]]:
    rng = _rng_for(d)
    today = date.today()
    is_today = d == today
    is_past = d < today
    n = rng.randint(18, 28)
    out = []
    slots = []
    cur = datetime.combine(d, time(8, 30))
    end = datetime.combine(d, time(18, 0))
    while cur < end and len(slots) < n:
        slots.append(cur)
        cur += timedelta(minutes=rng.choice([30, 45, 60]))
    for i, slot in enumerate(slots):
        proc_name, price, dur = rng.choice(PROCEDURES)
        provider = rng.choice(PROVIDERS)
        clinic = rng.choice(CLINICS)
        # Status logic
        if is_past:
            status = rng.choices(
                ["completed", "no-show", "cancelled"], weights=[85, 8, 7]
            )[0]
        elif is_today:
            # earlier slots completed, later confirmed
            now = datetime.now()
            if slot < now - timedelta(minutes=30):
                status = rng.choices(["completed", "no-show"], weights=[92, 8])[0]
            elif slot < now + timedelta(minutes=15):
                status = "checked-in"
            else:
                status = "confirmed"
        else:
            status = "confirmed"
        out.append({
            "id": f"appt-{d.isoformat()}-{i}",
            "patient": _patient_name(rng),
            "provider_id": provider["id"],
            "provider_name": provider["name"],
            "clinic_id": clinic["id"],
            "clinic_name": clinic["name"],
            "procedure": proc_name,
            "price": price,
            "duration_min": dur,
            "start": slot.replace(tzinfo=timezone.utc).isoformat(),
            "status": status,
            "date": d.isoformat(),
        })
    return out


def appointments_range(start: date, end: date) -> List[Dict[str, Any]]:
    out = []
    cur = start
    while cur <= end:
        out.extend(appointments_for_date(cur))
        cur += timedelta(days=1)
    return out


def _produced(appt: Dict[str, Any]) -> float:
    """Revenue produced (billed) for an appointment regardless of collection."""
    return float(appt["price"]) if appt["status"] in ("completed", "checked-in") else 0.0


def kpis(range_key: str = "today") -> Dict[str, Any]:
    today = date.today()
    if range_key == "today":
        appts = appointments_for_date(today)
        prev_appts = appointments_for_date(today - timedelta(days=7))
        label = "Today"
    elif range_key == "week":
        appts = appointments_range(today - timedelta(days=6), today)
        prev_appts = appointments_range(today - timedelta(days=13), today - timedelta(days=7))
        label = "Last 7 days"
    else:  # month
        appts = appointments_range(today - timedelta(days=29), today)
        prev_appts = appointments_range(today - timedelta(days=59), today - timedelta(days=30))
        label = "Last 30 days"

    revenue = sum(_produced(a) for a in appts)
    prev_revenue = sum(_produced(a) for a in prev_appts) or 1
    total = len(appts) or 1
    no_shows = sum(1 for a in appts if a["status"] == "no-show")
    cancellations = sum(1 for a in appts if a["status"] == "cancelled")
    completed = sum(1 for a in appts if a["status"] == "completed")
    rng = random.Random(SEED + today.toordinal())
    new_patients = rng.randint(3, 12) if range_key == "today" else rng.randint(20, 80)
    chair_util = round(min(96.0, 62 + (completed / total) * 38), 1)

    overdue = aging_buckets(range_key)["overdue_total"]
    return {
        "range": range_key,
        "label": label,
        "today_label": today.strftime("%A · %b %d"),
        "revenue": round(revenue, 2),
        "revenue_change_pct": round((revenue - prev_revenue) / prev_revenue * 100, 1),
        "appointments_total": len(appts),
        "appointments_completed": completed,
        "appointments_remaining": sum(1 for a in appts if a["status"] in ("confirmed", "checked-in")),
        "no_show_rate": round(no_shows / total * 100, 1),
        "no_shows": no_shows,
        "cancellations": cancellations,
        "new_patients": new_patients,
        "chair_utilization": chair_util,
        "overdue_amount": overdue,
    }


def revenue_trend(days: int = 30) -> List[Dict[str, Any]]:
    today = date.today()
    out = []
    for i in range(days - 1, -1, -1):
        d = today - timedelta(days=i)
        appts = appointments_for_date(d)
        billed = sum(_produced(a) for a in appts)
        rng = _rng_for(d)
        # Collected lags billed slightly
        collected = round(billed * rng.uniform(0.80, 0.95), 2)
        out.append({
            "date": d.isoformat(),
            "label": d.strftime("%b %d"),
            "billed": round(billed, 2),
            "collected": collected,
        })
    return out


def aging_buckets(range_key: str = "month") -> Dict[str, Any]:
    rng = random.Random(SEED + 7)
    buckets = [
        {"bucket": "0–30 days", "amount": rng.randint(18000, 26000)},
        {"bucket": "31–60 days", "amount": rng.randint(7000, 12000)},
        {"bucket": "61–90 days", "amount": rng.randint(3000, 6000)},
        {"bucket": "90+ days", "amount": rng.randint(1500, 3500)},
    ]
    overdue_total = sum(b["amount"] for b in buckets if b["bucket"] != "0–30 days")
    return {"buckets": buckets, "overdue_total": overdue_total}


def provider_performance() -> List[Dict[str, Any]]:
    today = date.today()
    appts = appointments_range(today - timedelta(days=29), today)
    out = []
    rng_global = random.Random(SEED + 1)
    for p in PROVIDERS:
        ps = [a for a in appts if a["provider_id"] == p["id"]]
        total = len(ps) or 1
        production = round(sum(_produced(a) for a in ps), 2)
        ns = sum(1 for a in ps if a["status"] == "no-show")
        util = round(60 + rng_global.uniform(0, 35), 1)
        out.append({
            **p,
            "appointments": len(ps),
            "production": production,
            "no_show_rate": round(ns / total * 100, 1),
            "chair_utilization": util,
            "patients": rng_global.randint(40, 110),
        })
    # Sort by production desc
    out.sort(key=lambda x: x["production"], reverse=True)
    return out


def invoices() -> List[Dict[str, Any]]:
    today = date.today()
    rng = random.Random(SEED + 99)
    appts = appointments_range(today - timedelta(days=90), today)
    out = []
    for a in appts:
        if _produced(a) <= 0:
            continue
        age = (today - date.fromisoformat(a["date"])).days
        # Status by age
        if age < 7:
            status = rng.choices(["paid", "pending"], weights=[60, 40])[0]
        elif age < 30:
            status = rng.choices(["paid", "pending"], weights=[78, 22])[0]
        elif age < 60:
            status = rng.choices(["paid", "overdue"], weights=[70, 30])[0]
        else:
            status = rng.choices(["paid", "overdue"], weights=[55, 45])[0]
        out.append({
            "id": f"inv-{a['id']}",
            "patient": a["patient"],
            "provider_name": a["provider_name"],
            "clinic_name": a["clinic_name"],
            "procedure": a["procedure"],
            "amount": a["price"],
            "issued": a["date"],
            "age_days": age,
            "status": status,
        })
    # Most recent first
    out.sort(key=lambda x: x["issued"], reverse=True)
    return out


def noshow_trend(days: int = 30) -> List[Dict[str, Any]]:
    today = date.today()
    out = []
    for i in range(days - 1, -1, -1):
        d = today - timedelta(days=i)
        appts = appointments_for_date(d)
        total = len(appts) or 1
        ns = sum(1 for a in appts if a["status"] == "no-show")
        out.append({
            "date": d.isoformat(),
            "label": d.strftime("%b %d"),
            "rate": round(ns / total * 100, 1),
            "count": ns,
        })
    return out
