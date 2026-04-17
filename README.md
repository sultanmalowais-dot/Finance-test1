# SaaS Unit Economics Models

Financial models for subscription businesses focused on three core metrics:

1. **LTV:CAC Ratio** — lifetime value versus customer acquisition cost
2. **CAC Payback** — months to recover acquisition cost from gross profit
3. **Gross Margin Targets** — required margins to hit LTV:CAC and payback goals

## Layout

```
models/
  __init__.py
  ltv.py           # LTV calculators (simple, cohort, NRR-based)
  cac.py           # CAC and CAC payback calculators
  margin.py        # Gross margin target solvers
  unit_economics.py  # Combined scorecard
scenarios/
  benchmarks.py    # Industry benchmark thresholds
  example.py       # Worked example
tests/
  test_models.py
```

## Quick start

```bash
python -m scenarios.example
pytest tests/
```

## Metric definitions

- **ARPA** — average revenue per account per month
- **Gross margin %** — (revenue − COGS) / revenue
- **Churn** — monthly logo churn rate
- **NRR** — net revenue retention (annual)
- **CAC** — fully loaded S&M cost / new customers acquired
- **LTV** — ARPA × gross margin / monthly churn (simple form)
- **CAC payback (months)** — CAC / (ARPA × gross margin)

## Benchmarks (SaaS)

| Metric           | Poor   | OK      | Good    | Great   |
|------------------|--------|---------|---------|---------|
| LTV:CAC          | < 1    | 1–3     | 3–5     | > 5     |
| CAC payback (mo) | > 24   | 18–24   | 12–18   | < 12    |
| Gross margin     | < 60%  | 60–70%  | 70–80%  | > 80%   |
