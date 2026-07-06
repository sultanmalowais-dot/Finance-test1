import React, { useState } from 'react'
import { Kpi, Level, LEVEL_LABELS, LEVEL_ORDER, Objective, PERSPECTIVES, PerspectiveKey, Scorecard } from '../types'
import { useStore, newId } from '../store'
import { Field, Modal } from './ui'
import { GREEN_AT, RED_BELOW } from '../scoring'

export function ScorecardForm({ existing, defaultParentId, onClose }: {
  existing?: Scorecard
  defaultParentId?: string | null
  onClose: () => void
}) {
  const { state, dispatch } = useStore()
  const [name, setName] = useState(existing?.name ?? '')
  const [level, setLevel] = useState<Level>(existing?.level ?? 'department')
  const [parentId, setParentId] = useState<string | null>(existing?.parentId ?? defaultParentId ?? null)
  const [owner, setOwner] = useState(existing?.owner ?? '')
  const [description, setDescription] = useState(existing?.description ?? '')
  const [weights, setWeights] = useState<Record<PerspectiveKey, number>>(
    existing?.perspectiveWeights ?? { financial: 30, customer: 25, internal: 25, learning: 20 },
  )

  const weightSum = PERSPECTIVES.reduce((s, p) => s + (weights[p.key] || 0), 0)
  // a scorecard can't be its own parent (nor, simply, re-parented under itself)
  const parentOptions = state.scorecards.filter((s) => s.id !== existing?.id)

  const save = () => {
    if (!name.trim()) return
    const scorecard: Scorecard = {
      id: existing?.id ?? newId(),
      name: name.trim(),
      level,
      parentId,
      owner: owner.trim(),
      description: description.trim(),
      perspectiveWeights: weights,
    }
    dispatch({ type: existing ? 'updateScorecard' : 'addScorecard', scorecard })
    onClose()
  }

  return (
    <Modal title={existing ? 'Edit scorecard' : 'New scorecard'} onClose={onClose}>
      <Field label="Name">
        <input autoFocus value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Operations" />
      </Field>
      <div className="field-row">
        <Field label="Level">
          <select value={level} onChange={(e) => setLevel(e.target.value as Level)}>
            {LEVEL_ORDER.map((l) => <option key={l} value={l}>{LEVEL_LABELS[l]}</option>)}
          </select>
        </Field>
        <Field label="Cascades from" hint="The scorecard one level up that this one supports.">
          <select value={parentId ?? ''} onChange={(e) => setParentId(e.target.value || null)}>
            <option value="">None (top level)</option>
            {parentOptions.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
        </Field>
      </div>
      <Field label="Owner">
        <input value={owner} onChange={(e) => setOwner(e.target.value)} placeholder="e.g. VP Operations" />
      </Field>
      <Field label="Description">
        <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={2} />
      </Field>
      <Field label="Perspective weights" hint={weightSum === 100 ? 'Weights total 100%.' : `Weights total ${weightSum}% — they are renormalized in scoring, but 100% is easiest to read.`}>
        <div className="weight-grid">
          {PERSPECTIVES.map((p) => (
            <label key={p.key} className="weight-cell">
              <span>{p.name}</span>
              <input type="number" min={0} max={100} value={weights[p.key]}
                onChange={(e) => setWeights({ ...weights, [p.key]: Number(e.target.value) })} />
            </label>
          ))}
        </div>
      </Field>
      <div className="modal-actions">
        <button className="btn" onClick={onClose}>Cancel</button>
        <button className="btn btn-primary" onClick={save} disabled={!name.trim()}>
          {existing ? 'Save changes' : 'Create scorecard'}
        </button>
      </div>
    </Modal>
  )
}

export function ObjectiveForm({ existing, scorecard, defaultPerspective, onClose }: {
  existing?: Objective
  scorecard: Scorecard
  defaultPerspective?: PerspectiveKey
  onClose: () => void
}) {
  const { state, dispatch } = useStore()
  const [name, setName] = useState(existing?.name ?? '')
  const [perspective, setPerspective] = useState<PerspectiveKey>(existing?.perspective ?? defaultPerspective ?? 'financial')
  const [weight, setWeight] = useState(existing?.weight ?? 50)
  const [parentObjectiveId, setParentObjectiveId] = useState<string | null>(existing?.parentObjectiveId ?? null)
  const [description, setDescription] = useState(existing?.description ?? '')

  // Cascade candidates: objectives on the parent scorecard.
  const parentCard = state.scorecards.find((s) => s.id === scorecard.parentId)
  const parentObjectives = parentCard ? state.objectives.filter((o) => o.scorecardId === parentCard.id) : []

  const save = () => {
    if (!name.trim()) return
    const objective: Objective = {
      id: existing?.id ?? newId(),
      scorecardId: scorecard.id,
      perspective,
      name: name.trim(),
      description: description.trim(),
      weight: Math.max(0, weight),
      parentObjectiveId,
    }
    dispatch({ type: existing ? 'updateObjective' : 'addObjective', objective })
    onClose()
  }

  return (
    <Modal title={existing ? 'Edit objective' : `New objective — ${scorecard.name}`} onClose={onClose}>
      <Field label="Objective" hint="A short verb phrase describing the outcome, e.g. “Deliver on time, first time.”">
        <input autoFocus value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Improve customer retention" />
      </Field>
      <div className="field-row">
        <Field label="Perspective">
          <select value={perspective} onChange={(e) => setPerspective(e.target.value as PerspectiveKey)}>
            {PERSPECTIVES.map((p) => <option key={p.key} value={p.key}>{p.name}</option>)}
          </select>
        </Field>
        <Field label="Weight" hint="Relative importance within its perspective.">
          <input type="number" min={0} max={100} value={weight} onChange={(e) => setWeight(Number(e.target.value))} />
        </Field>
      </div>
      {parentCard && (
        <Field label={`Supports (on ${parentCard.name})`} hint="Links this objective upward so performance cascades with line of sight.">
          <select value={parentObjectiveId ?? ''} onChange={(e) => setParentObjectiveId(e.target.value || null)}>
            <option value="">Not linked</option>
            {parentObjectives.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}
          </select>
        </Field>
      )}
      <Field label="Description">
        <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={2} />
      </Field>
      <div className="modal-actions">
        <button className="btn" onClick={onClose}>Cancel</button>
        <button className="btn btn-primary" onClick={save} disabled={!name.trim()}>
          {existing ? 'Save changes' : 'Create objective'}
        </button>
      </div>
    </Modal>
  )
}

export function KpiForm({ existing, objective, onClose }: {
  existing?: Kpi
  objective: Objective
  onClose: () => void
}) {
  const { dispatch } = useStore()
  const [name, setName] = useState(existing?.name ?? '')
  const [owner, setOwner] = useState(existing?.owner ?? '')
  const [unit, setUnit] = useState(existing?.unit ?? '%')
  const [direction, setDirection] = useState<'up' | 'down'>(existing?.direction ?? 'up')
  const [target, setTarget] = useState(existing?.target ?? 100)
  const [weight, setWeight] = useState(existing?.weight ?? 50)
  const [greenAt, setGreenAt] = useState(existing?.greenAt ?? GREEN_AT)
  const [redBelow, setRedBelow] = useState(existing?.redBelow ?? RED_BELOW)
  const [description, setDescription] = useState(existing?.description ?? '')

  const save = () => {
    if (!name.trim()) return
    const kpi: Kpi = {
      id: existing?.id ?? newId(),
      objectiveId: objective.id,
      name: name.trim(),
      description: description.trim(),
      owner: owner.trim(),
      unit: unit.trim(),
      direction,
      weight: Math.max(0, weight),
      target,
      greenAt,
      redBelow,
      actuals: existing?.actuals ?? {},
    }
    dispatch({ type: existing ? 'updateKpi' : 'addKpi', kpi })
    onClose()
  }

  return (
    <Modal title={existing ? 'Edit KPI' : `New KPI — ${objective.name}`} onClose={onClose}>
      <Field label="KPI name" hint="Make it specific and measurable, e.g. “On-time delivery.”">
        <input autoFocus value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. On-time delivery" />
      </Field>
      <div className="field-row">
        <Field label="Owner">
          <input value={owner} onChange={(e) => setOwner(e.target.value)} placeholder="Accountable person" />
        </Field>
        <Field label="Unit">
          <input value={unit} onChange={(e) => setUnit(e.target.value)} placeholder="%, days, SAR…" />
        </Field>
      </div>
      <div className="field-row">
        <Field label="Direction">
          <select value={direction} onChange={(e) => setDirection(e.target.value as 'up' | 'down')}>
            <option value="up">Higher is better</option>
            <option value="down">Lower is better</option>
          </select>
        </Field>
        <Field label="Target">
          <input type="number" value={target} onChange={(e) => setTarget(Number(e.target.value))} />
        </Field>
        <Field label="Weight">
          <input type="number" min={0} max={100} value={weight} onChange={(e) => setWeight(Number(e.target.value))} />
        </Field>
      </div>
      <div className="field-row">
        <Field label="On track at (score ≥)" hint="Default 90.">
          <input type="number" min={0} max={120} value={greenAt} onChange={(e) => setGreenAt(Number(e.target.value))} />
        </Field>
        <Field label="Off track below (score <)" hint="Default 70.">
          <input type="number" min={0} max={120} value={redBelow} onChange={(e) => setRedBelow(Number(e.target.value))} />
        </Field>
      </div>
      <Field label="Definition / data source">
        <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={2}
          placeholder="How it's calculated and where the number comes from." />
      </Field>
      <div className="modal-actions">
        <button className="btn" onClick={onClose}>Cancel</button>
        <button className="btn btn-primary" onClick={save} disabled={!name.trim()}>
          {existing ? 'Save changes' : 'Create KPI'}
        </button>
      </div>
    </Modal>
  )
}
