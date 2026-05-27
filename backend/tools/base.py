"""tools/base.py — Base class for all tools."""

from abc import ABC, abstractmethod


class BaseTool(ABC):
    name: str = ""
    description: str = ""
    input_schema: dict = {}

    @abstractmethod
    def run(self, args: dict) -> str:
        """Execute the tool and return a string result."""
        ...
