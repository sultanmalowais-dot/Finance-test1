import React, { useState } from 'react'
import { useStore } from '../store'
import {
  attainmentFor, formatValue, kpiScore, kpiStatus, latestActual, latestPeriod,
  PERIODS, periodLabel, statusOfScore,
} from '../scoring'
import { href, navigate } from '../router'
import { StatusChip, EmptyState } from '../components/ui'
import { TrendChart } from '../components/TrendChart'
import { KpiForm } from '../components/forms'

export function KpiDetail({ id }: { id: string }) {
  const { state, dispatch } = useStore()
  const kpi = state.kpis.find((k) => k.id === id)
  const [editing, setEditing] = useState(false)

  if (!kpi) {
    return (
      <div className="page">
        <EmptyState title="KPI not found" body="It may have been deleted."
          action={<a className="btn" href={href('/scorecards')}>Back to scorecards</a>} />
      </div>
    )
  }

  const objective = state.objectives.find((o) => o.id === kpi.objectiveId)
  const scorecard = objective && state.scorecards.find((s) => s.id === objective.scorecardId)
  const score = kpiScore(kpi)
  const status = kpiStatus(kpi)
  const latest = latestPeriod(kpi)

  const remove = () => {
    if (window.confirm(`Delete KPI “${kpi.name}” and its reported data?`)) {
      dispatch({ type: 'deleteKpi', id: kpi.id })
      navigate(scorecard ? `/scorecard/${scorecard.id}` : '/scorecards')
    }
  }

  const setValue = (period: string, raw: string) => {
    const trimmed = raw.trim()
    const value = trimmed === '' ? null : Number(trimmed)
    if (value != null && Number.isNaN(value)) return
    dispatch({ type: 'setActual', kpiId: kpi.id, period, value })
  }

  return (
    <div className="page">
      <nav className="breadcrumb">
        <a href={href('/scorecards')}>Scorecards</a>
        {scorecard && <><span>/</span><a href={href(`/scorecard/${scorecard.id}`)}>{scorecard.name}</a></>}
        <span>/</span><span className="crumb-here">{kpi.name}</span>
      </nav>

      <header className="page-head detail-head">
        <div>
          <h1 className="page-title">{kpi.name}</h1>
          <p className="page-sub">
            {objective && <>Measures “{objective.name}”</>}
            {kpi.owner ? ` · owned by ${kpi.owner}` : ''} · {kpi.direction === 'up' ? 'higher is better' : 'lower is better'}
          </p>
          {kpi.description && <p className="page-desc">{kpi.description}</p>}
        </div>
        <div className="head-actions">
          <button className="btn" onClick={() => setEditing(true)}>Edit</button>
          <button className="btn btn-danger" onClick={remove}>Delete</button>
        </div>
      </header>

      <div className="stat-row">
        <div className="stat-tile card">
          <span className="stat-label">Latest actual{latest ? ` (${periodLabel(latest)})` : ''}</span>
          <span className="stat-value">{formatValue(latestActual(kpi), kpi.unit)}</span>
        </div>
        <div className="stat-tile card">
          <span className="stat-label">Target</span>
          <span className="stat-value">{formatValue(kpi.target, kpi.unit)}</span>
        </div>
        <div className="stat-tile card">
          <span className="stat-label">Attainment score</span>
          <span className="stat-value">{score == null ? '—' : Math.round(score)}</span>
        </div>
        <div className="stat-tile card">
          <span className="stat-label">Status</span>
          <StatusChip status={status} />
        </div>
      </div>

      <section className="card">
        <div className="card-head">
          <h2>Trend</h2>
          <span className="card-hint">Monthly actuals against target · score ≥ {kpi.greenAt} is on track, below {kpi.redBelow} is off track</span>
        </div>
        <TrendChart kpi={kpi} />
      </section>

      <section className="card">
        <div className="card-head">
          <h2>Monthly data</h2>
          <span className="card-hint">Type a value to report a month; clear it to remove the data point.</span>
        </div>
        <div className="data-grid-wrap">
          <table className="table data-table">
            <thead>
              <tr>
                <th>Month</th>
                {PERIODS.map((p) => <th key={p} className="num">{periodLabel(p)}</th>)}
              </tr>
            </thead>
            <tbody>
              <tr>
                <th>Actual</th>
                {PERIODS.map((p) => (
                  <td key={p}>
                    <input
                      className="cell-input"
                      inputMode="decimal"
                      defaultValue={kpi.actuals[p] ?? ''}
                      key={`${p}-${kpi.actuals[p] ?? ''}`}
                      onBlur={(e) => setValue(p, e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && (e.target as HTMLInputElement).blur()}
                      aria-label={`Actual for ${periodLabel(p)}`}
                    />
                  </td>
                ))}
              </tr>
              <tr>
                <th>Score</th>
                {PERIODS.map((p) => {
                  const v = kpi.actuals[p]
                  const s = v == null ? null : attainmentFor(kpi, v)
                  const st = statusOfScore(s, kpi.greenAt, kpi.redBelow)
                  return (
                    <td key={p} className={`num score-cell score-${st}`}>
                      {s == null ? '—' : Math.round(s)}
                    </td>
                  )
                })}
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {editing && objective && <KpiForm existing={kpi} objective={objective} onClose={() => setEditing(false)} />}
    </div>
  )
}
