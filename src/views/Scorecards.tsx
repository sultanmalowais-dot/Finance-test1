import React, { useState } from 'react'
import { useStore } from '../store'
import { LEVEL_LABELS, Scorecard } from '../types'
import { childScorecards, scorecardScore, statusOfScore } from '../scoring'
import { href } from '../router'
import { ScoreRing, StatusChip, EmptyState } from '../components/ui'
import { ScorecardForm } from '../components/forms'

export function Scorecards() {
  const { state } = useStore()
  const [creating, setCreating] = useState(false)
  const roots = state.scorecards.filter(
    (s) => s.parentId == null || !state.scorecards.some((p) => p.id === s.parentId),
  )

  return (
    <div className="page">
      <header className="page-head">
        <div>
          <h1 className="page-title">Scorecards</h1>
          <p className="page-sub">The cascade — every scorecard rolls up to the one above it.</p>
        </div>
        <button className="btn btn-primary" onClick={() => setCreating(true)}>+ New scorecard</button>
      </header>

      {roots.length === 0 ? (
        <EmptyState title="No scorecards yet"
          body="Start with your organization scorecard, then cascade departments and teams beneath it."
          action={<button className="btn btn-primary" onClick={() => setCreating(true)}>Create the first scorecard</button>} />
      ) : (
        <div className="tree">
          {roots.map((r) => <ScorecardBranch key={r.id} scorecard={r} depth={0} />)}
        </div>
      )}

      {creating && <ScorecardForm onClose={() => setCreating(false)} />}
    </div>
  )
}

function ScorecardBranch({ scorecard, depth }: { scorecard: Scorecard; depth: number }) {
  const { state } = useStore()
  const score = scorecardScore(state, scorecard)
  const status = statusOfScore(score)
  const children = childScorecards(state, scorecard.id)
  const kpiCount = state.objectives
    .filter((o) => o.scorecardId === scorecard.id)
    .reduce((n, o) => n + state.kpis.filter((k) => k.objectiveId === o.id).length, 0)

  return (
    <div className="branch" style={{ marginLeft: depth === 0 ? 0 : 28 }}>
      <a className="card tree-card" href={href(`/scorecard/${scorecard.id}`)}>
        <ScoreRing score={score} status={status} size={52} />
        <div className="tree-main">
          <span className="tree-name">{scorecard.name}</span>
          <span className="kpi-context">{LEVEL_LABELS[scorecard.level]} · {scorecard.owner || 'Unowned'} · {kpiCount} KPIs</span>
        </div>
        <StatusChip status={status} compact />
      </a>
      {children.length > 0 && (
        <div className="tree-children">
          {children.map((c) => <ScorecardBranch key={c.id} scorecard={c} depth={depth + 1} />)}
        </div>
      )}
    </div>
  )
}
