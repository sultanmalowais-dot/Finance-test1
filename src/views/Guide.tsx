import React from 'react'
import { useStore } from '../store'

export function Guide() {
  const { dispatch } = useStore()
  return (
    <div className="page page-narrow">
      <header className="page-head">
        <div>
          <h1 className="page-title">How this platform works</h1>
          <p className="page-sub">The methodology baked into Ektifa Performance, and how to run it well.</p>
        </div>
      </header>

      <section className="card prose">
        <h2>The Balanced Scorecard</h2>
        <p>
          This platform follows the Balanced Scorecard method (Kaplan &amp; Norton), the most widely adopted
          framework for strategy execution. Every scorecard views performance through four perspectives, so
          financial results are always balanced against the drivers that produce them:
        </p>
        <ul>
          <li><strong>Financial</strong> — how do we look to our shareholders?</li>
          <li><strong>Customer</strong> — how do our customers see us?</li>
          <li><strong>Internal Process</strong> — what must we excel at?</li>
          <li><strong>Learning &amp; Growth</strong> — how do we sustain our ability to improve?</li>
        </ul>
        <p>
          Each perspective holds <strong>objectives</strong> (the outcomes you want), and each objective is measured
          by one or more <strong>KPIs</strong> (the numbers that prove it). Weights at every layer — perspective,
          objective, KPI — control how much each contributes to the composite score.
        </p>

        <h2>Cascading, up and down</h2>
        <p>
          Strategy cascades <em>down</em>: the organization scorecard sets direction; each department scorecard links
          its objectives to the corporate objective it supports; teams link to their department in turn. Performance
          then rolls <em>up</em>: KPI scores roll into objectives, objectives into perspectives, perspectives into the
          scorecard's composite score — and the Alignment view shows the full line of sight from any front-line
          objective to the strategy it serves.
        </p>
        <p>
          When you create an objective on a cascaded scorecard, use the <strong>“Supports”</strong> field to link it
          upward. Anything left unlinked appears in Alignment under “Not yet aligned” so gaps are visible, not silent.
        </p>

        <h2>How scoring works</h2>
        <ul>
          <li>Each KPI's <strong>attainment score</strong> compares its latest actual to target: actual ÷ target for
            “higher is better” measures, target ÷ actual for “lower is better” ones, expressed on a 0–120 scale.
            The cap at 120 stops one over-performer from hiding problems elsewhere.</li>
          <li><strong>Status thresholds</strong>: a score of 90+ is on track, 70–89 is at risk, below 70 is off track
            (adjustable per KPI).</li>
          <li>Composite scores are <strong>weighted averages</strong>. KPIs without data are excluded and the
            remaining weights renormalized, so a missing number never silently reads as zero — it reads as “no data.”</li>
        </ul>

        <h2>Writing good KPIs</h2>
        <ul>
          <li><strong>Few and vital</strong> — 1–3 KPIs per objective, roughly 8–15 per scorecard. More measures means less focus.</li>
          <li><strong>SMART</strong> — specific, measurable, achievable, relevant, time-bound. Record the definition and
            data source on the KPI so everyone computes the same number.</li>
          <li><strong>One accountable owner</strong> per KPI and per scorecard — shared ownership is no ownership.</li>
          <li><strong>Mix leading and lagging</strong> — pair outcome measures (revenue, retention) with driver measures
            (pipeline coverage, training hours) that predict them.</li>
          <li><strong>Targets from baseline</strong> — set targets against last year's actuals, stretch but achievable.</li>
        </ul>

        <h2>Running the rhythm</h2>
        <ul>
          <li><strong>Monthly</strong>: owners report actuals; review anything at risk or off track and agree actions.</li>
          <li><strong>Quarterly</strong>: review objectives and targets; re-forecast where the context changed.</li>
          <li><strong>Annually</strong>: refresh the strategy map, re-cascade, and reset targets.</li>
          <li>Discuss the <em>reds first</em> — a review that only celebrates greens changes nothing.</li>
        </ul>
      </section>

      <section className="card prose">
        <h2>Demo data</h2>
        <p>
          The app ships with a worked example — Ektifa's corporate scorecard cascaded to four departments and a
          front-line team, with six months of actuals. Everything is editable, and all changes are stored in your
          browser. To start over:
        </p>
        <button
          className="btn btn-danger"
          onClick={() => window.confirm('Replace all current data with the demo dataset?') && dispatch({ type: 'resetDemo' })}
        >
          Reset to demo data
        </button>
      </section>
    </div>
  )
}
