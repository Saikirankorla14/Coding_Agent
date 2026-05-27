"""tools/executor.py — Safely executes Python code in a sandboxed environment."""

from .base import BaseTool
import subprocess
import sys
import tempfile
import os


# Languages we can actually run
SUPPORTED = {"python", "py"}


class CodeExecutorTool(BaseTool):
    name = "run_code"
    description = "Execute Python code safely and return the output. Use to test, verify, or demonstrate code."
    input_schema = {
        "code": "string — Python code to execute",
        "language": "string — only 'python' is supported for execution"
    }

    TIMEOUT = 10  # seconds

    # Blocked imports for basic safety
    BLOCKED = [
        "import os", "import sys", "import subprocess",
        "import shutil", "__import__", "open(",
        "exec(", "eval(", "compile(",
        "importlib", "socket", "requests", "urllib",
    ]

    def run(self, args: dict) -> str:
        code = args.get("code", "")
        language = args.get("language", "python").lower()

        if language not in SUPPORTED:
            return f"Execution only supported for Python. Got: {language}"

        # Basic safety check
        for blocked in self.BLOCKED:
            if blocked in code:
                return f"BLOCKED: Code contains disallowed operation '{blocked}'. Only pure computation is allowed."

        # Write to temp file and execute
        with tempfile.NamedTemporaryFile(mode="w", suffix=".py", delete=False) as f:
            f.write(code)
            tmp_path = f.name

        try:
            result = subprocess.run(
                [sys.executable, tmp_path],
                capture_output=True,
                text=True,
                timeout=self.TIMEOUT,
            )
            stdout = result.stdout.strip()
            stderr = result.stderr.strip()

            if result.returncode == 0:
                return f"✅ Output:\n{stdout}" if stdout else "✅ Code ran successfully (no output)"
            else:
                return f"❌ Runtime Error:\n{stderr}"
        except subprocess.TimeoutExpired:
            return f"❌ Timeout: Code exceeded {self.TIMEOUT}s execution limit"
        except Exception as e:
            return f"❌ Execution failed: {str(e)}"
        finally:
            os.unlink(tmp_path)
