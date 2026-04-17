"""Customer acquisition cost and payback calculators."""

from __future__ import annotations

import math
from typing import Mapping


def cac(sales_and_marketing_spend: float, new_customers: int) -> float:
    """Fully-loaded CAC = S&M spend / net new customers acquired."""
    if new_customers <= 0:
        raise ValueError("new_customers must be positive")
    if sales_and_marketing_spend < 0:
        raise ValueError("sales_and_marketing_spend must be non-negative")
    return sales_and_marketing_spend / new_customers


def blended_cac(channel_spend: Mapping[str, float], channel_new_customers: Mapping[str, int]) -> float:
    """Weighted-average CAC across acquisition channels.

    Both dicts are keyed by channel name; missing channels default to zero.
    """
    channels = set(channel_spend) | set(channel_new_customers)
    total_spend = sum(channel_spend.get(c, 0.0) for c in channels)
    total_new = sum(channel_new_customers.get(c, 0) for c in channels)
    if total_new <= 0:
        raise ValueError("total new customers across channels must be positive")
    return total_spend / total_new


def cac_payback_months(
    cac_value: float,
    arpa_monthly: float,
    gross_margin: float,
) -> float:
    """Months to recover CAC from monthly gross profit per account.

    Uses contribution margin (ARPA * gross margin). Returns infinity when
    monthly gross profit is non-positive.
    """
    if cac_value < 0:
        raise ValueError("cac_value must be non-negative")
    if not 0 <= gross_margin <= 1:
        raise ValueError("gross_margin must be in [0, 1]")
    if arpa_monthly < 0:
        raise ValueError("arpa_monthly must be non-negative")

    monthly_gross_profit = arpa_monthly * gross_margin
    if monthly_gross_profit <= 0:
        return math.inf
    return cac_value / monthly_gross_profit
