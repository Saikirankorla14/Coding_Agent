"""tools/doc_generator.py — Generates documentation for code."""

from .base import BaseTool
import os
from groq import Groq


class DocGeneratorTool(BaseTool):
    name = "generate_docs"
    description = "Generate documentation, docstrings, README, or API docs for code."
    input_schema = {
        "code": "string — the code to document",
        "language": "string — programming language",
        "doc_type": "string (optional) — docstrings | readme | api | all"
    }

    def __init__(self):
        self.client = Groq(api_key=os.getenv("GROQ_API_KEY"))
        self.model = os.getenv("GROQ_MODEL", "llama-3.3-70b-versatile")

    def run(self, args: dict) -> str:
        code = args.get("code", "")
        language = args.get("language", "python")
        doc_type = args.get("doc_type", "docstrings")

        prompt = f"""Generate {doc_type} documentation for this {language} code.

```{language}
{code}
```

For docstrings: Add proper docstrings to every function/class/method.
For readme: Write a complete README.md with usage examples.
For api: Document each endpoint/function as an API reference.
For all: Provide all of the above.

Be thorough and accurate. Include parameter types, return values, and example usage."""

        response = self.client.chat.completions.create(
            model=self.model,
            messages=[{"role": "user", "content": prompt}],
            max_tokens=2048,
            temperature=0.1,
        )
        return response.choices[0].message.content
