"""
agent/memory.py — Short-Term Session Memory

Stores conversation history per session_id.
In-memory for now — swap with Redis or SQLite for persistence.
"""

from collections import defaultdict
from datetime import datetime


class AgentMemory:
    def __init__(self, max_per_session: int = 20):
        self._store: dict[str, list] = defaultdict(list)
        self.max_per_session = max_per_session

    def add(self, session_id: str, role: str, content: str):
        """Add a message to session memory."""
        self._store[session_id].append({
            "role": role,
            "content": content,
            "timestamp": datetime.utcnow().isoformat(),
        })
        # Trim to max
        if len(self._store[session_id]) > self.max_per_session:
            self._store[session_id] = self._store[session_id][-self.max_per_session:]

    def get(self, session_id: str) -> list:
        """Get all messages for a session."""
        return self._store.get(session_id, [])

    def clear(self, session_id: str):
        """Clear a session's memory."""
        self._store.pop(session_id, None)

    def list_sessions(self) -> list[str]:
        """List all active session IDs."""
        return list(self._store.keys())
