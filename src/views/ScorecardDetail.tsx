import React, { useState } from 'react'
import { useStore } from '../store'
import { Kpi, LEVEL_LABELS, Objective, PERSPECTIVES, PerspectiveKey, Scorecard } from '../types'
import {
  childObjectives, childScorecards, formatValue, kpiScore, kpiSeries, kpiStatus, latestActual,
  objectiveScore, objectivesOfScorecard, kpisOfObjective, perspectiveScore, scorecardScore, statusOfScore,
} from '../scoring'
import { href, navigate } from '../router'
import { ScoreBar, ScoreRing, Sparkline, StatusChip, EmptyState } from '../components/ui'
import { KpiForm, ObjectiveForm, ScorecardForm } from '../components/forms'

export function ScorecardDetail({ id }: { id: string }) {
  const { state, dispatch } = useStore()
  const scorecard = state.scorecards.find((s) => s.id === id)
  const [editing, setEditing] = useState(false)
  const [addingObjective, setAddingObjective] = useState<PerspectiveKey | null>(null)

  if (!scorecard) {
    return (
      <div className="page">
        <EmptyState title="Scorecard not found" body="It may have been deleted."
          action={<a className="btn" href={href('/scorecards')}>Back to scorecards</a>} />
      </div>
    )
  }

  const score = scorecardScore(state, scorecard)
  const status = statusOfScore(score)
  const parent = state.scorecards.find((s) => s.id === scorecard.parentId)
  const children = childScorecards(state, scorecard.id)

  const remove = () => {
    if (window.confirm(`Delete “${scorecard.name}” and all of its objectives and KPIs? Child scorecards are kept and re-attached one level up.`)) {
      dispatch({ type: 'deleteScorecard', id: scorecard.id })
      navigate('/scorecards')
    }
  }

  return (
    <div className="page">
      <nav className="breadcrumb">
        <a href={href('/scorecards')}>Scorecards</a>
        {parent && <><span>/</span><a href={href(`/scorecard/${parent.id}`)}>{parent.name}</a></>}
        <span>/</span><span className="crumb-here">{scorecard.name}</span>
      </nav>

      <header className="page-head detail-head">
        <div className="detail-title">
          <ScoreRing score={score} status={status} size={84} />
          <div>
            <h1 className="page-title">{scorecard.name}</h1>
            <p className="page-sub">
              {LEVEL_LABELS[scorecard.level]}{scorecard.owner ? ` · ${scorecard.owner}` : ''}
              {parent ? <> · cascades from <a className="link" href={href(`/scorecard/${parent.id}`)}>{parent.name}</a></> : ''}
            </p>
            {scorecard.description && <p className="page-desc">{scorecard.description}</p>}
          </div>
        </div>
        <div className="head-actions">
          <StatusChip status={status} />
          <button className="btn" onClick={() => setEditing(true)}>Edit</button>
          <button className="btn btn-danger" onClick={remove}>Delete</button>
        </div>
      </header>

      {PERSPECTIVES.map((p) => {
        const pScore = perspectiveScore(state, scorecard, p.key)
        const pStatus = statusOfScore(pScore)
        const objectives = objectivesOfScorecard(state, scorecard.id).filter((o) => o.perspective === p.key)
        return (
          <section key={p.key} className="perspective">
            <div className="perspective-head">
              <div>
                <h2>{p.name} <span className="weight-tag">{scorecard.perspectiveWeights[p.key] ?? 0}%</span></h2>
                <span className="card-hint">{p.question}</span>
              </div>
              <div className="perspective-score">
                <ScoreBar score={pScore} status={pStatus} />
                <button className="btn btn-small" onClick={() => setAddingObjective(p.key)}>+ Objective</button>
              </div>
            </div>
            {objectives.length === 0 ? (
              <p className="quiet perspective-empty">No objectives in this perspective yet.</p>
            ) : (
              objectives.map((o) => <ObjectiveCard key={o.id} objective={o} scorecard={scorecard} />)
            )}
          </section>
        )
      })}

      {children.length > 0 && (
        <section className="card">
          <div className="card-head"><h2>Cascaded scorecards</h2></div>
          <ul className="cascade-list">
            {children.map((c) => {
              const cScore = scorecardScore(state, c)
              const cStatus = statusOfScore(cScore)
              return (
                <li key={c.id}>
                  <a className="cascade-item" href={href(`/scorecard/${c.id}`)}>
                    <ScoreRing score={cScore} status={cStatus} size={44} />
                    <span className="cascade-name">{c.name}<span className="kpi-context">{LEVEL_LABELS[c.level]}</span></span>
                    <StatusChip status={cStatus} compact />
                  </a>
                </li>
              )
            })}
          </ul>
        </section>
      )}

      {editing && <ScorecardForm existing={scorecard} onClose={() => setEditing(false)} />}
      {addingObjective && (
        <ObjectiveForm scorecard={scorecard} defaultPerspective={addingObjective} onClose={() => setAddingObjective(null)} />
      )}
    </div>
  )
}

function ObjectiveCard({ objective, scorecard }: { objective: Objective; scorecard: Scorecard }) {
  const { state, dispatch } = useStore()
  const [editing, setEditing] = useState(false)
  const [addingKpi, setAddingKpi] = useState(false)
  const score = objectiveScore(state, objective)
  const status = statusOfScore(score)
  const kpis = kpisOfObjective(state, objective.id)
  const parentObjective = state.objectives.find((o) => o.id === objective.parentObjectiveId)
  const supporters = childObjectives(state, objective.id)

  const remove = () => {
    if (window.confirm(`Delete objective “${objective.name}” and its ${kpis.length} KPI(s)?`)) {
      dispatch({ type: 'deleteObjective', id: objective.id })
    }
  }

  return (
    <div className="card objective-card">
      <div className="objective-head">
        <div className="objective-title">
          <h3>{objective.name} <span className="weight-tag">{objective.weight}%</span></h3>
          {parentObjective && (
            <span className="cascade-tag" title="This objective supports a parent-scorecard objective">
              ↑ supports “{parentObjective.name}”
            </span>
          )}
          {supporters.length > 0 && (
            <span className="cascade-tag">↓ supported by {supporters.length} cascaded objective{supporters.length > 1 ? 's' : ''}</span>
          )}
        </div>
        <div className="objective-actions">
          <ScoreBar score={score} status={status} />
          <button className="btn btn-small" onClick={() => setAddingKpi(true)}>+ KPI</button>
          <button className="btn btn-small" onClick={() => setEditing(true)}>Edit</button>
          <button className="btn btn-small btn-danger" onClick={remove}>Delete</button>
        </div>
      </div>
      {objective.description && <p className="quiet objective-desc">{objective.description}</p>}

      {kpis.length === 0 ? (
        <p className="quiet">No KPIs yet — an objective needs at least one measure.</p>
      ) : (
        <table className="table kpi-table">
          <thead>
            <tr><th>KPI</th><th>Weight</th><th>Actual vs target</th><th>Trend</th><th>Score</th><th>Status</th></tr>
          </thead>
          <tbody>
            {kpis.map((k) => <KpiRow key={k.id} kpi={k} />)}
          </tbody>
        </table>
      )}

      {editing && <ObjectiveForm existing={objective} scorecard={scorecard} onClose={() => setEditing(false)} />}
      {addingKpi && <KpiForm objective={objective} onClose={() => setAddingKpi(false)} />}
    </div>
  )
}

function KpiRow({ kpi }: { kpi: Kpi }) {
  const score = kpiScore(kpi)
  const status = kpiStatus(kpi)
  return (
    <tr className="row-link" onClick={() => (window.location.hash = `#/kpi/${kpi.id}`)}>
      <td>
        <span className="kpi-name">{kpi.name}</span>
        {kpi.owner && <span className="kpi-context">{kpi.owner}</span>}
      </td>
      <td className="num">{kpi.weight}%</td>
      <td className="num">
        {formatValue(latestActual(kpi), kpi.unit)} <span className="quiet">/ {formatValue(kpi.target, kpi.unit)}</span>
      </td>
      <td><Sparkline points={kpiSeries(kpi).map((p) => p.value)} /></td>
      <td className="num">{score == null ? '—' : Math.round(score)}</td>
      <td><StatusChip status={status} compact /></td>
    </tr>
  )
}
