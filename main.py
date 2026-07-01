import os
import asyncio
import logging
from typing import Any, Dict, List, Optional


from dotenv import load_dotenv
load_dotenv() 

import requests
from fastapi import FastAPI, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, EmailStr, Field
from supabase import create_client

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


class RegisterRequest(BaseModel):
    name: str = Field(..., min_length=1)
    email: EmailStr
    business_function: str = Field(..., min_length=1)
    years_experience: int = Field(..., ge=0)


def determine_mentor(business_function: str, years_experience: int) -> str:
    bf = business_function.lower()
    if bf in ("sales", "marketing"):
        return "ALPHA"
    if years_experience >= 10 and ("tech" in bf or "senior" in bf):
        return "BETA"
    return "GAMMA"


def _extract_response_data(resp: Any) -> Any:
    # supabase-py may return an object with .data/.error or a dict
    if resp is None:
        return None
    if hasattr(resp, "data"):
        return resp.data
    if isinstance(resp, dict):
        return resp.get("data")
    return resp


app = FastAPI(title="Mentor Assignment API")

# CORS setup
allowed_origins = os.getenv("ALLOWED_ORIGINS", "*")
if allowed_origins.strip() == "*":
    origins = ["*"]
else:
    origins = [o.strip() for o in allowed_origins.split(",") if o.strip()]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
async def startup_event():
    supabase_url = os.getenv("SUPABASE_URL")
    supabase_key = os.getenv("SUPABASE_KEY")
    if not supabase_url or not supabase_key:
        logger.error("SUPABASE_URL and SUPABASE_KEY must be set in environment")
        raise RuntimeError("Missing Supabase configuration")

    app.state.supabase = create_client(supabase_url, supabase_key)
    logger.info("Supabase client initialized")


async def _send_webhook_async(url: str, payload: Dict[str, Any]) -> None:
    if not url:
        logger.debug("No webhook URL set; skipping webhook")
        return
    try:
        # run requests.post in a thread to avoid blocking the event loop
        def _post():
            try:
                resp = requests.post(url, json=payload, timeout=10)
                resp.raise_for_status()
                logger.info("Webhook delivered, status=%s", resp.status_code)
            except Exception:
                logger.exception("Failed to deliver webhook")

        await asyncio.to_thread(_post)
    except Exception:
        logger.exception("Unexpected error sending webhook")


@app.post("/api/register", status_code=status.HTTP_201_CREATED)
async def register_user(body: RegisterRequest):
    assigned = determine_mentor(body.business_function, body.years_experience)
    record = {
        "name": body.name,
        "email": body.email,
        "business_function": body.business_function,
        "years_experience": body.years_experience,
        "assigned_mentor": assigned,
    }

    supabase = getattr(app.state, "supabase", None)
    if supabase is None:
        logger.error("Supabase client not initialized")
        raise HTTPException(status_code=500, detail="Server not configured")

    try:
        resp = supabase.table("users").insert(record).execute()
    except Exception:
        logger.exception("Supabase insert failed")
        raise HTTPException(status_code=500, detail="Failed to save record")

    data = _extract_response_data(resp)
    if data is None:
        # in some cases supabase returns {'data': [...], 'error': None}
        if isinstance(resp, dict) and resp.get("error"):
            logger.error("Supabase error: %s", resp.get("error"))
            raise HTTPException(status_code=500, detail="Database error")


# Ensure the background worker always routes safely to your active n8n test route
# Check your .env file or rely on standard production routing
    webhook_url = os.getenv("N8N_WEBHOOK_URL", "")
        
    payload = {**record}
    if isinstance(data, list) and data:
        payload.update(data[0])
    elif isinstance(data, dict):
        payload.update(data)

    asyncio.create_task(_send_webhook_async(webhook_url, payload))

    return {"success": True, "record": payload}


@app.get("/api/users")
async def list_users():
    supabase = getattr(app.state, "supabase", None)
    if supabase is None:
        logger.error("Supabase client not initialized")
        raise HTTPException(status_code=500, detail="Server not configured")

    try:
        resp = supabase.table("users").select("*").order("created_at", desc=True).execute()
    except Exception:
        logger.exception("Supabase query failed")
        raise HTTPException(status_code=500, detail="Failed to fetch records")

    data = _extract_response_data(resp)
    return {"data": data or []}


if __name__ == "__main__":
    import uvicorn

    uvicorn.run("main:app", host="0.0.0.0", port=int(os.getenv("PORT", 8000)), log_level="info")
