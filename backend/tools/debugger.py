"""tools/debugger.py — Diagnoses and fixes bugs in code."""

from .base import BaseTool
import os
from groq import Groq


class DebuggerTool(BaseTool):
    name = "debug_code"
    description = "Diagnose bugs, errors, and unexpected behavior in code. Provides root cause analysis and fixed code."
    input_schema = {
        "code": "string — the buggy code",
        "error": "string — the error message or unexpected behavior description",
        "language": "string — programming language"
    }

    def __init__(self):
        self.client = Groq(api_key=os.getenv("GROQ_API_KEY"))
        self.model = os.getenv("GROQ_MODEL", "llama-3.3-70b-versatile")

    def run(self, args: dict) -> str:
        code = args.get("code", "")
        error = args.get("error", "")
        language = args.get("language", "python")

        prompt = f"""Debug this {language} code.

Code:
```{language}
{code}
```

Error / Problem:
{error}

Provide:
1. 🔍 ROOT CAUSE — Exactly what's wrong and why
2. 📍 LOCATION — Which line(s) are the problem
3. 🔧 FIX — The corrected code
4. 💡 EXPLANATION — Why the fix works
5. 🛡️ PREVENTION — How to avoid this bug in the future"""

        response = self.client.chat.completions.create(
            model=self.model,
            messages=[{"role": "user", "content": prompt}],
            max_tokens=2048,
            temperature=0.1,
        )
        return response.choices[0].message.content
