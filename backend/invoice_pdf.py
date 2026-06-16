"""Reportlab-based PDF generator for Aurora invoices.
Brand palette: dark green #023020, pale gold #D4A373, off-white #FBFBF9.
"""
from __future__ import annotations
from io import BytesIO
from typing import Dict, Any
from pathlib import Path

from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import mm
from reportlab.lib.utils import ImageReader
from reportlab.pdfgen import canvas
from reportlab.platypus import Table, TableStyle, Paragraph, Spacer, Frame, KeepInFrame
from reportlab.lib.enums import TA_LEFT, TA_RIGHT

LOGO_PATH = Path("/app/frontend/public/brand/logo-mark.png")

GREEN = colors.HexColor("#023020")
GOLD = colors.HexColor("#D4A373")
GOLD_SOFT = colors.HexColor("#F1E3D0")
INK = colors.HexColor("#023020")
MUTED = colors.HexColor("#697571")
PAPER = colors.HexColor("#FBFBF9")
LINE = colors.HexColor("#E5E7E2")


def _fmt_money(amount: float, currency: str = "EUR") -> str:
    sym = "€" if currency == "EUR" else "$"
    return f"{sym} {amount:,.2f}"


def _draw_fallback_mark(c, M, y):
    c.setFillColor(GREEN)
    c.circle(M + 5 * mm, y - 5 * mm, 5 * mm, stroke=0, fill=1)
    c.setFillColor(GOLD)
    c.circle(M + 5 * mm, y - 5 * mm, 1.4 * mm, stroke=0, fill=1)
    c.setFillColor(INK)
    c.setFont("Helvetica-Bold", 18)
    c.drawString(M + 13 * mm, y - 7 * mm, "Aurora")


def render_invoice_pdf(inv: Dict[str, Any]) -> bytes:
    buf = BytesIO()
    page_w, page_h = A4
    c = canvas.Canvas(buf, pagesize=A4)
    c.setTitle(f"Aurora · Invoice {inv['number']}")

    M = 18 * mm  # outer margin
    y = page_h - M

    # ---------- Brand mark + word ----------
    if LOGO_PATH.exists():
        try:
            c.drawImage(
                ImageReader(str(LOGO_PATH)),
                M, y - 18 * mm,
                width=18 * mm, height=18 * mm,
                preserveAspectRatio=True, mask="auto",
            )
            c.setFillColor(INK)
            c.setFont("Helvetica-Bold", 20)
            c.drawString(M + 22 * mm, y - 11 * mm, "Aurora")
        except Exception:
            _draw_fallback_mark(c, M, y)
    else:
        _draw_fallback_mark(c, M, y)

    # Invoice label (top right)
    c.setFillColor(GOLD)
    c.setFont("Helvetica-Bold", 8)
    c.drawRightString(page_w - M, y - 2 * mm, "INVOICE")
    c.setFillColor(INK)
    c.setFont("Helvetica-Bold", 16)
    c.drawRightString(page_w - M, y - 10 * mm, inv["number"])

    # ---------- Status pill ----------
    status = inv["status"].upper()
    pill_w = 28 * mm
    pill_h = 7 * mm
    pill_x = page_w - M - pill_w
    pill_y = y - 18 * mm
    status_color = {
        "PAID": colors.HexColor("#168057"),
        "PENDING": GOLD,
        "OVERDUE": colors.HexColor("#B23A48"),
    }.get(status, GOLD)
    c.setFillColor(status_color)
    c.roundRect(pill_x, pill_y, pill_w, pill_h, 3.5 * mm, stroke=0, fill=1)
    c.setFillColor(colors.white if status != "PENDING" else GREEN)
    c.setFont("Helvetica-Bold", 8)
    c.drawCentredString(pill_x + pill_w / 2, pill_y + 2.3 * mm, status)

    y -= 22 * mm

    # Gold separator
    c.setStrokeColor(GOLD)
    c.setLineWidth(1.2)
    c.line(M, y, page_w - M, y)
    y -= 10 * mm

    # ---------- From / To columns ----------
    col_w = (page_w - 2 * M) / 2 - 5 * mm
    clinic = inv["clinic"]
    patient = inv["patient"]
    addr = patient["address"]

    # From (clinic)
    c.setFillColor(GOLD)
    c.setFont("Helvetica-Bold", 8)
    c.drawString(M, y, "FROM")
    c.setFillColor(INK)
    c.setFont("Helvetica-Bold", 11)
    c.drawString(M, y - 5 * mm, clinic["name"])
    c.setFont("Helvetica", 9)
    c.setFillColor(MUTED)
    lines_from = [
        clinic["address"],
        f"{clinic['postal_code']} {clinic['city']}",
        clinic["country"],
        "",
        f"KVK · {clinic['kvk']}",
        f"BTW · {clinic['btw']}",
        f"IBAN · {clinic['iban']}",
        f"{clinic['email']} · {clinic['phone']}",
    ]
    yy = y - 10 * mm
    for ln in lines_from:
        c.drawString(M, yy, ln)
        yy -= 4.5 * mm

    # To (patient)
    right_x = M + col_w + 10 * mm
    c.setFillColor(GOLD)
    c.setFont("Helvetica-Bold", 8)
    c.drawString(right_x, y, "BILL TO")
    c.setFillColor(INK)
    c.setFont("Helvetica-Bold", 11)
    c.drawString(right_x, y - 5 * mm, patient["name"])
    c.setFont("Helvetica", 9)
    c.setFillColor(MUTED)
    lines_to = [
        addr["line1"],
        f"{addr['postal_code']} {addr['city']}",
        addr["country"],
        "",
        f"Provider · {inv['provider']['name']}",
        f"Treatment · {inv['appointment']['procedure']}",
        f"Treatment date · {inv['appointment']['date']}",
    ]
    yy = y - 10 * mm
    for ln in lines_to:
        c.drawString(right_x, yy, ln)
        yy -= 4.5 * mm

    # ---------- Dates row ----------
    y_meta = yy - 4 * mm
    c.setStrokeColor(LINE)
    c.setLineWidth(0.5)
    c.line(M, y_meta, page_w - M, y_meta)
    y_meta -= 8 * mm

    def meta_pair(x, label, value):
        c.setFillColor(GOLD)
        c.setFont("Helvetica-Bold", 7.5)
        c.drawString(x, y_meta + 4 * mm, label.upper())
        c.setFillColor(INK)
        c.setFont("Helvetica-Bold", 10)
        c.drawString(x, y_meta, value)

    meta_pair(M, "Invoice number", inv["number"])
    meta_pair(M + 55 * mm, "Issue date", inv["issued"])
    meta_pair(M + 110 * mm, "Due date", inv["due"])

    y = y_meta - 14 * mm

    # ---------- Line items table ----------
    head = ["Description", "Qty", "Unit (excl.)", "BTW", "Subtotal (excl.)", "Total (incl.)"]
    rows = [head]
    for it in inv["line_items"]:
        rows.append([
            it["description"],
            str(it["quantity"]),
            _fmt_money(it["unit_price_excl"]),
            f"{int(round(it['vat_rate'] * 100))}%",
            _fmt_money(it["subtotal_excl"]),
            _fmt_money(it["total_incl"]),
        ])

    col_widths = [62 * mm, 14 * mm, 26 * mm, 14 * mm, 30 * mm, 28 * mm]
    table = Table(rows, colWidths=col_widths, hAlign="LEFT")
    table.setStyle(TableStyle([
        # Header
        ("BACKGROUND", (0, 0), (-1, 0), GREEN),
        ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
        ("FONT", (0, 0), (-1, 0), "Helvetica-Bold", 8),
        ("TEXTCOLOR", (0, 0), (-1, 0), GOLD),
        ("LEFTPADDING", (0, 0), (-1, -1), 8),
        ("RIGHTPADDING", (0, 0), (-1, -1), 8),
        ("TOPPADDING", (0, 0), (-1, 0), 8),
        ("BOTTOMPADDING", (0, 0), (-1, 0), 8),
        # Body
        ("FONT", (0, 1), (-1, -1), "Helvetica", 9),
        ("TEXTCOLOR", (0, 1), (-1, -1), INK),
        ("ALIGN", (1, 0), (-1, -1), "RIGHT"),
        ("ALIGN", (0, 0), (0, -1), "LEFT"),
        ("TOPPADDING", (0, 1), (-1, -1), 7),
        ("BOTTOMPADDING", (0, 1), (-1, -1), 7),
        ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.white, PAPER]),
        ("LINEBELOW", (0, 0), (-1, -1), 0.4, LINE),
    ]))
    tw, th = table.wrap(page_w - 2 * M, y)
    table.drawOn(c, M, y - th)
    y = y - th - 8 * mm

    # ---------- Totals box ----------
    box_w = 78 * mm
    box_x = page_w - M - box_w
    box_lines = [
        ("Subtotal (excl. BTW)", _fmt_money(inv["subtotal_excl"])),
        (f"BTW {int(round(inv['vat_rate'] * 100))}%", _fmt_money(inv["vat_total"])),
    ]
    box_h = 8 * mm * (len(box_lines)) + 18 * mm
    c.setFillColor(PAPER)
    c.roundRect(box_x, y - box_h, box_w, box_h, 3 * mm, stroke=0, fill=1)

    yy = y - 7 * mm
    c.setFont("Helvetica", 9.5)
    for label, value in box_lines:
        c.setFillColor(MUTED)
        c.drawString(box_x + 6 * mm, yy, label)
        c.setFillColor(INK)
        c.drawRightString(box_x + box_w - 6 * mm, yy, value)
        yy -= 7 * mm

    # Total row (highlighted)
    c.setStrokeColor(GOLD)
    c.setLineWidth(0.6)
    c.line(box_x + 6 * mm, yy + 1 * mm, box_x + box_w - 6 * mm, yy + 1 * mm)
    yy -= 6 * mm
    c.setFillColor(GREEN)
    c.setFont("Helvetica-Bold", 11)
    c.drawString(box_x + 6 * mm, yy, "TOTAL (incl. BTW)")
    c.setFillColor(GREEN)
    c.setFont("Helvetica-Bold", 13)
    c.drawRightString(box_x + box_w - 6 * mm, yy, _fmt_money(inv["total_incl"]))

    y = y - box_h - 14 * mm

    # ---------- Payment note ----------
    c.setFillColor(GOLD)
    c.setFont("Helvetica-Bold", 8)
    c.drawString(M, y, "PAYMENT")
    c.setFillColor(MUTED)
    c.setFont("Helvetica", 9)
    note_lines = [
        f"Please transfer {_fmt_money(inv['total_incl'])} to {clinic['iban']} (Aurora Dental) by {inv['due']}.",
        f"Reference: {inv['number']}",
        "",
        inv["notes"],
    ]
    yy = y - 5 * mm
    for ln in note_lines:
        c.drawString(M, yy, ln)
        yy -= 4.5 * mm

    # ---------- Footer ----------
    c.setStrokeColor(LINE)
    c.setLineWidth(0.4)
    c.line(M, 22 * mm, page_w - M, 22 * mm)
    c.setFillColor(MUTED)
    c.setFont("Helvetica", 7.5)
    c.drawString(M, 16 * mm, f"{clinic['name']} · KVK {clinic['kvk']} · BTW {clinic['btw']}")
    c.setFillColor(GOLD)
    c.drawRightString(page_w - M, 16 * mm, "aurora-dental.app · invoicing")
    c.setFillColor(MUTED)
    c.drawCentredString(page_w / 2, 10 * mm, f"Page 1 of 1 · Generated by Aurora · {inv['number']}")

    c.showPage()
    c.save()
    return buf.getvalue()
