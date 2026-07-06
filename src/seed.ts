import { AppState, Direction, Kpi, Objective, PerspectiveKey, Scorecard } from './types'
import { YEAR } from './scoring'

// Demo dataset: Ektifa's corporate scorecard cascaded to four departments and
// one team, with monthly actuals for Jan–Jun of the performance year.

let n = 0
const id = (prefix: string) => `${prefix}-${++n}`

const card = (
  name: string,
  level: Scorecard['level'],
  parentId: string | null,
  owner: string,
  description: string,
  weights: [number, number, number, number] = [30, 25, 25, 20],
): Scorecard => ({
  id: id('sc'),
  name,
  level,
  parentId,
  owner,
  description,
  perspectiveWeights: {
    financial: weights[0],
    customer: weights[1],
    internal: weights[2],
    learning: weights[3],
  },
})

const obj = (
  scorecardId: string,
  perspective: PerspectiveKey,
  name: string,
  weight: number,
  parentObjectiveId: string | null = null,
  description = '',
): Objective => ({ id: id('obj'), scorecardId, perspective, name, description, weight, parentObjectiveId })

const kpi = (
  objectiveId: string,
  name: string,
  owner: string,
  unit: string,
  direction: Direction,
  target: number,
  weight: number,
  values: (number | null)[],
  description = '',
): Kpi => {
  const actuals: Record<string, number> = {}
  values.forEach((v, i) => {
    if (v != null) actuals[`${YEAR}-${String(i + 1).padStart(2, '0')}`] = v
  })
  return { id: id('kpi'), objectiveId, name, description, owner, unit, direction, weight, target, greenAt: 90, redBelow: 70, actuals }
}

export function buildSeed(): AppState {
  n = 0
  const scorecards: Scorecard[] = []
  const objectives: Objective[] = []
  const kpis: Kpi[] = []

  // ── Organization ────────────────────────────────────────────────
  const org = card('Ektifa', 'organization', null, 'Chief Executive Officer',
    'Corporate strategy scorecard — the source of truth every department and team scorecard cascades from.')
  scorecards.push(org)

  const oGrow = obj(org.id, 'financial', 'Grow revenue profitably', 60, null,
    'Expand top-line revenue while protecting margins.')
  const oCost = obj(org.id, 'financial', 'Improve cost efficiency', 40, null,
    'Keep operating cost growth below revenue growth.')
  const oSat = obj(org.id, 'customer', 'Delight our customers', 60, null,
    'Make Ektifa the easiest partner to work with.')
  const oRetain = obj(org.id, 'customer', 'Retain and expand key accounts', 40)
  const oExcel = obj(org.id, 'internal', 'Achieve operational excellence', 60, null,
    'Deliver on time, first time, every time.')
  const oDigital = obj(org.id, 'internal', 'Digitize core processes', 40)
  const oPeople = obj(org.id, 'learning', 'Build an engaged, capable workforce', 60)
  const oCulture = obj(org.id, 'learning', 'Strengthen a performance culture', 40)
  objectives.push(oGrow, oCost, oSat, oRetain, oExcel, oDigital, oPeople, oCulture)

  kpis.push(
    kpi(oGrow.id, 'Revenue vs plan', 'CFO', '%', 'up', 100, 60, [96, 98, 101, 99, 103, 105], 'Monthly recognized revenue as a percentage of the annual operating plan phasing.'),
    kpi(oGrow.id, 'EBITDA margin', 'CFO', '%', 'up', 22, 40, [19.5, 20.1, 20.8, 21.2, 21.9, 22.4]),
    kpi(oCost.id, 'Operating cost ratio', 'CFO', '%', 'down', 34, 100, [37, 36.4, 35.8, 35.2, 34.9, 34.3], 'Operating expenses as a share of revenue.'),
    kpi(oSat.id, 'Customer satisfaction (CSAT)', 'Chief Commercial Officer', '%', 'up', 90, 50, [84, 85, 87, 86, 88, 89]),
    kpi(oSat.id, 'Net Promoter Score', 'Chief Commercial Officer', 'pts', 'up', 45, 50, [38, 40, 39, 42, 44, 46]),
    kpi(oRetain.id, 'Key account retention', 'Chief Commercial Officer', '%', 'up', 95, 100, [97, 96, 96, 95, 95, 96]),
    kpi(oExcel.id, 'On-time delivery', 'COO', '%', 'up', 95, 60, [88, 90, 91, 89, 92, 93]),
    kpi(oExcel.id, 'First-pass quality', 'COO', '%', 'up', 98, 40, [95, 96, 96.5, 97, 97.2, 97.6]),
    kpi(oDigital.id, 'Processes digitized', 'CIO', '%', 'up', 80, 100, [45, 50, 55, 58, 63, 66], 'Share of core processes running end-to-end on the new platform.'),
    kpi(oPeople.id, 'Employee engagement', 'CHRO', '%', 'up', 78, 60, [71, null, null, 74, null, null], 'Quarterly pulse survey.'),
    kpi(oPeople.id, 'Voluntary attrition (annualized)', 'CHRO', '%', 'down', 8, 40, [10.5, 10.1, 9.6, 9.2, 8.8, 8.5]),
    kpi(oCulture.id, 'Goals cascaded on time', 'CHRO', '%', 'up', 100, 100, [80, 90, 95, 100, 100, 100], 'Share of departments with approved scorecards by the cycle deadline.'),
  )

  // ── Finance department ──────────────────────────────────────────
  const fin = card('Finance', 'department', org.id, 'VP Finance',
    'Stewards profitability, working capital and reporting integrity.', [45, 15, 25, 15])
  scorecards.push(fin)
  const fMargin = obj(fin.id, 'financial', 'Protect margins and cash', 60, oCost.id)
  const fRevAssure = obj(fin.id, 'financial', 'Assure revenue and billing accuracy', 40, oGrow.id)
  const fPartner = obj(fin.id, 'customer', 'Be a trusted business partner', 100, oSat.id)
  const fClose = obj(fin.id, 'internal', 'Fast, reliable close and reporting', 60, oExcel.id)
  const fAuto = obj(fin.id, 'internal', 'Automate finance processes', 40, oDigital.id)
  const fSkill = obj(fin.id, 'learning', 'Upskill the finance team', 100, oPeople.id)
  objectives.push(fMargin, fRevAssure, fPartner, fClose, fAuto, fSkill)
  kpis.push(
    kpi(fMargin.id, 'Days sales outstanding', 'VP Finance', 'days', 'down', 45, 50, [58, 55, 53, 50, 48, 47]),
    kpi(fMargin.id, 'Forecast accuracy', 'FP&A Manager', '%', 'up', 95, 50, [90, 91, 93, 92, 94, 95]),
    kpi(fRevAssure.id, 'Billing error rate', 'Revenue Manager', '%', 'down', 1, 100, [2.1, 1.8, 1.6, 1.4, 1.2, 1.1]),
    kpi(fPartner.id, 'Internal client satisfaction', 'VP Finance', '%', 'up', 85, 100, [78, null, null, 82, null, null]),
    kpi(fClose.id, 'Month-end close time', 'Controller', 'days', 'down', 5, 100, [8, 7, 7, 6, 6, 5]),
    kpi(fAuto.id, 'Reports automated', 'FP&A Manager', '%', 'up', 70, 100, [30, 38, 45, 50, 55, 60]),
    kpi(fSkill.id, 'Certified analysts', 'VP Finance', '%', 'up', 60, 100, [35, 38, 42, 45, 50, 52]),
  )

  // ── Operations department ───────────────────────────────────────
  const ops = card('Operations', 'department', org.id, 'VP Operations',
    'Owns service delivery, quality and process efficiency.', [25, 25, 35, 15])
  scorecards.push(ops)
  const opDeliver = obj(ops.id, 'internal', 'Deliver on time, first time', 60, oExcel.id)
  const opLean = obj(ops.id, 'internal', 'Remove waste from core processes', 40, oDigital.id)
  const opCost = obj(ops.id, 'financial', 'Reduce cost per delivery', 100, oCost.id)
  const opCx = obj(ops.id, 'customer', 'Resolve issues fast', 100, oSat.id)
  const opSafe = obj(ops.id, 'learning', 'Build a capable, safe workforce', 100, oPeople.id)
  objectives.push(opDeliver, opLean, opCost, opCx, opSafe)
  kpis.push(
    kpi(opDeliver.id, 'On-time delivery', 'Delivery Manager', '%', 'up', 95, 60, [88, 90, 91, 89, 92, 93]),
    kpi(opDeliver.id, 'Order accuracy', 'Delivery Manager', '%', 'up', 99, 40, [97.5, 98, 98.2, 98.4, 98.6, 98.8]),
    kpi(opLean.id, 'Process cycle time', 'Process Lead', 'days', 'down', 10, 100, [14, 13.5, 13, 12.4, 11.8, 11.2]),
    kpi(opCost.id, 'Cost per delivery', 'VP Operations', 'SAR', 'down', 420, 100, [480, 470, 462, 455, 448, 440]),
    kpi(opCx.id, 'Average resolution time', 'Support Lead', 'hrs', 'down', 24, 100, [36, 33, 31, 29, 27, 26]),
    kpi(opSafe.id, 'Training hours per employee', 'HR Business Partner', 'hrs', 'up', 4, 100, [2.5, 3, 3.2, 3.5, 3.8, 4]),
  )

  // ── Sales & Marketing department ────────────────────────────────
  const sales = card('Sales & Marketing', 'department', org.id, 'VP Sales',
    'Drives growth, pipeline and customer relationships.', [40, 30, 15, 15])
  scorecards.push(sales)
  const sGrow = obj(sales.id, 'financial', 'Hit the revenue plan', 70, oGrow.id)
  const sPipe = obj(sales.id, 'financial', 'Build a healthy pipeline', 30, oGrow.id)
  const sNps = obj(sales.id, 'customer', 'Grow advocacy and share of wallet', 100, oRetain.id)
  const sCrm = obj(sales.id, 'internal', 'Run a disciplined sales process', 100, oDigital.id)
  const sTeam = obj(sales.id, 'learning', 'Develop consultative sellers', 100, oPeople.id)
  objectives.push(sGrow, sPipe, sNps, sCrm, sTeam)
  kpis.push(
    kpi(sGrow.id, 'Bookings vs quota', 'VP Sales', '%', 'up', 100, 100, [92, 95, 99, 97, 102, 104]),
    kpi(sPipe.id, 'Pipeline coverage', 'Sales Ops', 'x', 'up', 3, 100, [2.4, 2.5, 2.7, 2.8, 2.9, 3.1], 'Qualified pipeline as a multiple of remaining quota.'),
    kpi(sNps.id, 'Net revenue retention', 'Account Directors', '%', 'up', 105, 100, [101, 102, 102, 103, 104, 104]),
    kpi(sCrm.id, 'CRM hygiene score', 'Sales Ops', '%', 'up', 90, 100, [72, 76, 80, 83, 86, 88], 'Opportunities with current stage, value and next step recorded.'),
    kpi(sTeam.id, 'Sellers at full certification', 'Sales Enablement', '%', 'up', 80, 100, [55, 58, 62, 66, 70, 73]),
  )

  // ── People department ───────────────────────────────────────────
  const hr = card('People & Culture', 'department', org.id, 'VP People',
    'Builds the workforce and culture the strategy needs.', [15, 20, 25, 40])
  scorecards.push(hr)
  const hEngage = obj(hr.id, 'learning', 'Lift engagement and retention', 60, oPeople.id)
  const hPerf = obj(hr.id, 'learning', 'Embed the performance rhythm', 40, oCulture.id)
  const hHire = obj(hr.id, 'internal', 'Hire fast and well', 100, oExcel.id)
  const hService = obj(hr.id, 'customer', 'Deliver great employee services', 100, oSat.id)
  const hCost = obj(hr.id, 'financial', 'Optimize people cost', 100, oCost.id)
  objectives.push(hEngage, hPerf, hHire, hService, hCost)
  kpis.push(
    kpi(hEngage.id, 'Employee engagement', 'VP People', '%', 'up', 78, 60, [71, null, null, 74, null, null]),
    kpi(hEngage.id, 'Regretted attrition', 'VP People', '%', 'down', 5, 40, [7, 6.6, 6.2, 5.9, 5.6, 5.4]),
    kpi(hPerf.id, 'Check-ins completed on time', 'HR Ops', '%', 'up', 95, 100, [70, 78, 84, 88, 90, 92]),
    kpi(hHire.id, 'Time to fill', 'Talent Acquisition', 'days', 'down', 35, 100, [52, 48, 45, 42, 40, 38]),
    kpi(hService.id, 'HR service satisfaction', 'HR Ops', '%', 'up', 85, 100, [80, null, null, 83, null, null]),
    kpi(hCost.id, 'Overtime as % of payroll', 'HR Ops', '%', 'down', 4, 100, [6.2, 5.8, 5.5, 5.1, 4.8, 4.6]),
  )

  // ── Example team scorecard (cascaded from Operations) ───────────
  const delivery = card('Delivery Team', 'team', ops.id, 'Delivery Manager',
    'Front-line team scorecard cascaded from Operations.', [20, 30, 35, 15])
  scorecards.push(delivery)
  const dOtd = obj(delivery.id, 'internal', 'Ship every order on time', 100, opDeliver.id)
  const dCx = obj(delivery.id, 'customer', 'Fix problems the first time', 100, opCx.id)
  const dCost = obj(delivery.id, 'financial', 'Control delivery overtime', 100, opCost.id)
  const dSkill = obj(delivery.id, 'learning', 'Cross-train the crew', 100, opSafe.id)
  objectives.push(dOtd, dCx, dCost, dSkill)
  kpis.push(
    kpi(dOtd.id, 'Same-day dispatch rate', 'Shift Leads', '%', 'up', 92, 100, [84, 86, 88, 87, 90, 91]),
    kpi(dCx.id, 'First-contact resolution', 'Support Lead', '%', 'up', 85, 100, [76, 78, 80, 81, 83, 84]),
    kpi(dCost.id, 'Overtime hours per week', 'Delivery Manager', 'hrs', 'down', 40, 100, [62, 58, 54, 50, 47, 44]),
    kpi(dSkill.id, 'Team members multi-skilled', 'Delivery Manager', '%', 'up', 75, 100, [50, 54, 58, 61, 65, 68]),
  )

  return { scorecards, objectives, kpis }
}
