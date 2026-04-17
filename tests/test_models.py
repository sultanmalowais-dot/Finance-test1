import math

import pytest

from models import (
    Scorecard,
    UnitEconomics,
    blended_cac,
    cac,
    cac_payback_months,
    cohort_ltv,
    nrr_ltv,
    required_gross_margin_for_ltv_cac,
    required_gross_margin_for_payback,
    simple_ltv,
)


def test_simple_ltv_closed_form():
    # 500 * 0.75 / 0.02 = 18,750
    assert simple_ltv(500, 0.75, 0.02) == pytest.approx(18_750)


def test_simple_ltv_invalid_inputs():
    with pytest.raises(ValueError):
        simple_ltv(500, 0.75, 0)
    with pytest.raises(ValueError):
        simple_ltv(500, 1.5, 0.02)
    with pytest.raises(ValueError):
        simple_ltv(-1, 0.75, 0.02)


def test_nrr_ltv_flat_vs_expansion():
    flat = nrr_ltv(100, 1.0, annual_nrr=1.00, annual_discount_rate=0.0, horizon_years=5)
    # 100/mo * 12 * 5 years = 6000 at 100% margin, 100% NRR, 0% discount
    assert flat == pytest.approx(6_000)

    expanded = nrr_ltv(100, 1.0, annual_nrr=1.10, annual_discount_rate=0.0, horizon_years=5)
    assert expanded > flat


def test_cohort_ltv_matches_geometric_series():
    # With constant 2% monthly churn over infinite horizon, cohort LTV -> simple LTV.
    curve = [(0.98) ** m for m in range(600)]
    lt = cohort_ltv(500, 0.75, curve, monthly_discount_rate=0.0)
    # Closed form: 500 * 0.75 / 0.02 = 18,750
    assert lt == pytest.approx(18_750, rel=1e-3)


def test_cohort_ltv_rejects_empty_curve():
    with pytest.raises(ValueError):
        cohort_ltv(100, 0.75, [])


def test_cac_basic():
    assert cac(100_000, 50) == 2_000
    with pytest.raises(ValueError):
        cac(100_000, 0)


def test_blended_cac_weighted_average():
    spend = {"paid": 100_000, "outbound": 200_000}
    acquired = {"paid": 50, "outbound": 50}
    # (100k + 200k) / (50 + 50) = 3,000
    assert blended_cac(spend, acquired) == 3_000


def test_cac_payback_months():
    # 6000 / (500 * 0.75) = 16 months
    assert cac_payback_months(6000, 500, 0.75) == pytest.approx(16.0)


def test_cac_payback_infinite_when_no_margin():
    assert math.isinf(cac_payback_months(6000, 500, 0.0))


def test_required_gross_margin_for_ltv_cac_round_trips():
    gm = required_gross_margin_for_ltv_cac(
        target_ratio=3.0, arpa_monthly=500, monthly_churn=0.02, cac_value=6000
    )
    ue = UnitEconomics(arpa_monthly=500, gross_margin=gm, monthly_churn=0.02, cac=6000)
    assert ue.ltv_cac_ratio() == pytest.approx(3.0)


def test_required_gross_margin_for_payback_round_trips():
    gm = required_gross_margin_for_payback(target_months=18, arpa_monthly=500, cac_value=6000)
    ue = UnitEconomics(arpa_monthly=500, gross_margin=gm, monthly_churn=0.02, cac=6000)
    assert ue.payback_months() == pytest.approx(18.0)


def test_scorecard_bands():
    ue = UnitEconomics(arpa_monthly=500, gross_margin=0.75, monthly_churn=0.02, cac=6000)
    card = Scorecard.from_unit_economics(ue)
    # LTV:CAC = 18750/6000 = 3.125 -> good
    assert card.ltv_cac_band() == "good"
    # payback = 16 -> good (12 <= x < 18)
    assert card.payback_band() == "good"
    # gm 0.75 -> good
    assert card.margin_band() == "good"


def test_scorecard_poor_bands():
    ue = UnitEconomics(arpa_monthly=100, gross_margin=0.50, monthly_churn=0.10, cac=5000)
    card = Scorecard.from_unit_economics(ue)
    assert card.ltv_cac_band() == "poor"
    assert card.payback_band() == "poor"
    assert card.margin_band() == "poor"
