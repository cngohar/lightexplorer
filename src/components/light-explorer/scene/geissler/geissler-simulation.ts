import { PRESSURE, type CELL_COUNTS, type Gas } from '@/data/geissler-era'

export type Cells = typeof CELL_COUNTS[number]
export type Geometry = 'plain' | 'capillary'
export type Lead = 'platinum' | 'base-metal'
export type Magnet = 'off' | 'north' | 'south'
export type Regime = 'dark' | 'spark' | 'streamer' | 'striated' | 'fluorescence'
export type Inspection = 'Assembly' | 'Cutaway' | 'X-Ray'
export type PumpStep = 'exhaust' | 'raise' | 'vessel' | 'lower'
export const PUMP_STEPS: Record<PumpStep, string> = {
  exhaust: 'Open exhaust stopcock', raise: 'Raise mercury bulb',
  vessel: 'Turn stopcock to vessel', lower: 'Lower mercury bulb',
}
export const REGIMES: Record<Regime, string> = {
  dark: 'Circuit open', spark: 'External spark gap', streamer: 'Filamentary streamer',
  striated: 'Striated glow', fluorescence: 'Green glass-wall fluorescence',
}
export const STEADY_SECONDS = 3
export type Reading = { gas: Gas; mmHg: number; cells: Cells }
export type Notebook = { glow: Reading | null; spectra: Reading[]; magnetic: (Reading & { pole: Exclude<Magnet, 'off'> }) | null }
export const emptyNotebook = (): Notebook => ({ glow: null, spectra: [], magnetic: null })

export type Trial = {
  geometry: Geometry; lead: Lead; gas: Gas; mmHg: number; sealed: boolean; pump: PumpStep; cycles: number
  battery: 'Bunsen' | 'Grove'; cells: Cells; powered: boolean; reversed: boolean; magnet: Magnet
  held: number; phase: number; deposit: [number, number]; notebook: Notebook
}
export function newTrial(notebook = emptyNotebook()): Trial {
  return { geometry: 'plain', lead: 'platinum', gas: 'air', mmHg: PRESSURE.air, sealed: false, pump: 'exhaust', cycles: 0,
    battery: 'Bunsen', cells: 4, powered: false, reversed: false, magnet: 'off', held: 0, phase: 0, deposit: [0, 0], notebook }
}
export type Action =
  | { type: 'geometry'; geometry: Geometry } | { type: 'lead'; lead: Lead } | { type: 'pump'; step: PumpStep }
  | { type: 'fill'; gas: Gas } | { type: 'seal' | 'new-tube' | 'power' | 'reverse' | 'spectrum' | 'field-note' | 'disconnect' }
  | { type: 'battery'; battery: Trial['battery'] } | { type: 'cells'; cells: Cells } | { type: 'magnet'; pole: Magnet }
  | { type: 'tick'; seconds: number }

export function regime(run: Trial): Regime {
  if (!run.powered) return 'dark'
  if (run.mmHg > PRESSURE.streamer) return 'spark'
  if (run.mmHg > PRESSURE.striated) return 'streamer'
  if (run.mmHg >= PRESSURE.deep) return 'striated'
  return 'fluorescence'
}
export function optics(run: Trial) {
  const mode = regime(run)
  const glow = mode === 'striated' || mode === 'fluorescence'
  const field = !glow || run.magnet === 'off' ? 0 : run.magnet === 'north' ? 1 : -1
  const cathode = run.reversed ? 1 : -1
  return {
    mode, glow, cathode,
    // The tube axis is x, the pole gap spans z, and the positive light bends in y.
    transverse: -cathode * field,
    arch: Math.abs(field), wallShift: field * 0.011,
    strata: mode === 'striated' ? Math.round(5 + Math.log(PRESSURE.striated / run.mmHg) * 2) : 0,
    intensity: (run.cells / 6) * (run.geometry === 'capillary' ? 1.3 : 1) * (mode === 'fluorescence' ? 0.5 : 1),
  }
}
export function canLogSpectrum(run: Trial) {
  return run.geometry === 'capillary' && optics(run).glow && !run.notebook.spectra.some(r => r.gas === run.gas)
}
export function canLogField(run: Trial) {
  return run.magnet !== 'off' && optics(run).glow && !run.notebook.magnetic
}
export function complete(book: Notebook) {
  return !!book.glow && !!book.magnetic && new Set(book.spectra.map(r => r.gas)).size >= 2
}
const reading = ({ gas, mmHg, cells }: Trial): Reading => ({ gas, mmHg, cells })

function tick(run: Trial, seconds: number): Trial {
  if (!run.powered || !Number.isFinite(seconds) || seconds <= 0) return run
  const { mode, glow } = optics(run)
  const held = mode === 'striated' && run.mmHg < 1 ? Math.min(STEADY_SECONDS, run.held + seconds) : 0
  const deposit: [number, number] = [...run.deposit]
  if (run.cells === 6 && (glow || mode === 'streamer')) {
    const side = run.reversed ? 1 : 0
    deposit[side] = Math.min(0.55, deposit[side] + seconds * 0.006)
  }
  return { ...run, held, deposit, phase: (run.phase + seconds * 1.6) % (2 * Math.PI),
    notebook: held >= STEADY_SECONDS - 1e-8 && !run.notebook.glow
      ? { ...run.notebook, glow: reading(run) } : run.notebook }
}
export function trialReducer(run: Trial, action: Action): Trial {
  switch (action.type) {
    case 'pump': {
      if (run.sealed || run.powered || action.step !== run.pump) return run
      if (action.step === 'exhaust') return { ...run, pump: 'raise' }
      if (action.step === 'raise') return { ...run, pump: 'vessel' }
      if (action.step === 'vessel') return { ...run, pump: 'lower' }
      const mmHg = run.lead === 'platinum' ? PRESSURE.floor + (run.mmHg - PRESSURE.floor) * PRESSURE.residual : PRESSURE.air
      return { ...run, mmHg, cycles: run.cycles + 1, pump: 'exhaust' }
    }
    case 'geometry':
    case 'lead': {
      if (run.powered || run.sealed) return run
      if (action.type === 'geometry' ? run.geometry === action.geometry : run.lead === action.lead) return run
      const tube = action.type === 'geometry' ? { geometry: action.geometry } : { lead: action.lead }
      return { ...run, ...tube, mmHg: PRESSURE.air, gas: 'air', pump: 'exhaust', cycles: 0, deposit: [0, 0] }
    }
    case 'fill':
      if (run.sealed || run.powered || run.lead !== 'platinum' || run.pump !== 'exhaust' || run.mmHg >= 1) return run
      return { ...run, gas: action.gas, mmHg: Math.max(run.mmHg, PRESSURE.backfill) }
    case 'seal':
      return run.powered || run.pump !== 'exhaust' || run.sealed ? run : { ...run, sealed: true }
    case 'new-tube':
      return run.powered ? run : { ...newTrial(run.notebook), geometry: run.geometry, lead: run.lead, cells: run.cells, battery: run.battery }
    case 'power':
      if (run.powered) return { ...run, powered: false, held: 0 }
      return run.sealed && run.lead === 'platinum' ? { ...run, powered: true }
        : { ...run, powered: true, gas: 'air', mmHg: PRESSURE.air, pump: 'exhaust', cycles: 0 }
    case 'disconnect':
      return { ...run, powered: false, magnet: 'off', held: 0 }
    case 'cells':
      return run.powered ? run : { ...run, cells: action.cells }
    case 'battery':
      return run.powered ? run : { ...run, battery: action.battery }
    case 'reverse':
      return { ...run, reversed: !run.reversed, held: 0 }
    case 'magnet':
      return { ...run, magnet: action.pole }
    case 'tick':
      return tick(run, action.seconds)
    case 'spectrum':
      return canLogSpectrum(run) ? { ...run, notebook: { ...run.notebook, spectra: [...run.notebook.spectra, reading(run)] } } : run
    case 'field-note':
      return canLogField(run) && run.magnet !== 'off'
        ? { ...run, notebook: { ...run.notebook, magnetic: { ...reading(run), pole: run.magnet } } } : run
  }
}
