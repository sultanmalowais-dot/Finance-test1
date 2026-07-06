import React from 'react'
import { useStore } from '../store'
import { PERSPECTIVES } from '../types'
import {
  childScorecards, formatValue, kpiScore, kpiSeries, kpiStatus, latestActual, latestPeriod,
  periodLabel, perspectiveScore, scorecardScore, statusOfScore,
} from '../scoring'
import { href } from '../router'
import { ScoreRing, Sparkline, StatusChip, EmptyState } from '../components/ui'

export function Overview() {
  const { state } = useStore()
  const org = state.scorecards.find((s) => s.level === 'organization') ?? state.scorecards[0]

  if (!org) {
    return (
      <div className="page">
        <h1 className="page-title">Overview</h1>
        <EmptyState title="No scorecards yet" body="Create your organization scorecard to get started."
          action={<a className="btn btn-primary" href={href('/scorecards')}>Go to scorecards</a>} />
      </div>
    )
  }

  const orgScore = scorecardScore(state, org)
  const orgStatus = statusOfScore(orgScore)
  const latest = state.kpis.map(latestPeriod).filter(Boolean).sort().pop() as string | undefined

  const attention = state.kpis
    .map((k) => ({ kpi: k, score: kpiScore(k), status: kpiStatus(k) }))
    .filter((r) => r.status === 'risk' || r.status === 'off')
    .sort((a, b) => (a.score ?? 0) - (b.score ?? 0))
    .slice(0, 6)

  const children = childScorecards(state, org.id)

  return (
    <div className="page">
      <header className="page-head">
        <div>
          <h1 className="page-title">How is {org.name} performing?</h1>
          <p className="page-sub">{latest ? `As of ${periodLabel(latest)} — ` : ''}weighted across the four Balanced Scorecard perspectives.</p>
        </div>
      </header>

      <section className="hero card">
        <div className="hero-ring">
          <ScoreRing score={orgScore} status={orgStatus} size={128} />
        </div>
        <div className="hero-copy">
          <div className="hero-line">
            <span className="hero-label">{org.name} composite score</span>
            <StatusChip status={orgStatus} />
          </div>
          <p className="hero-desc">{org.description}</p>
          <a className="link" href={href(`/scorecard/${org.id}`)}>Open the {org.name} scorecard →</a>
        </div>
        <div className="hero-perspectives">
          {PERSPECTIVES.map((p) => {
            const score = perspectiveScore(state, org, p.key)
            const status = statusOfScore(score)
            return (
              <div key={p.key} className="stat-tile">
                <span className="stat-label">{p.name}</span>
                <span className="stat-value">{score == null ? '—' : Math.round(score)}</span>
                <StatusChip status={status} compact />
              </div>
            )
          })}
        </div>
      </section>

      <div className="two-col">
        <section className="card">
          <div className="card-head">
            <h2>Needs attention</h2>
            <span className="card-hint">Lowest-scoring KPIs across every scorecard</span>
          </div>
          {attention.length === 0 ? (
            <p className="quiet">Everything with data is on track. Nice.</p>
          ) : (
            <table className="table">
              <thead>
                <tr><th>KPI</th><th>Actual vs target</th><th>Trend</th><th>Status</th></tr>
              </thead>
              <tbody>
                {attention.map(({ kpi, status }) => {
                  const objective = state.objectives.find((o) => o.id === kpi.objectiveId)
                  const scorecard = objective && state.scorecards.find((s) => s.id === objective.scorecardId)
                  return (
                    <tr key={kpi.id} className="row-link" onClick={() => (window.location.hash = `#/kpi/${kpi.id}`)}>
                      <td>
                        <span className="kpi-name">{kpi.name}</span>
                        <span className="kpi-context">{scorecard?.name}</span>
                      </td>
                      <td className="num">
                        {formatValue(latestActual(kpi), kpi.unit)} <span className="quiet">/ {formatValue(kpi.target, kpi.unit)}</span>
                      </td>
                      <td><Sparkline points={kpiSeries(kpi).map((p) => p.value)} /></td>
                      <td><StatusChip status={status} compact /></td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          )}
        </section>

        <section className="card">
          <div className="card-head">
            <h2>Cascade</h2>
            <span className="card-hint">Scorecards reporting up to {org.name}</span>
          </div>
          {children.length === 0 ? (
            <p className="quiet">No cascaded scorecards yet.</p>
          ) : (
            <ul className="cascade-list">
              {children.map((c) => {
                const score = scorecardScore(state, c)
                const status = statusOfScore(score)
                return (
                  <li key={c.id}>
                    <a className="cascade-item" href={href(`/scorecard/${c.id}`)}>
                      <ScoreRing score={score} status={status} size={44} />
                      <span className="cascade-name">
                        {c.name}
                        <span className="kpi-context">{c.owner}</span>
                      </span>
                      <StatusChip status={status} compact />
                    </a>
                  </li>
                )
              })}
            </ul>
          )}
          <a className="link block-link" href={href('/scorecards')}>View the full hierarchy →</a>
        </section>
      </div>
    </div>
  )
}
