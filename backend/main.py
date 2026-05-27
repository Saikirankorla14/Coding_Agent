"""
main.py — FastAPI Server for the Coding Agent

Endpoints:
  POST /api/chat     — Main streaming agent endpoint
  POST /api/clear    — Clear session memory
  GET  /api/tools    — List available tools
  GET  /api/health   — Health check
"""

import json
import uuid
from fastapi import FastAPI, HTTPException
from fastapi.responses import StreamingResponse
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from dotenv import load_dotenv
import os

load_dotenv()

from agent.core import CodingAgent

app = FastAPI(title="Coding Agent API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:5173", "http://127.0.0.1:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Single agent instance (shared memory store)
agent = CodingAgent()


class ChatRequest(BaseModel):
    message: str
    session_id: str = ""


class ClearRequest(BaseModel):
    session_id: str


@app.post("/api/chat")
async def chat(request: ChatRequest):
    """Stream the agent's reasoning and response."""

    if not os.getenv("GROQ_API_KEY") or os.getenv("GROQ_API_KEY") == "gsk_your_key_here":
        raise HTTPException(status_code=500, detail="GROQ_API_KEY not configured in .env")

    session_id = request.session_id or str(uuid.uuid4())

    async def event_stream():
        try:
            async for event in agent.run(request.message, session_id):
                yield f"data: {json.dumps(event)}\n\n"
        except Exception as e:
            yield f"data: {json.dumps({'type': 'error', 'content': str(e)})}\n\n"
            yield f"data: {json.dumps({'type': 'done'})}\n\n"

    return StreamingResponse(event_stream(), media_type="text/event-stream")


@app.post("/api/clear")
async def clear_session(request: ClearRequest):
    """Clear memory for a session."""
    agent.memory.clear(request.session_id)
    return {"cleared": True, "session_id": request.session_id}


@app.get("/api/tools")
async def list_tools():
    """List all available agent tools."""
    return {"tools": agent.tools.list_tools()}


@app.get("/api/health")
async def health():
    key_set = bool(os.getenv("GROQ_API_KEY")) and os.getenv("GROQ_API_KEY") != "gsk_your_key_here"
    return {
        "status": "ok",
        "model": os.getenv("GROQ_MODEL", "llama-3.3-70b-versatile"),
        "api_key_configured": key_set,
        "tools": agent.tools.list_tools(),
    }
