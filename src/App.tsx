import React from 'react'
import { StoreProvider } from './store'
import { useRoute, href } from './router'
import { Overview } from './views/Overview'
import { Scorecards } from './views/Scorecards'
import { ScorecardDetail } from './views/ScorecardDetail'
import { KpiDetail } from './views/KpiDetail'
import { Alignment } from './views/Alignment'
import { Guide } from './views/Guide'

const NAV = [
  { path: '', label: 'Overview', icon: '◐' },
  { path: 'scorecards', label: 'Scorecards', icon: '▤' },
  { path: 'alignment', label: 'Alignment', icon: '⇅' },
  { path: 'guide', label: 'Guide', icon: '✦' },
]

function Shell() {
  const route = useRoute()
  const section = route[0] ?? ''

  let view: React.ReactNode
  if (section === 'scorecards') view = <Scorecards />
  else if (section === 'scorecard' && route[1]) view = <ScorecardDetail id={route[1]} />
  else if (section === 'kpi' && route[1]) view = <KpiDetail id={route[1]} />
  else if (section === 'alignment') view = <Alignment />
  else if (section === 'guide') view = <Guide />
  else view = <Overview />

  return (
    <div className="shell">
      <aside className="sidebar">
        <a className="brand" href={href('/')}>
          <span className="brand-mark" aria-hidden>◆</span>
          <span className="brand-text">
            Ektifa
            <span className="brand-sub">Performance</span>
          </span>
        </a>
        <nav className="nav">
          {NAV.map((item) => {
            const isActive = item.path === '' ? section === '' : section === item.path ||
              (item.path === 'scorecards' && (section === 'scorecard' || section === 'kpi'))
            return (
              <a key={item.path} className={`nav-item${isActive ? ' nav-active' : ''}`} href={href(`/${item.path}`)}>
                <span className="nav-icon" aria-hidden>{item.icon}</span>
                {item.label}
              </a>
            )
          })}
        </nav>
        <div className="sidebar-foot">
          <p>Balanced Scorecard · FY2026</p>
        </div>
      </aside>
      <main className="main">{view}</main>
    </div>
  )
}

export default function App() {
  return (
    <StoreProvider>
      <Shell />
    </StoreProvider>
  )
}
