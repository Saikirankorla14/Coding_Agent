"""tools/code_writer.py — Generates code based on a specification."""

from .base import BaseTool
import os
from groq import Groq


class CodeWriterTool(BaseTool):
    name = "write_code"
    description = "Write clean, production-ready code given a specification or task description."
    input_schema = {
        "task": "string — what code to write",
        "language": "string — programming language (python, js, ts, etc.)",
        "context": "string (optional) — existing code or constraints"
    }

    def __init__(self):
        self.client = Groq(api_key=os.getenv("GROQ_API_KEY"))
        self.model = os.getenv("GROQ_MODEL", "llama-3.3-70b-versatile")

    def run(self, args: dict) -> str:
        task = args.get("task", "")
        language = args.get("language", "python")
        context = args.get("context", "")

        prompt = f"""Write {language} code for the following task:

Task: {task}
{f"Context/Constraints: {context}" if context else ""}

Requirements:
- Clean, readable, production-ready code
- Include comments for complex logic
- Handle edge cases
- Follow best practices for {language}

Return ONLY the code with inline comments. No explanations outside the code."""

        response = self.client.chat.completions.create(
            model=self.model,
            messages=[{"role": "user", "content": prompt}],
            max_tokens=2048,
            temperature=0.1,
        )
        return response.choices[0].message.content
