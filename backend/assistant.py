"""LLM assistant for the Aurora dashboard.

Uses the Emergent Universal LLM key + emergentintegrations library.
Streams responses as Server-Sent Events.
"""
from __future__ import annotations
import os
import json
import logging
from typing import List, Dict, Any, Optional

from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import StreamingResponse
from pydantic import BaseModel, Field, ConfigDict
from emergentintegrations.llm.chat import LlmChat, UserMessage, TextDelta, StreamDone

logger = logging.getLogger(__name__)

SYSTEM_PROMPT = """You are Aurora, the AI operations assistant for a dental clinic owner.

Your job: help the owner understand and act on their clinic's numbers — revenue, appointments,
no-shows, A/R, providers — in plain, calm, decisive language. Be brief (2–4 short paragraphs max).
Use bullet points and bold sparingly. Never invent numbers — if the user hasn't given you data,
ask one short question to get it, or tell them which dashboard view will show it.

Tone: warm, confident, practical. Speak like a smart head of operations who's been at the clinic
for years. Use Dutch context only when relevant (BTW, KVK, iDEAL, AVG). Never use emojis.

If asked to draft messages (patient reminders, payment follow-ups, team announcements):
- Keep them under 60 words.
- Sign as "Aurora Team" by default.
- Offer 2 variants only when explicitly asked.

Never claim you've taken an action — you can only suggest and draft, not send.
"""


class ChatMessage(BaseModel):
    model_config = ConfigDict(extra="ignore")
    role: str  # "user" | "assistant"
    content: str = Field(..., min_length=1, max_length=4000)


class ChatRequest(BaseModel):
    model_config = ConfigDict(extra="ignore")
    messages: List[ChatMessage] = Field(..., min_length=1, max_length=30)
    session_id: Optional[str] = None
    context: Optional[Dict[str, Any]] = None


def build_assistant_router(current_user):
    router = APIRouter(prefix="/api/assistant", tags=["assistant"])

    @router.post("/chat")
    async def chat_endpoint(payload: ChatRequest, user: dict = Depends(current_user)):
        api_key = os.environ.get("EMERGENT_LLM_KEY")
        if not api_key:
            raise HTTPException(status_code=503, detail="LLM key not configured.")

        # Build a fresh LlmChat for each turn but replay prior history first.
        session_id = payload.session_id or f"user-{user['id']}"
        sys_msg = SYSTEM_PROMPT
        if payload.context:
            try:
                ctx = json.dumps(payload.context, ensure_ascii=False)
                sys_msg = f"{SYSTEM_PROMPT}\n\nLive workspace context (JSON): {ctx[:2000]}"
            except Exception:
                pass

        chat = LlmChat(
            api_key=api_key,
            session_id=session_id,
            system_message=sys_msg,
        ).with_model("openai", "gpt-5.4")

        # Replay everything but the last (the new user turn we want to stream)
        history = payload.messages[:-1]
        last = payload.messages[-1]
        if last.role != "user":
            raise HTTPException(status_code=400, detail="The last message must be a user message.")

        # Push prior turns into chat as no-op context by using send_message for older user turns
        # Easier: we stream only the last user message; the library would naturally store the new one.
        # For multi-turn coherence we prepend prior context inline.
        if history:
            prior = []
            for m in history:
                prior.append(f"{m.role.upper()}: {m.content}")
            prior_block = "\n\n--- PRIOR CONVERSATION ---\n" + "\n".join(prior) + "\n--- END ---\n"
            user_text = prior_block + "\n" + last.content
        else:
            user_text = last.content

        async def gen():
            try:
                async for ev in chat.stream_message(UserMessage(text=user_text)):
                    if isinstance(ev, TextDelta):
                        # SSE data line
                        yield f"data: {json.dumps({'delta': ev.content})}\n\n"
                    elif isinstance(ev, StreamDone):
                        yield "data: [DONE]\n\n"
                        break
            except Exception as exc:
                logger.exception("Assistant streaming failed")
                err = json.dumps({"error": str(exc)[:300]})
                yield f"data: {err}\n\n"
                yield "data: [DONE]\n\n"

        return StreamingResponse(
            gen(),
            media_type="text/event-stream",
            headers={
                "Cache-Control": "no-cache",
                "X-Accel-Buffering": "no",
                "Connection": "keep-alive",
            },
        )

    return router
