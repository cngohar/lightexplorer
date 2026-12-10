import { BANK_IDS, type BankId } from '@/data/davy-arc-era'

export type BatteryDesign = 'wood' | 'porcelain'
export type Measure = 'water' | 'nitric' | 'sulphuric'
export const MEASURE_LABEL: Record<Measure, string> = { water: 'Water', nitric: 'Nitric acid', sulphuric: 'Sulphuric acid' }
export const RECIPES = {
  wood: ['water', 'nitric'],
  porcelain: ['water', 'nitric', 'sulphuric'],
} as const satisfies Record<BatteryDesign, readonly Measure[]>

export type ChargeAction = { type: 'plates'; bank: BankId } | { type: 'measure'; measure: Measure } | { type: 'draw' }
export type BatteryCharge = {
  installed: readonly BankId[]
  measures: readonly Measure[]
  jug: number
  levels: Record<BankId, number>
  pouring: BankId | null
}

export function emptyCharge(): BatteryCharge {
  return { installed: [], measures: [], jug: 0, levels: { I: 0, II: 0, III: 0, IV: 0 }, pouring: null }
}
export function mixed(run: BatteryCharge, design: BatteryDesign) {
  return RECIPES[design].every(m => run.measures.includes(m))
}
export function canMeasure(run: BatteryCharge, design: BatteryDesign, m: Measure) {
  const recipe: readonly Measure[] = RECIPES[design]
  return recipe.includes(m) && !run.measures.includes(m) && (m === 'water' || run.measures.includes('water'))
}
// The exhibit measures fluid in boxfuls (bank equivalents for the larger battery).
export function reserve(run: BatteryCharge, design: BatteryDesign) {
  const waterParts = design === 'wood' ? 100 : 60
  const totalParts = waterParts + RECIPES[design].length - 1
  const addedParts = run.measures.reduce((sum, measure) => sum + (measure === 'water' ? waterParts : 1), 0)
  const prepared = BANK_IDS.length * addedParts / totalParts
  const delivered = BANK_IDS.reduce((sum, id) => sum + run.levels[id], 0)
  return Math.max(0, prepared - delivered - run.jug)
}
export function canDraw(run: BatteryCharge, design: BatteryDesign) {
  return mixed(run, design) && !run.pouring && run.jug < 1 && reserve(run, design) > 1e-8
}
export function prepareCharge<T extends BatteryCharge>(run: T, design: BatteryDesign, action: ChargeAction): T {
  switch (action.type) {
    case 'plates': return run.installed.includes(action.bank) ? run : { ...run, installed: [...run.installed, action.bank] }
    case 'measure': return canMeasure(run, design, action.measure) ? { ...run, measures: [...run.measures, action.measure] } : run
    case 'draw': return canDraw(run, design) ? { ...run, jug: Math.min(1, run.jug + reserve(run, design)) } : run
  }
}
export function canPour(run: BatteryCharge, design: BatteryDesign, bank: BankId) {
  return run.jug > 0 && run.levels[bank] < 1 && (design === 'porcelain' || run.installed.includes(bank))
}
export function startPour<T extends BatteryCharge>(run: T, design: BatteryDesign, bank: BankId): T {
  if (run.pouring === bank) return { ...run, pouring: null }
  return canPour(run, design, bank) ? { ...run, pouring: bank } : run
}
export function advancePour<T extends BatteryCharge>(run: T, availableFlow: number): T {
  const bank = run.pouring
  if (!bank || availableFlow <= 0) return run
  const transfer = Math.min(run.jug, 1 - run.levels[bank], availableFlow)
  const remaining = run.jug - transfer, level = run.levels[bank] + transfer
  const jug = remaining < 1e-8 ? 0 : remaining
  const filled = level > 1 - 1e-8
  return { ...run, jug, levels: { ...run.levels, [bank]: filled ? 1 : level }, pouring: filled || !jug ? null : bank }
}
