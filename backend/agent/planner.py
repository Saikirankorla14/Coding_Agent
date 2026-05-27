"""
agent/planner.py — Task Planner

Before the agent acts, the planner breaks down the task
into explicit steps. This gives the agent a roadmap and
reduces hallucination and wasted tool calls.
"""

import json
from groq import Groq


class Planner:
    PLAN_PROMPT = """You are a task planner for a coding agent.
Given a user's coding request, output a JSON plan with clear steps.

User request: {request}

Output ONLY valid JSON in this format:
{{
  "steps": [
    "Step 1: description",
    "Step 2: description"
  ]
}}

Keep steps concise (3-6 steps max). Focus on what the agent needs to DO, not explain."""

    def __init__(self, client: Groq, model: str):
        self.client = client
        self.model = model

    async def create_plan(self, request: str, history: list) -> list[str]:
        """Generate a step-by-step plan for the given request."""
        try:
            response = self.client.chat.completions.create(
                model=self.model,
                messages=[
                    {"role": "user", "content": self.PLAN_PROMPT.format(request=request)}
                ],
                max_tokens=512,
                temperature=0.1,
                response_format={"type": "json_object"},
            )
            parsed = json.loads(response.choices[0].message.content)
            return parsed.get("steps", [])
        except Exception:
            return []  # Planning is optional — agent continues without it
