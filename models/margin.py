"""Solvers that back out the gross margin a business needs to hit a target.

Useful for pricing and COGS planning: given a desired LTV:CAC or payback
period, what gross margin is required?
"""

from __future__ import annotations


def required_gross_margin_for_ltv_cac(
    target_ratio: float,
    arpa_monthly: float,
    monthly_churn: float,
    cac_value: float,
) -> float:
    """Solve simple-LTV equation for the gross margin that meets target_ratio.

        LTV / CAC = (ARPA * GM / churn) / CAC = target
        GM = target * CAC * churn / ARPA
    """
    if target_ratio <= 0:
        raise ValueError("target_ratio must be positive")
    if arpa_monthly <= 0:
        raise ValueError("arpa_monthly must be positive")
    if not 0 < monthly_churn <= 1:
        raise ValueError("monthly_churn must be in (0, 1]")
    if cac_value < 0:
        raise ValueError("cac_value must be non-negative")
    return target_ratio * cac_value * monthly_churn / arpa_monthly


def required_gross_margin_for_payback(
    target_months: float,
    arpa_monthly: float,
    cac_value: float,
) -> float:
    """Solve payback equation for the gross margin that hits target_months.

        payback = CAC / (ARPA * GM) = target_months
        GM = CAC / (ARPA * target_months)
    """
    if target_months <= 0:
        raise ValueError("target_months must be positive")
    if arpa_monthly <= 0:
        raise ValueError("arpa_monthly must be positive")
    if cac_value < 0:
        raise ValueError("cac_value must be non-negative")
    return cac_value / (arpa_monthly * target_months)
