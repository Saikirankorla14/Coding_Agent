"""tools/code_reviewer.py — Reviews code for bugs, security issues, and improvements."""

from .base import BaseTool
import os
from groq import Groq


class CodeReviewerTool(BaseTool):
    name = "review_code"
    description = "Review code for bugs, security vulnerabilities, performance issues, and style improvements."
    input_schema = {
        "code": "string — the code to review",
        "language": "string — programming language",
        "focus": "string (optional) — security | performance | style | all"
    }

    def __init__(self):
        self.client = Groq(api_key=os.getenv("GROQ_API_KEY"))
        self.model = os.getenv("GROQ_MODEL", "llama-3.3-70b-versatile")

    def run(self, args: dict) -> str:
        code = args.get("code", "")
        language = args.get("language", "python")
        focus = args.get("focus", "all")

        prompt = f"""Review this {language} code. Focus: {focus}

```{language}
{code}
```

Provide a structured review covering:
1. 🐛 BUGS — Actual errors or logic mistakes
2. 🔒 SECURITY — Vulnerabilities, injection risks, unsafe operations
3. ⚡ PERFORMANCE — Inefficiencies, O(n) issues, unnecessary work
4. 🎨 STYLE — Readability, naming, structure improvements
5. ✅ VERDICT — Overall quality score (1-10) and summary

For each issue found, show:
- Line/area affected
- What's wrong
- How to fix it"""

        response = self.client.chat.completions.create(
            model=self.model,
            messages=[{"role": "user", "content": prompt}],
            max_tokens=2048,
            temperature=0.1,
        )
        return response.choices[0].message.content
