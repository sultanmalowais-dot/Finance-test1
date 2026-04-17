"""Combined unit-economics scorecard."""

from __future__ import annotations

from dataclasses import dataclass

from .cac import cac_payback_months
from .ltv import simple_ltv


@dataclass(frozen=True)
class UnitEconomics:
    """Inputs for a unit-economics snapshot.

    All rates are fractional (0.05 = 5%). arpa_monthly and cac are currency.
    """

    arpa_monthly: float
    gross_margin: float
    monthly_churn: float
    cac: float

    def ltv(self) -> float:
        return simple_ltv(self.arpa_monthly, self.gross_margin, self.monthly_churn)

    def ltv_cac_ratio(self) -> float:
        if self.cac <= 0:
            raise ValueError("cac must be positive to compute LTV:CAC")
        return self.ltv() / self.cac

    def payback_months(self) -> float:
        return cac_payback_months(self.cac, self.arpa_monthly, self.gross_margin)


@dataclass(frozen=True)
class Scorecard:
    """Classifies a UnitEconomics snapshot against SaaS benchmark bands."""

    ltv_cac: float
    payback_months: float
    gross_margin: float

    @classmethod
    def from_unit_economics(cls, ue: UnitEconomics) -> "Scorecard":
        return cls(
            ltv_cac=ue.ltv_cac_ratio(),
            payback_months=ue.payback_months(),
            gross_margin=ue.gross_margin,
        )

    def ltv_cac_band(self) -> str:
        if self.ltv_cac < 1:
            return "poor"
        if self.ltv_cac < 3:
            return "ok"
        if self.ltv_cac < 5:
            return "good"
        return "great"

    def payback_band(self) -> str:
        if self.payback_months > 24:
            return "poor"
        if self.payback_months > 18:
            return "ok"
        if self.payback_months > 12:
            return "good"
        return "great"

    def margin_band(self) -> str:
        if self.gross_margin < 0.60:
            return "poor"
        if self.gross_margin < 0.70:
            return "ok"
        if self.gross_margin < 0.80:
            return "good"
        return "great"

    def summary(self) -> dict[str, tuple[float, str]]:
        return {
            "ltv_cac": (self.ltv_cac, self.ltv_cac_band()),
            "payback_months": (self.payback_months, self.payback_band()),
            "gross_margin": (self.gross_margin, self.margin_band()),
        }
