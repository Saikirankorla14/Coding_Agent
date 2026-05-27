"""tools/explainer.py — Explains code in plain English."""

from .base import BaseTool
import os
from groq import Groq


class CodeExplainerTool(BaseTool):
    name = "explain_code"
    description = "Explain what code does in plain English. Great for understanding unfamiliar code or teaching."
    input_schema = {
        "code": "string — the code to explain",
        "language": "string — programming language",
        "level": "string (optional) — beginner | intermediate | expert"
    }

    def __init__(self):
        self.client = Groq(api_key=os.getenv("GROQ_API_KEY"))
        self.model = os.getenv("GROQ_MODEL", "llama-3.3-70b-versatile")

    def run(self, args: dict) -> str:
        code = args.get("code", "")
        language = args.get("language", "python")
        level = args.get("level", "intermediate")

        prompt = f"""Explain this {language} code for a {level}-level developer.

```{language}
{code}
```

Structure your explanation:
1. 🎯 PURPOSE — What this code does in one sentence
2. 🔄 HOW IT WORKS — Step-by-step walkthrough
3. 🔑 KEY CONCEPTS — Important patterns or techniques used
4. 📊 COMPLEXITY — Time and space complexity (if relevant)
5. 💡 EXAMPLE — A concrete example of input → output

Use clear language appropriate for a {level} developer."""

        response = self.client.chat.completions.create(
            model=self.model,
            messages=[{"role": "user", "content": prompt}],
            max_tokens=2048,
            temperature=0.3,
        )
        return response.choices[0].message.content
