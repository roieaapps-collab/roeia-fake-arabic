"""Roeia Fake Arabic — seeded Arabic fake commerce data (Saudi & Egyptian)."""

from .generator import Generator, create_generator
from .exporters import to_csv, to_json, to_sql

__version__ = "1.0.0"

__all__ = ["Generator", "create_generator", "to_json", "to_csv", "to_sql", "__version__"]
