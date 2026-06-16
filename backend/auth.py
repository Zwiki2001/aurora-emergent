"""Authentication + clinic ownership for Aurora.

Bearer-token JWT (Authorization: Bearer <token>) — chosen over httpOnly cookies so the
existing CORS=* config keeps working. Tokens live in localStorage on the frontend.
"""
from __future__ import annotations

import os
import uuid
import logging
from datetime import datetime, timezone, timedelta
from typing import Optional, List

import bcrypt
import jwt
from fastapi import APIRouter, Depends, HTTPException, Request, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from pydantic import BaseModel, EmailStr, Field, ConfigDict
from motor.motor_asyncio import AsyncIOMotorDatabase

logger = logging.getLogger(__name__)

JWT_ALGORITHM = "HS256"
ACCESS_TOKEN_TTL = timedelta(days=7)  # generous for a demo SaaS
bearer_scheme = HTTPBearer(auto_error=False)


# ---------------- Models ----------------
class UserCreate(BaseModel):
    model_config = ConfigDict(extra="ignore")
    email: EmailStr
    password: str = Field(..., min_length=8, max_length=128)
    name: str = Field(..., min_length=1, max_length=120)


class UserLogin(BaseModel):
    model_config = ConfigDict(extra="ignore")
    email: EmailStr
    password: str = Field(..., min_length=1, max_length=128)


class User(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str
    email: str
    name: str
    role: str = "owner"
    created_at: datetime


class AuthResponse(BaseModel):
    user: User
    access_token: str
    token_type: str = "bearer"


class ClinicCreate(BaseModel):
    model_config = ConfigDict(extra="ignore")
    name: str = Field(..., min_length=1, max_length=120)
    city: Optional[str] = Field(default=None, max_length=80)
    address: Optional[str] = Field(default=None, max_length=200)
    chairs: int = Field(default=3, ge=1, le=40)


class Clinic(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str
    owner_id: str
    name: str
    city: Optional[str] = None
    address: Optional[str] = None
    chairs: int = 3
    created_at: datetime


# ---------------- Crypto helpers ----------------
def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode("utf-8"), bcrypt.gensalt()).decode("utf-8")


def verify_password(plain: str, hashed: str) -> bool:
    try:
        return bcrypt.checkpw(plain.encode("utf-8"), hashed.encode("utf-8"))
    except ValueError:
        return False


def _jwt_secret() -> str:
    secret = os.environ.get("JWT_SECRET")
    if not secret:
        raise RuntimeError("JWT_SECRET not set")
    return secret


def create_access_token(user_id: str, email: str) -> str:
    payload = {
        "sub": user_id,
        "email": email,
        "exp": datetime.now(timezone.utc) + ACCESS_TOKEN_TTL,
        "iat": datetime.now(timezone.utc),
        "type": "access",
    }
    return jwt.encode(payload, _jwt_secret(), algorithm=JWT_ALGORITHM)


# ---------------- Dependency factory ----------------
def build_router(get_db):
    """get_db is a callable returning the AsyncIOMotorDatabase."""
    router = APIRouter(prefix="/api/auth", tags=["auth"])
    clinic_router = APIRouter(prefix="/api/clinics", tags=["clinics"])

    async def current_user(
        creds: Optional[HTTPAuthorizationCredentials] = Depends(bearer_scheme),
    ) -> dict:
        if creds is None or creds.scheme.lower() != "bearer":
            raise HTTPException(status_code=401, detail="Not authenticated")
        try:
            payload = jwt.decode(creds.credentials, _jwt_secret(), algorithms=[JWT_ALGORITHM])
        except jwt.ExpiredSignatureError:
            raise HTTPException(status_code=401, detail="Token expired")
        except jwt.InvalidTokenError:
            raise HTTPException(status_code=401, detail="Invalid token")
        if payload.get("type") != "access":
            raise HTTPException(status_code=401, detail="Invalid token type")
        db = get_db()
        user = await db.users.find_one({"id": payload["sub"]}, {"_id": 0, "password_hash": 0})
        if not user:
            raise HTTPException(status_code=401, detail="User not found")
        if isinstance(user.get("created_at"), str):
            user["created_at"] = datetime.fromisoformat(user["created_at"])
        return user

    # ---------------- Auth endpoints ----------------
    @router.post("/register", response_model=AuthResponse)
    async def register(payload: UserCreate):
        db = get_db()
        email = payload.email.lower().strip()
        existing = await db.users.find_one({"email": email})
        if existing:
            raise HTTPException(status_code=409, detail="An account with this email already exists.")
        user_doc = {
            "id": str(uuid.uuid4()),
            "email": email,
            "name": payload.name.strip(),
            "role": "owner",
            "password_hash": hash_password(payload.password),
            "created_at": datetime.now(timezone.utc).isoformat(),
        }
        await db.users.insert_one(user_doc)
        public = {k: v for k, v in user_doc.items() if k != "password_hash"}
        public["created_at"] = datetime.fromisoformat(public["created_at"])
        token = create_access_token(user_doc["id"], email)
        return AuthResponse(user=User(**public), access_token=token)

    @router.post("/login", response_model=AuthResponse)
    async def login(payload: UserLogin):
        db = get_db()
        email = payload.email.lower().strip()
        user = await db.users.find_one({"email": email})
        if not user or not verify_password(payload.password, user.get("password_hash", "")):
            raise HTTPException(status_code=401, detail="Incorrect email or password.")
        public = {k: v for k, v in user.items() if k not in ("password_hash", "_id")}
        if isinstance(public.get("created_at"), str):
            public["created_at"] = datetime.fromisoformat(public["created_at"])
        token = create_access_token(user["id"], email)
        return AuthResponse(user=User(**public), access_token=token)

    @router.get("/me", response_model=User)
    async def me(user: dict = Depends(current_user)):
        return User(**user)

    # ---------------- Clinics endpoints ----------------
    @clinic_router.get("", response_model=List[Clinic])
    async def list_clinics(user: dict = Depends(current_user)):
        db = get_db()
        docs = await db.clinics.find({"owner_id": user["id"]}, {"_id": 0}).sort("created_at", -1).to_list(200)
        for d in docs:
            if isinstance(d.get("created_at"), str):
                d["created_at"] = datetime.fromisoformat(d["created_at"])
        return docs

    @clinic_router.post("", response_model=Clinic, status_code=201)
    async def create_clinic(payload: ClinicCreate, user: dict = Depends(current_user)):
        db = get_db()
        doc = {
            "id": str(uuid.uuid4()),
            "owner_id": user["id"],
            "name": payload.name.strip(),
            "city": (payload.city or "").strip() or None,
            "address": (payload.address or "").strip() or None,
            "chairs": payload.chairs,
            "created_at": datetime.now(timezone.utc).isoformat(),
        }
        await db.clinics.insert_one(doc)
        doc["created_at"] = datetime.fromisoformat(doc["created_at"])
        return doc

    @clinic_router.delete("/{clinic_id}", status_code=204)
    async def delete_clinic(clinic_id: str, user: dict = Depends(current_user)):
        db = get_db()
        result = await db.clinics.delete_one({"id": clinic_id, "owner_id": user["id"]})
        if result.deleted_count == 0:
            raise HTTPException(status_code=404, detail="Clinic not found")
        return None

    return router, clinic_router, current_user


# ---------------- Seed ----------------
async def seed_admin(db: AsyncIOMotorDatabase) -> None:
    email = os.environ.get("ADMIN_EMAIL", "").lower().strip()
    password = os.environ.get("ADMIN_PASSWORD", "")
    name = os.environ.get("ADMIN_NAME", "Admin")
    if not email or not password:
        logger.info("ADMIN_EMAIL/ADMIN_PASSWORD not set, skipping seed")
        return
    existing = await db.users.find_one({"email": email})
    if existing is None:
        await db.users.insert_one({
            "id": str(uuid.uuid4()),
            "email": email,
            "name": name,
            "role": "owner",
            "password_hash": hash_password(password),
            "created_at": datetime.now(timezone.utc).isoformat(),
        })
        logger.info("Seeded admin user %s", email)
    elif not verify_password(password, existing.get("password_hash", "")):
        await db.users.update_one(
            {"email": email},
            {"$set": {"password_hash": hash_password(password), "name": name}},
        )
        logger.info("Updated admin password for %s", email)


async def ensure_indexes(db: AsyncIOMotorDatabase) -> None:
    await db.users.create_index("email", unique=True)
    await db.users.create_index("id", unique=True)
    await db.clinics.create_index("owner_id")
    await db.clinics.create_index("id", unique=True)
