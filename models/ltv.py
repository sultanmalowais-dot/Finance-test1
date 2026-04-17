"""Lifetime value calculators.

Three forms are supported:
  * simple_ltv  — ARPA * gross margin / monthly churn
  * nrr_ltv     — discounted stream using annual net revenue retention
  * cohort_ltv  — explicit month-by-month retention curve
"""

from __future__ import annotations

from typing import Sequence


def simple_ltv(arpa_monthly: float, gross_margin: float, monthly_churn: float) -> float:
    """Closed-form LTV assuming constant churn and margin.

    Returns contribution-margin LTV in currency units.
    """
    if not 0 < monthly_churn <= 1:
        raise ValueError("monthly_churn must be in (0, 1]")
    if not 0 <= gross_margin <= 1:
        raise ValueError("gross_margin must be in [0, 1]")
    if arpa_monthly < 0:
        raise ValueError("arpa_monthly must be non-negative")
    return arpa_monthly * gross_margin / monthly_churn


def nrr_ltv(
    arpa_monthly: float,
    gross_margin: float,
    annual_nrr: float,
    annual_discount_rate: float = 0.10,
    horizon_years: int = 10,
) -> float:
    """LTV that accounts for expansion via net revenue retention.

    Each year's revenue grows by (NRR - 1) and is discounted at the given rate.
    """
    if not 0 <= gross_margin <= 1:
        raise ValueError("gross_margin must be in [0, 1]")
    if annual_nrr <= 0:
        raise ValueError("annual_nrr must be positive")
    if annual_discount_rate <= -1:
        raise ValueError("annual_discount_rate must be > -1")

    annual_revenue = arpa_monthly * 12
    total = 0.0
    for year in range(horizon_years):
        year_revenue = annual_revenue * (annual_nrr ** year)
        discount = (1 + annual_discount_rate) ** year
        total += year_revenue / discount
    return total * gross_margin


def cohort_ltv(
    arpa_monthly: float,
    gross_margin: float,
    retention_curve: Sequence[float],
    monthly_discount_rate: float = 0.0,
) -> float:
    """LTV from an explicit retention curve (month 0 = 1.0 by convention).

    retention_curve[i] is the fraction of the original cohort still active
    at month i. The curve may be any length; revenue past its end is zero.
    """
    if not 0 <= gross_margin <= 1:
        raise ValueError("gross_margin must be in [0, 1]")
    if not retention_curve:
        raise ValueError("retention_curve must be non-empty")
    if monthly_discount_rate <= -1:
        raise ValueError("monthly_discount_rate must be > -1")

    total = 0.0
    for month, retention in enumerate(retention_curve):
        if retention < 0:
            raise ValueError("retention values must be non-negative")
        discount = (1 + monthly_discount_rate) ** month
        total += arpa_monthly * retention / discount
    return total * gross_margin
