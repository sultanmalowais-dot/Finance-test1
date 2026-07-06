import React from 'react'
import { useStore } from '../store'
import { Objective, PERSPECTIVES } from '../types'
import { childObjectives, objectiveScore, statusOfScore } from '../scoring'
import { href } from '../router'
import { ScoreBar, StatusChip, EmptyState } from '../components/ui'

// Line-of-sight map: each top-level objective with the cascaded objectives
// that support it, all the way down the hierarchy.
export function Alignment() {
  const { state } = useStore()
  const org = state.scorecards.find((s) => s.level === 'organization') ?? state.scorecards[0]

  if (!org) {
    return (
      <div className="page">
        <h1 className="page-title">Alignment</h1>
        <EmptyState title="Nothing to align yet" body="Create scorecards and link objectives to see the cascade map." />
      </div>
    )
  }

  const orphans = state.objectives.filter((o) => {
    const card = state.scorecards.find((s) => s.id === o.scorecardId)
    return card && card.parentId != null && o.parentObjectiveId == null
  })

  return (
    <div className="page">
      <header className="page-head">
        <div>
          <h1 className="page-title">Alignment</h1>
          <p className="page-sub">Line of sight — how every cascaded objective supports {org.name}'s strategy.</p>
        </div>
      </header>

      {PERSPECTIVES.map((p) => {
        const objectives = state.objectives.filter((o) => o.scorecardId === org.id && o.perspective === p.key)
        if (objectives.length === 0) return null
        return (
          <section key={p.key} className="perspective">
            <div className="perspective-head"><h2>{p.name}</h2></div>
            {objectives.map((o) => <AlignmentNode key={o.id} objective={o} depth={0} />)}
          </section>
        )
      })}

      {orphans.length > 0 && (
        <section className="card">
          <div className="card-head">
            <h2>Not yet aligned</h2>
            <span className="card-hint">Objectives on cascaded scorecards that don't support anything upstream — link them from their scorecard.</span>
          </div>
          <ul className="orphan-list">
            {orphans.map((o) => {
              const card = state.scorecards.find((s) => s.id === o.scorecardId)
              return (
                <li key={o.id}>
                  <a className="link" href={href(`/scorecard/${o.scorecardId}`)}>{card?.name}</a>
                  <span className="quiet"> — {o.name}</span>
                </li>
              )
            })}
          </ul>
        </section>
      )}
    </div>
  )
}

function AlignmentNode({ objective, depth }: { objective: Objective; depth: number }) {
  const { state } = useStore()
  const scorecard = state.scorecards.find((s) => s.id === objective.scorecardId)
  const score = objectiveScore(state, objective)
  const status = statusOfScore(score)
  const supporters = childObjectives(state, objective.id)

  return (
    <div className="align-node" style={{ marginLeft: depth * 28 }}>
      <div className="card align-card">
        <div className="align-main">
          {depth > 0 && <span className="align-arrow" aria-hidden>↳</span>}
          <div>
            <span className="kpi-name">{objective.name}</span>
            <span className="kpi-context">
              <a className="link" href={href(`/scorecard/${objective.scorecardId}`)}>{scorecard?.name}</a>
            </span>
          </div>
        </div>
        <div className="align-score">
          <ScoreBar score={score} status={status} />
          <StatusChip status={status} compact />
        </div>
      </div>
      {supporters.map((s) => <AlignmentNode key={s.id} objective={s} depth={depth + 1} />)}
    </div>
  )
}
