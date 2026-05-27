# 🤖 Coding Agent — Built from Scratch
<img width="1915" height="903" alt="image" src="https://github.com/user-attachments/assets/dd742aa3-f0fa-447a-a781-31560f370258" />

A **custom AI coding agent** built from first principles — your own agent loop, planner, memory, and tool system. Groq powers the LLM calls (LLaMA 3.3 70B), but all agent logic is yours.

## Architecture

```
coding-agent/
├── backend/
│   ├── agent/
│   │   ├── core.py       ← Agent loop (think → plan → act → reflect)
│   │   ├── planner.py    ← Multi-step task planner
│   │   └── memory.py     ← Session-based short-term memory
│   ├── tools/
│   │   ├── registry.py   ← Tool manager (add tools here)
│   │   ├── code_writer.py    ← Write production-ready code
│   │   ├── code_reviewer.py  ← Review for bugs, security, style
│   │   ├── debugger.py       ← Root cause analysis + fixes
│   │   ├── executor.py       ← Safe sandboxed Python execution
│   │   ├── explainer.py      ← Plain English explanations
│   │   └── doc_generator.py  ← Docstrings, README, API docs
│   ├── main.py           ← FastAPI server (SSE streaming)
│   ├── .env.example      ← Config template
│   └── requirements.txt
└── frontend/
    └── src/
        ├── App.jsx
        ├── components/
        │   ├── Topbar.jsx
        │   ├── Sidebar.jsx
        │   ├── ChatPanel.jsx      ← Streaming chat with stop button
        │   └── AgentMessage.jsx   ← Renders plan, thoughts, tools, code
        └── styles/globals.css
```

## Setup

### 1. Configure environment
```bash
cd backend
copy .env.example .env      # Windows
# cp .env.example .env      # Mac/Linux

# Edit .env and add your Groq API key:
GROQ_API_KEY=gsk_your_actual_key_here
```

Get a free key at: https://console.groq.com/keys

### 2. Start the backend
```bash
cd backend
pip install -r requirements.txt
python -m uvicorn main:app --reload --port 8000
```

### 3. Start the frontend
```bash
cd frontend
npm install
npm run dev
```

### 4. Open http://localhost:3000

---

## Agent Capabilities

| Tool | What it does |
|------|-------------|
| `write_code` | Writes clean, production-ready code |
| `review_code` | Finds bugs, security issues, style problems |
| `debug_code` | Root cause analysis + fixed code |
| `run_code` | Safe sandboxed Python execution |
| `explain_code` | Plain English explanations |
| `generate_docs` | Docstrings, README, API docs |

## Adding Your Own Tool

1. Create `backend/tools/my_tool.py`:
```python
from .base import BaseTool

class MyTool(BaseTool):
    name = "my_tool"
    description = "What this tool does"
    input_schema = {"param": "string — description"}

    def run(self, args: dict) -> str:
        return f"Result for {args['param']}"
```

2. Register in `backend/tools/registry.py`:
```python
from .my_tool import MyTool

# In __init__:
self._tools["my_tool"] = MyTool()
```

That's it — the agent will automatically use it.

## How the Agent Works

```
User Input
    ↓
Planner → Creates step-by-step plan
    ↓
Agent Loop (max 8 iterations):
    LLM thinks → decides tool to use
    Tool executes → result fed back to LLM
    LLM thinks again...
    ↓
Final Answer → streamed to UI
```

The agent uses **structured JSON reasoning** — it must output `thought + action + action_input` at each step, which keeps it focused and predictable.
