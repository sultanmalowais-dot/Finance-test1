import React, { useEffect } from 'react'
import { Status } from '../types'
import { STATUS_META } from '../scoring'

// Status is never conveyed by color alone: every chip pairs an icon glyph
// with a text label; the tinted background is reinforcement.
export function StatusChip({ status, compact }: { status: Status; compact?: boolean }) {
  const meta = STATUS_META[status]
  return (
    <span className={`chip chip-${status}${compact ? ' chip-compact' : ''}`}>
      <span className="chip-icon" aria-hidden>{meta.icon}</span>
      {meta.label}
    </span>
  )
}

export function statusColor(status: Status): string {
  switch (status) {
    case 'on': return 'var(--status-good)'
    case 'risk': return 'var(--status-warning)'
    case 'off': return 'var(--status-critical)'
    default: return 'var(--ink-muted)'
  }
}

// Donut gauge for composite scores. The track is a light tint of the fill's
// own color so state reads across the whole ring.
export function ScoreRing({ score, status, size = 64 }: { score: number | null; status: Status; size?: number }) {
  const stroke = size >= 96 ? 9 : 6
  const r = (size - stroke) / 2
  const c = 2 * Math.PI * r
  const frac = score == null ? 0 : Math.min(score, 100) / 100
  const color = statusColor(status)
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} role="img"
      aria-label={score == null ? 'No score yet' : `Score ${Math.round(score)} out of 100`}>
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeOpacity={0.16} strokeWidth={stroke} />
      {score != null && (
        <circle
          cx={size / 2} cy={size / 2} r={r} fill="none"
          stroke={color} strokeWidth={stroke} strokeLinecap="round"
          strokeDasharray={`${frac * c} ${c}`}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      )}
      <text x="50%" y="50%" dominantBaseline="central" textAnchor="middle"
        className="ring-value" style={{ fontSize: size * (score == null ? 0.2 : 0.3) }}>
        {score == null ? '—' : Math.round(score)}
      </text>
    </svg>
  )
}

// Horizontal meter for objective / perspective scores.
export function ScoreBar({ score, status }: { score: number | null; status: Status }) {
  const color = statusColor(status)
  const pct = score == null ? 0 : Math.min(score, 100)
  return (
    <div className="scorebar" role="img" aria-label={score == null ? 'No score yet' : `Score ${Math.round(score)}`}>
      <div className="scorebar-track" style={{ background: `color-mix(in srgb, ${color} 14%, var(--surface))` }}>
        <div className="scorebar-fill" style={{ width: `${pct}%`, background: color }} />
      </div>
      <span className="scorebar-value">{score == null ? '—' : Math.round(score)}</span>
    </div>
  )
}

// 12-point sparkline of KPI attainment. Single series: no legend needed.
export function Sparkline({ points, width = 96, height = 28 }: { points: number[]; width?: number; height?: number }) {
  if (points.length === 0) return <span className="spark-empty">no data</span>
  const pad = 5
  const min = Math.min(...points, 60)
  const max = Math.max(...points, 110)
  const x = (i: number) => (points.length === 1 ? width / 2 : pad + (i / (points.length - 1)) * (width - pad * 2))
  const y = (v: number) => pad + (1 - (v - min) / (max - min || 1)) * (height - pad * 2)
  const d = points.map((v, i) => `${i === 0 ? 'M' : 'L'}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(' ')
  const last = points[points.length - 1]
  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} aria-hidden className="sparkline">
      <path d={d} fill="none" stroke="var(--chart-line)" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={x(points.length - 1)} cy={y(last)} r={4} fill="var(--chart-line)" stroke="var(--surface)" strokeWidth={2} />
    </svg>
  )
}

export function Modal({ title, onClose, children, wide }: {
  title: string
  onClose: () => void
  children: React.ReactNode
  wide?: boolean
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])
  return (
    <div className="modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className={`modal${wide ? ' modal-wide' : ''}`} role="dialog" aria-modal="true" aria-label={title}>
        <div className="modal-head">
          <h2>{title}</h2>
          <button className="icon-btn" onClick={onClose} aria-label="Close">✕</button>
        </div>
        <div className="modal-body">{children}</div>
      </div>
    </div>
  )
}

export function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <label className="field">
      <span className="field-label">{label}</span>
      {children}
      {hint && <span className="field-hint">{hint}</span>}
    </label>
  )
}

export function EmptyState({ title, body, action }: { title: string; body: string; action?: React.ReactNode }) {
  return (
    <div className="empty-state">
      <p className="empty-title">{title}</p>
      <p className="empty-body">{body}</p>
      {action}
    </div>
  )
}
