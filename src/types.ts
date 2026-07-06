// Domain model — Balanced Scorecard (Kaplan & Norton) structure:
// Scorecard → Perspective → Objective → KPI, with objectives cascading
// to parent-scorecard objectives for line-of-sight alignment.

export type Level = 'organization' | 'department' | 'team' | 'individual'

export type PerspectiveKey = 'financial' | 'customer' | 'internal' | 'learning'

export const PERSPECTIVES: { key: PerspectiveKey; name: string; question: string }[] = [
  { key: 'financial', name: 'Financial', question: 'How do we look to our shareholders?' },
  { key: 'customer', name: 'Customer', question: 'How do our customers see us?' },
  { key: 'internal', name: 'Internal Process', question: 'What must we excel at?' },
  { key: 'learning', name: 'Learning & Growth', question: 'How do we sustain our ability to improve?' },
]

export interface Scorecard {
  id: string
  name: string
  level: Level
  parentId: string | null
  owner: string
  description: string
  // Relative weight of each perspective in the scorecard's composite score.
  perspectiveWeights: Record<PerspectiveKey, number>
}

export interface Objective {
  id: string
  scorecardId: string
  perspective: PerspectiveKey
  name: string
  description: string
  weight: number
  // Objective on the parent scorecard that this objective supports (cascade link).
  parentObjectiveId: string | null
}

export type Direction = 'up' | 'down'

export interface Kpi {
  id: string
  objectiveId: string
  name: string
  description: string
  owner: string
  unit: string
  direction: Direction // 'up' = higher is better, 'down' = lower is better
  weight: number
  target: number
  // Status thresholds on the attainment score (0–120):
  greenAt: number // score at or above → on track
  redBelow: number // score below → off track (between the two → at risk)
  // Actual values keyed by period ('2026-01' … '2026-12').
  actuals: Record<string, number>
}

export type Status = 'on' | 'risk' | 'off' | 'nodata'

export interface AppState {
  scorecards: Scorecard[]
  objectives: Objective[]
  kpis: Kpi[]
}

export const LEVEL_LABELS: Record<Level, string> = {
  organization: 'Organization',
  department: 'Department',
  team: 'Team',
  individual: 'Individual',
}

export const LEVEL_ORDER: Level[] = ['organization', 'department', 'team', 'individual']
