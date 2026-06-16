"""One-off script: generate Aurora marketing imagery via Gemini Nano Banana.
Run: python /app/backend/generate_images.py
Saves PNGs into /app/frontend/public/generated/
"""
import asyncio
import base64
import os
import sys
from pathlib import Path
from dotenv import load_dotenv
from emergentintegrations.llm.chat import LlmChat, UserMessage

ROOT = Path(__file__).parent
load_dotenv(ROOT / ".env")

OUT_DIR = Path("/app/frontend/public/generated")
OUT_DIR.mkdir(parents=True, exist_ok=True)

API_KEY = os.getenv("EMERGENT_LLM_KEY")
MODEL = "gemini-3.1-flash-image-preview"

STYLE_GUIDE = (
    "Style: premium editorial photography or clean modern UI mockup, "
    "color palette dominated by dark forest green (#023020) and pale gold (#D4A373), "
    "off-white background (#FBFBF9), generous negative space, soft natural daylight, "
    "ultra-clean, minimal, high-end SaaS marketing aesthetic, 4k quality."
)

PROMPTS = {
    "hero-clinic": (
        "Wide editorial photograph of a bright, modern dental clinic reception with a small "
        "team of three friendly dental professionals (one dentist in white coat, two assistants) "
        "smiling subtly, soft warm daylight from large windows, pale wood and off-white walls, "
        "a single pale-gold accent (brass pendant lamp), no harsh shadows, candid premium magazine look. "
        + STYLE_GUIDE
    ),
    "hero-dashboard": (
        "A clean modern SaaS analytics dashboard UI for a dental clinic, light off-white background, "
        "dark forest green headings, pale gold accent highlights. Layout: top nav 'Aurora', left sidebar with icons, "
        "main area shows four KPI cards (Today's Revenue $8,240, Today's Appointments 24, Overdue Invoices 6, No-show Rate 4.2%), "
        "a large smooth line chart of weekly revenue with a pale gold gradient under the curve, "
        "and a vertical appointment list with patient names and statuses on the right. "
        "Rounded cards, soft shadows, very minimal, no logos. Render at 16:10 aspect ratio. "
        + STYLE_GUIDE
    ),
    "feature-1-daily": (
        "Dental clinic daily dashboard UI screenshot, light theme. Agenda-style timeline view "
        "from 8am to 6pm with appointment blocks in dark green and a few pale gold highlights for VIP, "
        "left column shows KPI tiles (revenue, no-shows, new patients, chair utilization), "
        "filter chips at top (Clinic, Dentist, Date). Rounded corners, minimal, premium. 16:10 aspect. "
        + STYLE_GUIDE
    ),
    "feature-2-performance": (
        "Performance scorecard dashboard UI for dental clinic, light theme, showing a table of "
        "dentists (Dr. Patel, Dr. Liu, Dr. Romano, Dr. Khan) with production, no-show %, and chair usage bars. "
        "Side-by-side comparison view with horizontal bars in pale gold and dark green. "
        "Clean typography, lots of whitespace. 16:10 aspect. "
        + STYLE_GUIDE
    ),
    "feature-3-revenue": (
        "Revenue and collections dashboard UI, light theme. Big number 'Collected $214,820' with a "
        "smaller 'Billed $268,500' below in dark green. Aging buckets bar chart (0-30, 31-60, 61-90, 90+) "
        "with pale gold and green bars. A small list of overdue invoices on the right. "
        "Minimal, premium fintech feel. 16:10 aspect. "
        + STYLE_GUIDE
    ),
    "feature-4-access": (
        "Role-based access settings UI for a dental SaaS, light theme. Three role cards side by side: "
        "Owner, Dentist, Reception, each with a list of toggled permissions (green check marks for allowed, "
        "muted dots for restricted). A user list table below with avatars and role badges in pale gold. "
        "Clean, minimal, organized. 16:10 aspect. "
        + STYLE_GUIDE
    ),
    "pain-illustration": (
        "Editorial-style flat vector illustration: a tired clinic owner sitting at a wooden desk "
        "surrounded by floating papers, sticky notes, and a chaotic laptop screen full of spreadsheets. "
        "Muted palette of off-white, soft sage, and pale gold, dark green linework. Calm minimal style, "
        "thin lines, lots of negative space, magazine illustration quality, no text on papers. "
        + STYLE_GUIDE
    ),
}


async def gen_one(name: str, prompt: str):
    out_path = OUT_DIR / f"{name}.png"
    if out_path.exists():
        print(f"[skip] {name} (already exists)")
        return
    print(f"[gen ] {name} ...")
    chat = LlmChat(
        api_key=API_KEY,
        session_id=f"aurora-{name}",
        system_message="You are a senior product designer rendering premium marketing visuals.",
    )
    chat.with_model("gemini", MODEL).with_params(modalities=["image", "text"])
    msg = UserMessage(text=prompt)
    try:
        _text, images = await chat.send_message_multimodal_response(msg)
    except Exception as exc:  # noqa: BLE001
        print(f"[fail] {name}: {exc}")
        return
    if not images:
        print(f"[warn] {name}: no image returned")
        return
    img = images[0]
    img_bytes = base64.b64decode(img["data"])
    out_path.write_bytes(img_bytes)
    print(f"[ok  ] {name} -> {out_path}  ({len(img_bytes)//1024} KB)")


async def main():
    only = sys.argv[1] if len(sys.argv) > 1 else None
    for name, prompt in PROMPTS.items():
        if only and only != name:
            continue
        await gen_one(name, prompt)


if __name__ == "__main__":
    asyncio.run(main())
