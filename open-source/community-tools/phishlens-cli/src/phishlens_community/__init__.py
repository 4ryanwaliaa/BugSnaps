from __future__ import annotations

from phishlens_community.email_headers import inspect_eml_bytes, inspect_eml_text
from phishlens_community.url_analyzer import analyze_phishing_message, analyze_phishing_url, refang_input

__version__ = "0.1.0"

__all__ = [
    "__version__",
    "analyze_phishing_message",
    "analyze_phishing_url",
    "inspect_eml_bytes",
    "inspect_eml_text",
    "refang_input",
]
