import React, { createContext, useContext, useEffect, useMemo, useReducer } from 'react'
import { AppState, Kpi, Objective, Scorecard } from './types'
import { buildSeed } from './seed'

const STORAGE_KEY = 'ektifa-pms-v1'

export const newId = () =>
  typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : `id-${Math.random().toString(36).slice(2)}`

type Action =
  | { type: 'addScorecard'; scorecard: Scorecard }
  | { type: 'updateScorecard'; scorecard: Scorecard }
  | { type: 'deleteScorecard'; id: string }
  | { type: 'addObjective'; objective: Objective }
  | { type: 'updateObjective'; objective: Objective }
  | { type: 'deleteObjective'; id: string }
  | { type: 'addKpi'; kpi: Kpi }
  | { type: 'updateKpi'; kpi: Kpi }
  | { type: 'deleteKpi'; id: string }
  | { type: 'setActual'; kpiId: string; period: string; value: number | null }
  | { type: 'resetDemo' }

function reducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case 'addScorecard':
      return { ...state, scorecards: [...state.scorecards, action.scorecard] }
    case 'updateScorecard':
      return { ...state, scorecards: state.scorecards.map((s) => (s.id === action.scorecard.id ? action.scorecard : s)) }
    case 'deleteScorecard': {
      // Remove the scorecard with its objectives and KPIs; re-parent children
      // to the deleted card's parent and detach dangling objective links.
      const target = state.scorecards.find((s) => s.id === action.id)
      const removedObjIds = new Set(state.objectives.filter((o) => o.scorecardId === action.id).map((o) => o.id))
      return {
        scorecards: state.scorecards
          .filter((s) => s.id !== action.id)
          .map((s) => (s.parentId === action.id ? { ...s, parentId: target?.parentId ?? null } : s)),
        objectives: state.objectives
          .filter((o) => o.scorecardId !== action.id)
          .map((o) =>
            o.parentObjectiveId && removedObjIds.has(o.parentObjectiveId) ? { ...o, parentObjectiveId: null } : o,
          ),
        kpis: state.kpis.filter((k) => !removedObjIds.has(k.objectiveId)),
      }
    }
    case 'addObjective':
      return { ...state, objectives: [...state.objectives, action.objective] }
    case 'updateObjective':
      return { ...state, objectives: state.objectives.map((o) => (o.id === action.objective.id ? action.objective : o)) }
    case 'deleteObjective':
      return {
        ...state,
        objectives: state.objectives
          .filter((o) => o.id !== action.id)
          .map((o) => (o.parentObjectiveId === action.id ? { ...o, parentObjectiveId: null } : o)),
        kpis: state.kpis.filter((k) => k.objectiveId !== action.id),
      }
    case 'addKpi':
      return { ...state, kpis: [...state.kpis, action.kpi] }
    case 'updateKpi':
      return { ...state, kpis: state.kpis.map((k) => (k.id === action.kpi.id ? action.kpi : k)) }
    case 'deleteKpi':
      return { ...state, kpis: state.kpis.filter((k) => k.id !== action.id) }
    case 'setActual':
      return {
        ...state,
        kpis: state.kpis.map((k) => {
          if (k.id !== action.kpiId) return k
          const actuals = { ...k.actuals }
          if (action.value == null) delete actuals[action.period]
          else actuals[action.period] = action.value
          return { ...k, actuals }
        }),
      }
    case 'resetDemo':
      return buildSeed()
    default:
      return state
  }
}

function loadInitial(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      if (parsed && Array.isArray(parsed.scorecards) && Array.isArray(parsed.objectives) && Array.isArray(parsed.kpis)) {
        return parsed as AppState
      }
    }
  } catch {
    // fall through to seed
  }
  return buildSeed()
}

const StoreContext = createContext<{ state: AppState; dispatch: React.Dispatch<Action> } | null>(null)

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(reducer, undefined, loadInitial)

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    } catch {
      // storage may be unavailable (private mode); the app still works in memory
    }
  }, [state])

  const value = useMemo(() => ({ state, dispatch }), [state])
  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

export function useStore() {
  const ctx = useContext(StoreContext)
  if (!ctx) throw new Error('useStore must be used inside StoreProvider')
  return ctx
}
