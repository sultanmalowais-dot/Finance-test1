# Ektifa Performance

A web-based performance management platform for Ektifa, built on the
**Balanced Scorecard** methodology (Kaplan & Norton) — the industry-standard
framework for layering scorecards and cascading KPIs through an organization.

## What it does

- **Layered scorecards** — organization → department → team → individual, each
  viewed through the four Balanced Scorecard perspectives (Financial, Customer,
  Internal Process, Learning & Growth) with configurable perspective weights.
- **Cascading, up and down** — objectives on lower scorecards link to the
  parent objective they support ("line of sight"); KPI scores roll up through
  objectives and perspectives into each scorecard's composite score. The
  **Alignment** view maps the full cascade and flags unaligned objectives.
- **KPIs with best-practice mechanics** — owners, definitions, units,
  higher/lower-is-better direction, weights, targets, and red/amber/green
  thresholds on a 0–120 attainment scale (capped so over-performance can't
  mask problems; missing data reads as "no data", never as zero).
- **Monthly rhythm** — a data-entry grid per KPI, trend charts against target,
  and a "Needs attention" list that surfaces the reds first.
- **Built-in guide** — the methodology and operating rhythm, documented in-app.

Data is persisted in the browser (localStorage) and ships with a worked demo:
Ektifa's corporate scorecard cascaded to four departments and a front-line
team, with six months of actuals.

## Interface

The UI follows Claude's design language: warm cream surfaces, serif display
headings, a terracotta accent, and a quiet, minimal layout.

## Running it

```bash
npm install
npm run dev      # local development
npm run build    # type-check + production build (output in dist/)
npm run preview  # serve the production build
```

Built with React 18 + TypeScript + Vite. No other runtime dependencies —
charts are hand-rolled SVG.

## Structure

```
src/
  types.ts        domain model (Scorecard → Perspective → Objective → KPI)
  scoring.ts      attainment, RAG status, weighted roll-ups
  seed.ts         Ektifa demo dataset
  store.tsx       state + localStorage persistence
  views/          Overview, Scorecards, ScorecardDetail, KpiDetail, Alignment, Guide
  components/     charts, chips, rings, forms, modal
```
