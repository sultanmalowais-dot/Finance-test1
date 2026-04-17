"""Worked example: a mid-market SaaS business.

Run with: python -m scenarios.example
"""

from __future__ import annotations

from models import (
    UnitEconomics,
    Scorecard,
    nrr_ltv,
    cohort_ltv,
    blended_cac,
    required_gross_margin_for_ltv_cac,
    required_gross_margin_for_payback,
)


def main() -> None:
    ue = UnitEconomics(
        arpa_monthly=500.0,
        gross_margin=0.75,
        monthly_churn=0.02,
        cac=6000.0,
    )
    card = Scorecard.from_unit_economics(ue)

    print("=== Base snapshot ===")
    print(f"LTV            ${ue.ltv():>10,.0f}")
    print(f"LTV:CAC        {card.ltv_cac:>10.2f}   ({card.ltv_cac_band()})")
    print(f"CAC payback    {card.payback_months:>10.1f} mo ({card.payback_band()})")
    print(f"Gross margin   {card.gross_margin * 100:>9.1f}%   ({card.margin_band()})")

    print("\n=== Alternate LTV views ===")
    ltv_nrr = nrr_ltv(
        arpa_monthly=500.0,
        gross_margin=0.75,
        annual_nrr=1.15,
        annual_discount_rate=0.10,
        horizon_years=7,
    )
    print(f"NRR-based LTV (7y, 115% NRR, 10% discount): ${ltv_nrr:,.0f}")

    retention = [max(0.0, 1 - 0.02 * m) for m in range(60)]
    ltv_cohort = cohort_ltv(500.0, 0.75, retention, monthly_discount_rate=0.008)
    print(f"Cohort LTV (60mo linear retention):         ${ltv_cohort:,.0f}")

    print("\n=== Blended CAC ===")
    spend = {"paid": 200_000, "outbound": 300_000, "organic": 50_000}
    acquired = {"paid": 40, "outbound": 30, "organic": 25}
    print(f"Blended CAC: ${blended_cac(spend, acquired):,.0f}")

    print("\n=== Gross margin targets ===")
    gm_for_ratio = required_gross_margin_for_ltv_cac(
        target_ratio=3.0,
        arpa_monthly=500.0,
        monthly_churn=0.02,
        cac_value=6000.0,
    )
    gm_for_payback = required_gross_margin_for_payback(
        target_months=18.0,
        arpa_monthly=500.0,
        cac_value=6000.0,
    )
    print(f"To hit LTV:CAC = 3.0x  => GM >= {gm_for_ratio * 100:.1f}%")
    print(f"To hit payback = 18mo  => GM >= {gm_for_payback * 100:.1f}%")
    print(f"Binding constraint:      GM >= {max(gm_for_ratio, gm_for_payback) * 100:.1f}%")


if __name__ == "__main__":
    main()
