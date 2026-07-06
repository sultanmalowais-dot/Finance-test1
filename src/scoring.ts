import { AppState, Kpi, Objective, PerspectiveKey, PERSPECTIVES, Scorecard, Status } from './types'

// The performance year. Periods are calendar months.
export const YEAR = 2026
export const PERIODS = Array.from({ length: 12 }, (_, i) => `${YEAR}-${String(i + 1).padStart(2, '0')}`)

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

export function periodLabel(period: string): string {
  const m = Number(period.slice(5)) - 1
  return MONTHS[m] ?? period
}

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v))

// Attainment score for a single value against the KPI's target, capped at 0–120
// so a single over-performer can't mask problems elsewhere (standard practice).
export function attainmentFor(kpi: Kpi, value: number): number {
  const t = kpi.target
  let raw: number
  if (kpi.direction === 'up') {
    if (t === 0) raw = value >= 0 ? 100 : 0
    else raw = (value / t) * 100
  } else {
    if (value <= 0) raw = t <= 0 ? 100 : 120
    else raw = (t / value) * 100
  }
  if (!isFinite(raw)) raw = 0
  return clamp(raw, 0, 120)
}

export function latestPeriod(kpi: Kpi): string | null {
  for (let i = PERIODS.length - 1; i >= 0; i--) {
    if (kpi.actuals[PERIODS[i]] != null) return PERIODS[i]
  }
  return null
}

export function latestActual(kpi: Kpi): number | null {
  const p = latestPeriod(kpi)
  return p ? kpi.actuals[p] : null
}

// A KPI's current score = attainment at its most recent reported period.
export function kpiScore(kpi: Kpi): number | null {
  const p = latestPeriod(kpi)
  return p == null ? null : attainmentFor(kpi, kpi.actuals[p])
}

// Default thresholds for composite (objective / perspective / scorecard) scores.
export const GREEN_AT = 90
export const RED_BELOW = 70

export function statusOfScore(score: number | null, greenAt = GREEN_AT, redBelow = RED_BELOW): Status {
  if (score == null) return 'nodata'
  if (score >= greenAt) return 'on'
  if (score >= redBelow) return 'risk'
  return 'off'
}

export function kpiStatus(kpi: Kpi): Status {
  return statusOfScore(kpiScore(kpi), kpi.greenAt, kpi.redBelow)
}

// Weighted average over items that have data; weights renormalize over the
// reporting subset so missing data doesn't silently read as zero.
export function weightedScore(items: { score: number | null; weight: number }[]): number | null {
  const withData = items.filter((i) => i.score != null && i.weight > 0)
  const totalW = withData.reduce((s, i) => s + i.weight, 0)
  if (totalW === 0) return null
  return withData.reduce((s, i) => s + (i.score as number) * i.weight, 0) / totalW
}

export function kpisOfObjective(state: AppState, objectiveId: string): Kpi[] {
  return state.kpis.filter((k) => k.objectiveId === objectiveId)
}

export function objectivesOfScorecard(state: AppState, scorecardId: string): Objective[] {
  return state.objectives.filter((o) => o.scorecardId === scorecardId)
}

export function objectiveScore(state: AppState, objective: Objective): number | null {
  return weightedScore(kpisOfObjective(state, objective.id).map((k) => ({ score: kpiScore(k), weight: k.weight })))
}

export function perspectiveScore(state: AppState, scorecard: Scorecard, perspective: PerspectiveKey): number | null {
  const objs = objectivesOfScorecard(state, scorecard.id).filter((o) => o.perspective === perspective)
  return weightedScore(objs.map((o) => ({ score: objectiveScore(state, o), weight: o.weight })))
}

export function scorecardScore(state: AppState, scorecard: Scorecard): number | null {
  return weightedScore(
    PERSPECTIVES.map((p) => ({
      score: perspectiveScore(state, scorecard, p.key),
      weight: scorecard.perspectiveWeights[p.key] ?? 0,
    })),
  )
}

export function childScorecards(state: AppState, scorecardId: string | null): Scorecard[] {
  return state.scorecards.filter((s) => s.parentId === scorecardId)
}

export function childObjectives(state: AppState, objectiveId: string): Objective[] {
  return state.objectives.filter((o) => o.parentObjectiveId === objectiveId)
}

// KPI trend as (period, attainment) points for periods with data.
export function kpiSeries(kpi: Kpi): { period: string; value: number }[] {
  return PERIODS.filter((p) => kpi.actuals[p] != null).map((p) => ({ period: p, value: kpi.actuals[p] }))
}

export function formatValue(value: number | null, unit: string): string {
  if (value == null) return '—'
  const abs = Math.abs(value)
  const num =
    abs >= 1000000 ? `${(value / 1000000).toFixed(1)}M` :
    abs >= 10000 ? `${(value / 1000).toFixed(1)}K` :
    Number.isInteger(value) ? value.toLocaleString() :
    value.toLocaleString(undefined, { maximumFractionDigits: 1 })
  if (unit === '%') return `${num}%`
  if (unit === 'SAR') return `SAR ${num}`
  return unit ? `${num} ${unit}` : `${num}`
}

export const STATUS_META: Record<Status, { label: string; icon: string }> = {
  on: { label: 'On track', icon: '●' },
  risk: { label: 'At risk', icon: '▲' },
  off: { label: 'Off track', icon: '■' },
  nodata: { label: 'No data', icon: '○' },
}
