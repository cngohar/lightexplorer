import {
  MODEL, TAPS, VARIANTS, INITIAL_SETUP, advanceThermal, coldRun, freshPost, openSwitch,
  reading, secure, settled, slips, type Post, type Reading, type Setup, type ThermalRun,
} from './regulator-model'

export const TRIALS = ['Pope binding-post leads', 'Open-air platinum surge', 'US 214,636 shunt calibration', 'US 214,637 diaphragm comparison']
export const STUDY_KEY = 'le-copper-regulator-v1'
export type Observation = { gap: number; firstTrip: number; peakKelvin: number }
export type Study = { completed: number; post: Post; setup: Setup; wire: Observation | null; air: Observation | null; rows: Reading[] }
export const emptyStudy = (): Study => ({ completed: 0, post: freshPost(), setup: { ...INITIAL_SETUP }, wire: null, air: null, rows: [] })
export const newVisit = (study = emptyStudy()) => ({ study, run: coldRun(), message: '', sounderDouble: false })
export type Visit = ReturnType<typeof newVisit>
export type Action =
  | { type: 'cut' | 'lock' | 'solder' | 'shake' | 'sounder' | 'power' | 'file' }
  | { type: 'form'; end: Post['end']; winding: Post['winding'] }
  | { type: 'setup'; changes: Partial<Setup> }
  | { type: 'advance'; seconds: number }

const bounded = (value: unknown, min: number, max: number): value is number =>
  typeof value === 'number' && Number.isFinite(value) && value >= min && value <= max

function validSetup(raw: Partial<Setup>, sandbox: boolean): Setup {
  const setup = { ...INITIAL_SETUP }
  if (Object.hasOwn(VARIANTS, raw.variant ?? '')) setup.variant = raw.variant!
  if (bounded(raw.gap, MODEL.minGap, MODEL.maxGap)) setup.gap = raw.gap
  if (sandbox) {
    if (raw.conductor === 'platinum-iridium') setup.conductor = raw.conductor
    if (raw.chemistry === 'bunsen') setup.chemistry = raw.chemistry
    if (TAPS.some(tap => tap.cells === raw.cells)) setup.cells = raw.cells!
    if (bounded(raw.lag, MODEL.minLag, MODEL.maxLag)) setup.lag = raw.lag
    if (raw.mode214636 === 'radiated-heat') setup.mode214636 = raw.mode214636
    if (raw.mode214637 === 'mercury' || raw.mode214637 === 'separated-lever') setup.mode214637 = raw.mode214637
    setup.primaryFault = raw.primaryFault === true
    setup.alumJacket = raw.alumJacket === true
  }
  return setup
}
function validObservation(value: Partial<Observation> | null): value is Observation {
  return !!value && bounded(value.gap, MODEL.chatterGap, MODEL.lateGap) &&
    bounded(value.firstTrip, MODEL.step, Infinity) && bounded(value.peakKelvin, MODEL.ambientK, Infinity)
}
function validReading(row: Partial<Reading> | null): row is Reading {
  return !!row && Object.hasOwn(VARIANTS, row.variant ?? '') && TAPS.some(t => t.cells === row.cells) &&
    (row.chemistry === 'condit' || row.chemistry === 'bunsen') && bounded(row.ohms, 0, Infinity) &&
    bounded(row.seconds, 0, Infinity) && bounded(row.mm, 0, Infinity) &&
    ['Steady step', 'Fusion', 'Shunt closes', 'Switch opened'].includes(row.event ?? '')
}
export function restoreStudy(serialized: string | null): Study {
  const study = emptyStudy()
  try {
    const raw = JSON.parse(serialized ?? 'null')
    if (!raw || typeof raw !== 'object') return study
    const p = raw.post
    if (p?.cut === true) study.post = { cut: true, end: p.end === 'loop' ? 'loop' : 'straight',
      winding: p.winding === 'CCW' ? 'CCW' : 'CW',
      fastener: p.end === 'loop' && (p.fastener === 'soldered' || p.fastener === 'locked') ? p.fastener : 'thumb' }
    if (Number.isInteger(raw.completed) && bounded(raw.completed, 0, TRIALS.length)) study.completed = raw.completed
    if (study.completed >= 3 && validObservation(raw.wire)) study.wire = raw.wire
    if (study.wire && validObservation(raw.air) && raw.air.gap === study.wire.gap) study.air = raw.air
    if (!study.wire) study.completed = Math.min(study.completed, 2)
    if (!study.air) study.completed = Math.min(study.completed, 3)
    study.setup = validSetup(raw.setup ?? {}, study.completed === TRIALS.length)
    if (Array.isArray(raw.rows)) study.rows = raw.rows.filter(validReading).slice(-MODEL.logCapacity)
  } catch { /* A damaged notebook opens on a fresh page. */ }
  return study
}
export function readStudy(): Study {
  try { return restoreStudy(window.localStorage.getItem(STUDY_KEY)) } catch { return emptyStudy() }
}
export function saveStudy(study: Study) {
  try {
    const stored = restoreStudy(window.localStorage.getItem(STUDY_KEY))
    if (stored.completed <= study.completed) window.localStorage.setItem(STUDY_KEY, JSON.stringify(study))
  } catch { /* Readings remain available for this visit when storage is unavailable. */ }
}
function addRows(study: Study, rows: Reading[]) {
  return rows.length ? { ...study, rows: [...study.rows, ...rows].slice(-MODEL.logCapacity) } : study
}
function observe(setup: Setup, run: ThermalRun): Observation {
  return { gap: setup.gap, firstTrip: run.firstTrip!, peakKelvin: run.peakKelvin }
}

export function studyReducer(state: Visit, action: Action): Visit {
  const { study, run } = state, { setup, post, completed } = study
  if (action.type === 'advance') {
    const tick = advanceThermal(run, setup, post, action.seconds)
    if (tick.run === run) return state
    let next = addRows(study, tick.rows)
    if (completed === 1 && setup.variant === 'unregulated' && tick.run.status === 'fused') {
      next = { ...next, completed: 2 }
      return { ...state, study: next, run: tick.run, message: 'Surge recorded. Fit the current-heated shunt at the assembly bench.' }
    }
    if (secure(post) && settled(tick.run) && setup.gap >= MODEL.chatterGap && setup.gap <= MODEL.lateGap) {
      if (completed === 2 && setup.variant === 'us-214636') {
        next = { ...next, completed: 3, wire: observe(setup, tick.run) }
        return { ...state, study: next, run: openSwitch(tick.run, 'stopped'), message: 'Wire calibration recorded. Fit the diaphragm and repeat at the same gap.' }
      }
      if (completed === 3 && !study.air && setup.variant === 'us-214637' && study.wire?.gap === setup.gap) {
        next = { ...next, air: observe(setup, tick.run) }
        return { ...state, study: next, run: openSwitch(tick.run, 'stopped'), message: 'Matched diaphragm run recorded. File the comparison at the trials desk.' }
      }
    }
    return { ...state, study: next, run: tick.run }
  }
  if (action.type === 'power') {
    if (run.status === 'running') return { ...state, study: addRows(study, [reading(setup, run, 'Switch opened')]), run: openSwitch(run, 'stopped'), message: 'Circuit opened.' }
    if (!post.cut) return { ...state, message: 'Cut the copper leads at the wire bench first.' }
    return { ...state, run: { ...coldRun(), status: 'running' }, message: '' }
  }
  if (action.type === 'file') {
    return completed === 3 && study.wire && study.air
      ? { ...state, study: { ...study, completed: 4 }, message: 'Comparison filed. All sandbox settings are now available.' } : state
  }
  if (action.type === 'sounder') return { ...state, sounderDouble: !state.sounderDouble }
  if (run.status === 'running') return state
  const changePost = (p: Post) => ({ ...state, study: { ...study, post: p }, run: coldRun(), message: '' })
  switch (action.type) {
    case 'setup': return { ...state, study: { ...study, setup: validSetup({ ...setup, ...action.changes }, completed === 4) }, run: coldRun(), message: '' }
    case 'cut': return changePost({ ...freshPost(), cut: true })
    case 'form': return post.cut ? changePost({ ...post, end: action.end, winding: action.winding, fastener: 'thumb' }) : state
    case 'lock': return post.cut && post.end === 'loop' && post.fastener === 'thumb' ? changePost({ ...post, fastener: 'locked' }) : state
    case 'solder': return post.fastener === 'locked' ? changePost({ ...post, fastener: 'soldered' }) : state
    case 'shake': {
      if (!post.cut) return state
      if (secure(post)) return { ...state, study: completed ? study : { ...study, completed: 1 }, message: 'Leads held under vibration. The binding-post trial is recorded.' }
      return { ...state, message: slips(post) ? 'The lead slipped. Seat a clockwise loop under the nut and lock-nut, then solder.' : 'The loop held. Solder the connection to finish the trial.' }
    }
  }
}
