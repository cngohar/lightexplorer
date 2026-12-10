import { thermalLumens } from '@/lib/thermal-light'
import type { Specimen } from '@/data/davy-era'
import { advancePour, emptyCharge, mixed, startPour, type BatteryCharge, type ChargeAction } from '../voltaic/battery-charge'

export const TROUGHS = ['I', 'II', 'III', 'IV'] as const
export type TroughId = typeof TROUGHS[number]
export const LINKS = ['I–II', 'II–III', 'III–IV'] as const
export type LinkId = typeof LINKS[number]
export const CLAMPS = ['Left', 'Right'] as const
export type ClampId = typeof CLAMPS[number]
export type DavyControls = {
  examineJar: () => void
  prepare: (action: ChargeAction) => void
  pour: (id: TroughId) => void
  link: (id: LinkId) => void
  choose: (id: Specimen) => void
  place: () => void
  clamp: (id: ClampId) => void
  contact: () => void
}
const POUR_SECONDS = 1.6
export const PROCEDURE = [
  { title: 'Build and charge the four troughs', station: 'battery' },
  { title: 'Join the battery', station: 'battery' },
  { title: 'Choose a specimen', station: 'tray' },
  { title: 'Place it between the posts', station: 'stage' },
  { title: 'Fasten both clamps', station: 'stage' },
  { title: 'Close the contact and observe', station: 'stage' },
] as const
const AIR = 293
const SIGMA = 5.670374419e-8

// Effective resistances, thermal masses and losses fit the exhibit. They are
// illustrative loads, not measurements from Davy's apparatus.
const METALS = {
  platinum: { ohms: 0.065, emittingArea: 0.0000082, conduction: 0.0010, capacity: 0.0045, limit: 2041.4 },
  steel: { ohms: 0.095, emittingArea: 0.000013, conduction: 0.0012, capacity: 0.0038, limit: 1775 },
  copper: { ohms: 0.047, emittingArea: 0.000010, conduction: 0.0013, capacity: 0.0019, limit: 1357.8 },
}
export type DavyRun = BatteryCharge & {
  links: readonly LinkId[]
  specimen: Specimen | null
  seated: boolean
  clamps: readonly ClampId[]
  closed: boolean
  spent: boolean
  temperature: number
  peakTemperature: number
  integrity: number
  contactAge: number
}
export function newExperiment(): DavyRun {
  return {
    ...emptyCharge(), links: [],
    specimen: null, seated: false, clamps: [], closed: false, spent: false,
    temperature: AIR, peakTemperature: AIR, integrity: 1, contactAge: 0,
  }
}
export function chooseSpecimen(run: DavyRun, specimen: Specimen): DavyRun {
  return {
    ...run, specimen, seated: false, clamps: [], closed: false, spent: false,
    temperature: AIR, peakTemperature: AIR, integrity: 1, contactAge: 0,
  }
}
export function togglePour(run: DavyRun, trough: TroughId): DavyRun {
  return startPour(run, 'wood', trough)
}
export function toggleLink(run: DavyRun, link: LinkId): DavyRun {
  const links = run.links.includes(link) ? run.links.filter((id) => id !== link) : [...run.links, link]
  return { ...run, links, closed: false }
}
export function seatSpecimen(run: DavyRun): DavyRun {
  if (!run.specimen || run.seated || run.spent) return run
  return { ...run, seated: true }
}
export function turnClamp(run: DavyRun, clamp: ClampId): DavyRun {
  if (!run.seated || run.spent) return run
  const clamps = run.clamps.includes(clamp) ? run.clamps.filter((side) => side !== clamp) : [...run.clamps, clamp]
  return { ...run, clamps, closed: false }
}
export function chargedCount(run: DavyRun) {
  return TROUGHS.filter((id) => run.levels[id] >= 1).length
}
export function batteryReady(run: DavyRun) {
  return run.installed.length === TROUGHS.length && chargedCount(run) === TROUGHS.length && run.links.length === LINKS.length
}
export function completedSteps(run: DavyRun) {
  return [chargedCount(run) === TROUGHS.length, run.links.length === LINKS.length, Boolean(run.specimen), run.seated, run.clamps.length === CLAMPS.length, run.spent]
}
export function procedureStep(run: DavyRun) {
  return run.spent ? PROCEDURE.length : completedSteps(run).indexOf(false)
}
export function nextStation(run: DavyRun) {
  return PROCEDURE[procedureStep(run)]?.station ?? 'stage'
}
export function hasStarted(run: DavyRun) {
  return run.installed.length > 0 || run.measures.length > 0 || run.links.length > 0 || run.specimen !== null
}
export function closeOrOpen(run: DavyRun): DavyRun {
  if (run.closed) return { ...run, closed: false }
  if (!batteryReady(run) || !run.specimen || !run.seated || run.clamps.length !== CLAMPS.length || run.spent) return run
  if (run.specimen === 'charcoal') return { ...run, temperature: 1550, peakTemperature: 1550, contactAge: 0, spent: true, integrity: 0 }
  return { ...run, closed: true }
}
export function currentAmps(run: DavyRun) {
  if (!run.closed || !run.specimen || run.specimen === 'charcoal') return 0
  const emf = 0.82 * 150 + 0.9 * 50
  return emf / (7 + 200 * 0.03 + METALS[run.specimen].ohms)
}
export function isActive(run: DavyRun) {
  return run.pouring !== null || run.closed || run.temperature > AIR + 1
}
export function advanceDavy(run: DavyRun, seconds: number, observationRate = 1): DavyRun {
  if (!isActive(run) || !Number.isFinite(seconds) || seconds <= 0) return run
  const next = { ...advancePour(run, seconds / POUR_SECONDS) }
  if (!run.specimen || (!run.closed && run.temperature <= AIR)) return next
  const observationTime = seconds * observationRate
  if (run.specimen === 'charcoal') {
    next.contactAge += observationTime
    next.temperature = AIR + (next.temperature - AIR) * Math.exp(-observationTime / 1.2)
  } else {
    const metal = METALS[run.specimen]
    // Small substeps resolve a low-mass foil burning through between HUD ticks.
    const duration = Math.min(observationTime, 30)
    const steps = Math.ceil(duration / 0.025)
    const dt = duration / steps
    for (let i = 0; i < steps; i++) {
      if (next.spent) next.contactAge += dt
      const power = currentAmps(next) ** 2 * metal.ohms
      const loss = SIGMA * metal.emittingArea * (next.temperature ** 4 - AIR ** 4) + metal.conduction * (next.temperature - AIR)
      next.temperature = Math.max(AIR, next.temperature + (power - loss) * dt / metal.capacity)
      if (next.closed && next.temperature >= metal.limit) {
        next.temperature = metal.limit
        next.spent = true
        next.closed = false
        next.integrity = 0
      }
      next.peakTemperature = Math.max(next.peakTemperature, next.temperature)
      if (next.closed && run.specimen !== 'platinum' && next.temperature > metal.limit * 0.84) {
        next.integrity = Math.max(0.08, next.integrity - dt * 0.20)
      }
    }
  }
  if (!next.closed && next.temperature < AIR + 1) next.temperature = AIR
  return next
}

export function luminousFlux(run: DavyRun) {
  if (!run.specimen || run.specimen === 'charcoal') return null
  return thermalLumens(run.temperature, METALS[run.specimen].emittingArea)
}
export function hotColor(kelvin: number) {
  if (kelvin < 780) return '#392b26'
  if (kelvin < 1050) return '#a13520'
  if (kelvin < 1380) return '#ef632d'
  if (kelvin < 1650) return '#ffae57'
  return kelvin < 1860 ? '#ffe2a5' : '#fff1cb'
}
export function trialResult(run: DavyRun) {
  if (run.specimen === 'charcoal' && run.spent) return run.temperature > 700 ? 'Contact spark · cooling red embers' : 'Contact spark recorded'
  if (run.spent) return run.specimen === 'platinum' ? 'Platinum fused' : run.specimen === 'steel' ? 'Steel burned white at the contact' : 'Copper leaf burned green at its edges'
  if (run.closed) {
    if (run.specimen === 'platinum' && run.temperature >= 1860) return 'The platinum slip is white-hot'
    if (run.specimen === 'steel' && run.temperature >= 1100) return 'The steel wire burns white at the contact'
    if (run.specimen === 'copper' && run.temperature >= 1000) return 'Green light at the edges of the copper leaf'
    return run.temperature >= 780 ? 'Specimen glowing red' : 'Specimen heating'
  }
  if (run.temperature > 400) return 'Open circuit · cooling'
  if (run.installed.length < TROUGHS.length) return 'Cement the plates at the battery rack'
  if (!mixed(run, 'wood')) return 'Prepare the charging fluid at the battery rack'
  if (chargedCount(run) < TROUGHS.length) return run.jug ? 'Pour into the fitted troughs' : 'Fill the pouring jug at the battery rack'
  if (run.links.length !== LINKS.length) return 'Join the three battery links'
  if (!run.specimen) return 'Choose a specimen at the tray'
  if (!run.seated) return 'Specimen on the tongs'
  if (run.clamps.length !== CLAMPS.length) return run.clamps.length === 0 ? 'Both clamps open' : run.clamps[0] + ' clamp fastened'
  return 'Ready to close the contact'
}
