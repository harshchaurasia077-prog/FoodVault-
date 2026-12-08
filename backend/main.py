import os, json, time, datetime as dt
import httpx
from fastapi import FastAPI, HTTPException, Header
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

SUPABASE_URL = os.environ["SUPABASE_URL"].rstrip("/")
SUPABASE_ANON_KEY = os.environ["SUPABASE_ANON_KEY"]
GROQ_API_KEY = os.environ["GROQ_API_KEY"]
GROQ_MODEL = os.getenv("GROQ_MODEL", "meta-llama/llama-4-scout-17b-16e-instruct")
ORIGINS = [o.strip() for o in os.getenv("ALLOWED_ORIGINS", "http://localhost:5173").split(",") if o.strip()]

app = FastAPI()
app.add_middleware(CORSMiddleware, allow_origins=ORIGINS, allow_methods=["GET", "POST"], allow_headers=["*"])

PROMPT = """You read photos of food packaging. Find ONLY the EXPIRY / BEST BEFORE / USE BY date. Ignore manufacturing, packed, MFG and batch dates.
Return ONLY JSON: {"found": bool, "date_text": string|null (the exact text you read), "expiry_date": "YYYY-MM-DD"|null, "kind": "expiry"|"best_before"|"use_by"|null, "confidence": "high"|"medium"|"low", "ambiguous": bool}
Rules: never guess or invent a date. If no date is visible or it is unreadable, found=false. If only month and year are printed, use the last day of that month. Two-digit years are 20xx. If a numeric date could be DD/MM or MM/DD and you cannot tell, set ambiguous=true and expiry_date=null. Today is {today}."""

class Body(BaseModel):
    image: str

hits: dict = {}
def rate_limit(uid: str, limit=30, window=3600):
    now = time.time()
    hits[uid] = [t for t in hits.get(uid, []) if now - t < window]
    if len(hits[uid]) >= limit:
        raise HTTPException(429, "Too many scans this hour. Try again later or enter the date manually.")
    hits[uid].append(now)

async def verify(auth: str | None) -> str:
    if not auth or not auth.lower().startswith("bearer "):
        raise HTTPException(401, "Please log in again.")
    async with httpx.AsyncClient(timeout=10) as c:
        r = await c.get(f"{SUPABASE_URL}/auth/v1/user", headers={"Authorization": auth, "apikey": SUPABASE_ANON_KEY})
    if r.status_code != 200:
        raise HTTPException(401, "Your session expired. Please log in again.")
    return r.json()["id"]

def clean(d: dict) -> dict:
    iso, out = d.get("expiry_date"), None
    try:
        x = dt.date.fromisoformat(iso) if isinstance(iso, str) else None
        t = dt.date.today()
        if x and t - dt.timedelta(days=366) <= x <= t + dt.timedelta(days=3650):
            out = iso
    except ValueError:
        pass
    conf = d.get("confidence") if d.get("confidence") in ("high", "medium", "low") else "low"
    return {"found": bool(d.get("found")) and out is not None, "date_text": d.get("date_text"),
            "expiry_date": out, "kind": d.get("kind"), "confidence": conf, "ambiguous": bool(d.get("ambiguous"))}

@app.get("/health")
def health():
    return {"ok": True}

@app.post("/api/expiry")
async def expiry(b: Body, authorization: str | None = Header(None)):
    rate_limit(await verify(authorization))
    if not b.image.startswith("data:image/") or len(b.image) > 5_500_000:
        raise HTTPException(400, "Image is missing or too large.")
    payload = {"model": GROQ_MODEL, "temperature": 0, "max_tokens": 300, "response_format": {"type": "json_object"},
               "messages": [{"role": "user", "content": [
                   {"type": "text", "text": PROMPT.replace("{today}", dt.date.today().isoformat())},
                   {"type": "image_url", "image_url": {"url": b.image}}]}]}
    try:
        async with httpx.AsyncClient(timeout=25) as c:
            r = await c.post("https://api.groq.com/openai/v1/chat/completions", headers={"Authorization": f"Bearer {GROQ_API_KEY}"}, json=payload)
    except httpx.HTTPError:
        raise HTTPException(502, "Could not reach the AI service. Try again.")
    if r.status_code == 429:
        raise HTTPException(429, "The AI service is busy. Try again shortly.")
    if r.status_code != 200:
        print("GROQ ERROR", r.status_code, r.text[:500])
        raise HTTPException(502, "AI service error. Try again or enter the date manually.")
    try:
        return clean(json.loads(r.json()["choices"][0]["message"]["content"]))
    except Exception:
        raise HTTPException(502, "The AI gave an unreadable answer. Try again.")
