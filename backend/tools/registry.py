"""
tools/registry.py — Tool Registry

All tools the coding agent can use.
Add new tools here — no changes needed to the agent core.
"""

import json
from .code_writer import CodeWriterTool
from .code_reviewer import CodeReviewerTool
from .debugger import DebuggerTool
from .executor import CodeExecutorTool
from .explainer import CodeExplainerTool
from .doc_generator import DocGeneratorTool


class ToolRegistry:
    def __init__(self):
        self._tools = {
            "write_code":    CodeWriterTool(),
            "review_code":   CodeReviewerTool(),
            "debug_code":    DebuggerTool(),
            "run_code":      CodeExecutorTool(),
            "explain_code":  CodeExplainerTool(),
            "generate_docs": DocGeneratorTool(),
        }

    def describe(self) -> str:
        """Return tool descriptions for the system prompt."""
        lines = []
        for name, tool in self._tools.items():
            lines.append(f"- {name}: {tool.description}")
            lines.append(f"  Input: {json.dumps(tool.input_schema)}")
        return "\n".join(lines)

    def execute(self, name: str, args: dict) -> str:
        """Execute a tool by name and return its result."""
        if name not in self._tools:
            return f"ERROR: Tool '{name}' not found. Available: {list(self._tools.keys())}"
        try:
            return self._tools[name].run(args)
        except Exception as e:
            return f"ERROR: Tool '{name}' failed — {str(e)}"

    def list_tools(self) -> list[str]:
        return list(self._tools.keys())
