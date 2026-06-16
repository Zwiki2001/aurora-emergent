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


# ---------------- Invoice details (BTW / KVK / line items) ----------------
NL_VAT_RATE = 0.21

# Per-procedure line item templates with weights for each sub-service share of total
PROCEDURE_LINES = {
    "Cleaning": [("Periodic oral examination", 0.35), ("Scaling & polish", 0.45), ("Fluoride application", 0.20)],
    "Filling": [("Composite filling", 0.70), ("Local anaesthesia", 0.15), ("Diagnostic X-ray", 0.15)],
    "Crown": [("Crown · porcelain", 0.78), ("Tooth preparation", 0.12), ("Diagnostic X-ray", 0.10)],
    "Root Canal": [("Endodontic treatment", 0.72), ("Pulp diagnosis", 0.10), ("Sedation & anaesthesia", 0.10), ("Post-op X-ray", 0.08)],
    "Extraction": [("Tooth extraction", 0.78), ("Local anaesthesia", 0.12), ("Diagnostic X-ray", 0.10)],
    "Whitening": [("In-clinic whitening session", 0.85), ("Custom tray fitting", 0.15)],
    "Implant Consult": [("Implant consultation", 0.55), ("3D imaging", 0.45)],
    "Ortho Check-up": [("Orthodontic adjustment", 0.70), ("Progress evaluation", 0.30)],
}


def _patient_billing_address(name: str) -> Dict[str, str]:
    rng = random.Random(SEED + sum(ord(c) for c in name))
    streets = ["Keizersgracht", "Prinsengracht", "Herengracht", "Damrak", "Leidsestraat",
               "Singel", "Spuistraat", "Rokin", "Nieuwendijk", "Kalverstraat"]
    cities = [("Amsterdam", "1015 CJ"), ("Utrecht", "3511 LN"), ("Rotterdam", "3011 AD"),
              ("The Hague", "2511 CV"), ("Eindhoven", "5611 BA")]
    street = rng.choice(streets)
    nr = rng.randint(12, 240)
    city, postal = rng.choice(cities)
    return {
        "line1": f"{street} {nr}",
        "postal_code": postal,
        "city": city,
        "country": "Nederland",
    }


def _clinic_billing(clinic: Optional[Dict[str, Any]]) -> Dict[str, str]:
    """Stable KVK + BTW numbers for a clinic (or default Aurora clinic)."""
    if clinic is None:
        clinic = {"id": "default", "name": "Aurora Dental", "city": "Amsterdam", "address": "Herengracht 168"}
    rng = random.Random(SEED + sum(ord(c) for c in clinic.get("id", "default")))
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


def _find_appt(invoice_id: str) -> Optional[Dict[str, Any]]:
    """Reconstruct the source appointment from a stable invoice id."""
    # id = inv-appt-YYYY-MM-DD-IDX
    if not invoice_id.startswith("inv-appt-"):
        return None
    parts = invoice_id[len("inv-appt-"):].rsplit("-", 1)
    if len(parts) != 2:
        return None
    d_str, idx_str = parts
    try:
        d = date.fromisoformat(d_str)
        idx = int(idx_str)
    except ValueError:
        return None
    appts = appointments_for_date(d)
    return next((a for a in appts if a["id"] == f"appt-{d_str}-{idx}"), None)


def invoice_detail(invoice_id: str, clinic: Optional[Dict[str, Any]] = None) -> Optional[Dict[str, Any]]:
    appt = _find_appt(invoice_id)
    if appt is None:
        return None
    today = date.today()
    issued = date.fromisoformat(appt["date"])
    due = issued + timedelta(days=30)
    age = (today - issued).days

    # Reconstruct status (mirrors invoices() logic deterministically)
    rng_status = random.Random(SEED + 99 + sum(ord(c) for c in invoice_id))
    if age < 7:
        status = rng_status.choices(["paid", "pending"], weights=[60, 40])[0]
    elif age < 30:
        status = rng_status.choices(["paid", "pending"], weights=[78, 22])[0]
    elif age < 60:
        status = rng_status.choices(["paid", "overdue"], weights=[70, 30])[0]
    else:
        status = rng_status.choices(["paid", "overdue"], weights=[55, 45])[0]

    # Build line items — total INCLUDES VAT (Dutch convention: incl. BTW)
    total_incl = float(appt["price"])
    templates = PROCEDURE_LINES.get(appt["procedure"], [(appt["procedure"], 1.0)])
    qty_rng = random.Random(SEED + sum(ord(c) for c in invoice_id) + 13)
    raw_lines = []
    remaining = total_incl
    for i, (name, share) in enumerate(templates):
        if i == len(templates) - 1:
            line_total_incl = round(remaining, 2)
        else:
            line_total_incl = round(total_incl * share, 2)
            remaining -= line_total_incl
        qty = qty_rng.choice([1, 1, 1, 2])
        unit_price_incl = round(line_total_incl / qty, 2)
        unit_price_excl = round(unit_price_incl / (1 + NL_VAT_RATE), 2)
        line_total_excl = round(unit_price_excl * qty, 2)
        line_vat = round(line_total_incl - line_total_excl, 2)
        raw_lines.append({
            "description": name,
            "quantity": qty,
            "unit_price_excl": unit_price_excl,
            "unit_price_incl": unit_price_incl,
            "vat_rate": NL_VAT_RATE,
            "subtotal_excl": line_total_excl,
            "vat_amount": line_vat,
            "total_incl": line_total_incl,
        })

    subtotal_excl = round(sum(l["subtotal_excl"] for l in raw_lines), 2)
    vat_total = round(sum(l["vat_amount"] for l in raw_lines), 2)
    total = round(sum(l["total_incl"] for l in raw_lines), 2)

    invoice_number = "INV-" + invoice_id[len("inv-appt-"):].replace("-", "").upper()

    return {
        "id": invoice_id,
        "number": invoice_number,
        "status": status,
        "issued": issued.isoformat(),
        "due": due.isoformat(),
        "age_days": age,
        "currency": "EUR",
        "vat_rate": NL_VAT_RATE,
        "clinic": _clinic_billing(clinic),
        "provider": {
            "name": appt["provider_name"],
            "role": "Dentist",
        },
        "patient": {
            "name": appt["patient"],
            "address": _patient_billing_address(appt["patient"]),
        },
        "appointment": {
            "id": appt["id"],
            "date": appt["date"],
            "time": appt["start"],
            "procedure": appt["procedure"],
        },
        "line_items": raw_lines,
        "subtotal_excl": subtotal_excl,
        "vat_total": vat_total,
        "total_incl": total,
        "notes": "Thank you for trusting Aurora Dental with your care. Payment due within 30 days. "
                 "Please reference the invoice number when transferring.",
    }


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
