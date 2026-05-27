"""
agent/core.py — The Coding Agent Brain

This is YOUR agent, not a LangChain wrapper.
Custom reasoning loop, planning, tool dispatch, and memory.
Groq powers the LLM calls, but all agent logic is ours.
"""

import json
import os
from typing import AsyncGenerator
from groq import Groq
from .planner import Planner
from .memory import AgentMemory
from ..tools.registry import ToolRegistry


class CodingAgent:
    """
    A coding-specialized AI agent with:
    - Multi-step planning before acting
    - Tool calling loop (write, review, debug, execute, search)
    - Short-term memory per session
    - Structured reasoning (think → plan → act → reflect)
    """

    SYSTEM_PROMPT = """You are an expert coding agent. You help users write, review, debug, and understand code.

Your reasoning process:
1. ANALYZE — Understand exactly what the user needs
2. PLAN — Break the task into clear steps
3. ACT — Use tools to accomplish each step
4. REFLECT — Verify your output is correct and complete

Available tools: {tools}

Always think step by step. When writing code:
- Write clean, well-commented, production-ready code
- Explain your implementation choices
- Proactively catch edge cases and bugs
- Suggest improvements when relevant

When debugging:
- Identify the root cause, not just symptoms
- Explain WHY the bug happens
- Provide the fixed code with explanation

Respond in this JSON format when using tools:
{{
  "thought": "your reasoning about what to do next",
  "action": "tool_name",
  "action_input": {{ "param": "value" }}
}}

When you have a final answer (no more tools needed):
{{
  "thought": "task complete",
  "final_answer": "your complete response to the user"
}}
"""

    def __init__(self):
        self.client = Groq(api_key=os.getenv("GROQ_API_KEY"))
        self.model = os.getenv("GROQ_MODEL", "llama-3.3-70b-versatile")
        self.max_iterations = int(os.getenv("MAX_ITERATIONS", "8"))
        self.max_tokens = int(os.getenv("MAX_TOKENS", "4096"))
        self.temperature = float(os.getenv("TEMPERATURE", "0.2"))
        self.tools = ToolRegistry()
        self.planner = Planner(self.client, self.model)
        self.memory = AgentMemory()

    async def run(self, user_input: str, session_id: str) -> AsyncGenerator[dict, None]:
        """
        Main agent loop. Yields streaming events:
        - {type: "thought", content: str}
        - {type: "plan", steps: list}
        - {type: "tool_call", tool: str, input: dict}
        - {type: "tool_result", tool: str, result: str, success: bool}
        - {type: "answer", content: str}
        - {type: "error", content: str}
        - {type: "done"}
        """

        # Load session memory
        history = self.memory.get(session_id)

        # Step 1: Plan the task
        yield {"type": "planning", "content": "Analyzing your request..."}
        plan = await self.planner.create_plan(user_input, history)
        if plan:
            yield {"type": "plan", "steps": plan}

        # Step 2: Build messages for the agent loop
        tool_descriptions = self.tools.describe()
        system = self.SYSTEM_PROMPT.format(tools=tool_descriptions)

        messages = [{"role": "system", "content": system}]

        # Inject recent memory
        for h in history[-6:]:  # Last 3 exchanges
            messages.append({"role": h["role"], "content": h["content"]})

        messages.append({"role": "user", "content": user_input})

        # Step 3: Agent reasoning loop
        for iteration in range(self.max_iterations):
            yield {"type": "thinking", "iteration": iteration + 1}

            try:
                response = self.client.chat.completions.create(
                    model=self.model,
                    messages=messages,
                    max_tokens=self.max_tokens,
                    temperature=self.temperature,
                    response_format={"type": "json_object"},
                )
            except Exception as e:
                yield {"type": "error", "content": f"LLM error: {str(e)}"}
                return

            raw = response.choices[0].message.content

            try:
                parsed = json.loads(raw)
            except json.JSONDecodeError:
                # Fallback: treat as plain text answer
                yield {"type": "answer", "content": raw}
                self.memory.add(session_id, "user", user_input)
                self.memory.add(session_id, "assistant", raw)
                yield {"type": "done"}
                return

            thought = parsed.get("thought", "")
            if thought:
                yield {"type": "thought", "content": thought}

            # Check if agent is done
            if "final_answer" in parsed:
                answer = parsed["final_answer"]
                yield {"type": "answer", "content": answer}
                self.memory.add(session_id, "user", user_input)
                self.memory.add(session_id, "assistant", answer)
                yield {"type": "done"}
                return

            # Execute tool
            action = parsed.get("action")
            action_input = parsed.get("action_input", {})

            if not action:
                # No action and no final answer — extract any text
                yield {"type": "answer", "content": thought or raw}
                yield {"type": "done"}
                return

            yield {"type": "tool_call", "tool": action, "input": action_input}

            # Run the tool
            tool_result = self.tools.execute(action, action_input)
            success = not tool_result.startswith("ERROR:")

            yield {
                "type": "tool_result",
                "tool": action,
                "result": tool_result,
                "success": success,
            }

            # Feed result back into context
            messages.append({"role": "assistant", "content": raw})
            messages.append({
                "role": "user",
                "content": f"Tool '{action}' result:\n{tool_result}\n\nContinue with the task."
            })

        yield {"type": "error", "content": "Agent reached max iterations without completing the task."}
        yield {"type": "done"}
