import React, { useRef, useState } from 'react'
import { Kpi } from '../types'
import { attainmentFor, formatValue, PERIODS, periodLabel } from '../scoring'

// KPI actuals over the year with the target as a reference line.
// Hover shows a crosshair + tooltip at the nearest reported month.
export function TrendChart({ kpi }: { kpi: Kpi }) {
  const W = 720
  const H = 260
  const PAD = { top: 20, right: 64, bottom: 32, left: 56 }
  const iw = W - PAD.left - PAD.right
  const ih = H - PAD.top - PAD.bottom

  const points = PERIODS.map((p, i) => ({ period: p, i, value: kpi.actuals[p] as number | undefined }))
  const reported = points.filter((p) => p.value != null) as { period: string; i: number; value: number }[]

  const wrapRef = useRef<HTMLDivElement>(null)
  const [hover, setHover] = useState<number | null>(null)

  if (reported.length === 0) {
    return <div className="trend-empty">No actuals reported yet — add monthly values below to see the trend.</div>
  }

  const values = reported.map((p) => p.value)
  const lo = Math.min(...values, kpi.target)
  const hi = Math.max(...values, kpi.target)
  const span = hi - lo || Math.abs(hi) || 1
  const yMin = lo - span * 0.15
  const yMax = hi + span * 0.15

  const x = (i: number) => PAD.left + (i / (PERIODS.length - 1)) * iw
  const y = (v: number) => PAD.top + (1 - (v - yMin) / (yMax - yMin)) * ih

  // clean y ticks
  const step = niceStep((yMax - yMin) / 4)
  const ticks: number[] = []
  for (let t = Math.ceil(yMin / step) * step; t <= yMax + 1e-9; t += step) ticks.push(Number(t.toFixed(6)))

  const path = reported.map((p, idx) => `${idx === 0 ? 'M' : 'L'}${x(p.i).toFixed(1)},${y(p.value).toFixed(1)}`).join(' ')
  const area = `${path} L${x(reported[reported.length - 1].i).toFixed(1)},${(PAD.top + ih).toFixed(1)} L${x(reported[0].i).toFixed(1)},${(PAD.top + ih).toFixed(1)} Z`

  const onMove = (e: React.MouseEvent) => {
    const rect = wrapRef.current?.getBoundingClientRect()
    if (!rect) return
    const px = ((e.clientX - rect.left) / rect.width) * W
    let best = reported[0]
    for (const p of reported) if (Math.abs(x(p.i) - px) < Math.abs(x(best.i) - px)) best = p
    setHover(best.i)
  }

  const hovered = hover != null ? reported.find((p) => p.i === hover) : undefined
  const tipLeft = hovered ? (x(hovered.i) / W) * 100 : 0

  return (
    <div className="trend-wrap" ref={wrapRef} onMouseMove={onMove} onMouseLeave={() => setHover(null)}>
      <svg viewBox={`0 0 ${W} ${H}`} className="trend-svg" role="img"
        aria-label={`${kpi.name}: monthly actuals against a target of ${formatValue(kpi.target, kpi.unit)}`}>
        {/* gridlines */}
        {ticks.map((t) => (
          <g key={t}>
            <line x1={PAD.left} x2={W - PAD.right} y1={y(t)} y2={y(t)} className="grid-line" />
            <text x={PAD.left - 8} y={y(t)} className="axis-text" textAnchor="end" dominantBaseline="central">
              {compactNum(t)}
            </text>
          </g>
        ))}
        {/* x labels */}
        {points.map((p) => (
          <text key={p.period} x={x(p.i)} y={H - 10} className="axis-text" textAnchor="middle">
            {periodLabel(p.period)}
          </text>
        ))}
        {/* target reference line */}
        <line x1={PAD.left} x2={W - PAD.right} y1={y(kpi.target)} y2={y(kpi.target)} className="target-line" />
        <text x={W - PAD.right + 6} y={y(kpi.target)} className="target-text" dominantBaseline="central">
          Target
        </text>
        {/* crosshair */}
        {hovered && <line x1={x(hovered.i)} x2={x(hovered.i)} y1={PAD.top} y2={PAD.top + ih} className="crosshair" />}
        {/* series */}
        <path d={area} fill="var(--chart-line)" opacity={0.08} />
        <path d={path} fill="none" stroke="var(--chart-line)" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
        {reported.map((p) => (
          <circle key={p.period} cx={x(p.i)} cy={y(p.value)}
            r={p.i === hover ? 6 : 4.5}
            fill="var(--chart-line)" stroke="var(--surface)" strokeWidth={2} />
        ))}
        {/* end label */}
        <text x={x(reported[reported.length - 1].i)} y={y(reported[reported.length - 1].value) - 12}
          className="end-label" textAnchor="middle">
          {formatValue(reported[reported.length - 1].value, kpi.unit)}
        </text>
      </svg>
      {hovered && (
        <div className="trend-tooltip" style={{ left: `${tipLeft}%` }}>
          <div className="tip-period">{periodLabel(hovered.period)}</div>
          <div className="tip-row"><span>Actual</span><strong>{formatValue(hovered.value, kpi.unit)}</strong></div>
          <div className="tip-row"><span>Target</span><strong>{formatValue(kpi.target, kpi.unit)}</strong></div>
          <div className="tip-row"><span>Attainment</span><strong>{Math.round(attainmentFor(kpi, hovered.value))}%</strong></div>
        </div>
      )}
    </div>
  )
}

function niceStep(rough: number): number {
  const mag = Math.pow(10, Math.floor(Math.log10(Math.abs(rough) || 1)))
  const norm = rough / mag
  const step = norm >= 5 ? 10 : norm >= 2 ? 5 : norm >= 1 ? 2 : 1
  return step * mag
}

function compactNum(v: number): string {
  const abs = Math.abs(v)
  if (abs >= 1000000) return `${(v / 1000000).toFixed(1)}M`
  if (abs >= 1000) return `${(v / 1000).toLocaleString(undefined, { maximumFractionDigits: 1 })}K`
  return v.toLocaleString(undefined, { maximumFractionDigits: 2 })
}
