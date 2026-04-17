"""SaaS benchmark thresholds used by the scorecard.

Sourced from publicly reported ranges (Bessemer State of the Cloud,
OpenView SaaS Benchmarks). Treat as rules of thumb, not hard targets.
"""

from __future__ import annotations

LTV_CAC_BANDS = {
    "poor": (0.0, 1.0),
    "ok": (1.0, 3.0),
    "good": (3.0, 5.0),
    "great": (5.0, float("inf")),
}

PAYBACK_MONTH_BANDS = {
    "great": (0.0, 12.0),
    "good": (12.0, 18.0),
    "ok": (18.0, 24.0),
    "poor": (24.0, float("inf")),
}

GROSS_MARGIN_BANDS = {
    "poor": (0.0, 0.60),
    "ok": (0.60, 0.70),
    "good": (0.70, 0.80),
    "great": (0.80, 1.01),
}
