import { OCTOBER_RECORD as record } from '@/data/cotton-thread-era'
import { freshPost, secure, type Post } from '../regulator/regulator-model'
import {
  MODEL, SPECIMENS, advanceRun, coldRun, exhaust, isPumping, liveRun, notebookRows, replayDuration,
  type Globe, type Row, type Run, type Specimen, type Speed,
} from './cotton-model'

export const STUDY_KEY = 'le-cotton-thread-1879-v1'
export const TRIALS = ['Prepare the leads and mount the thread', 'Carbonize cotton and inspect the oil release',
  'Exhaust and seal the globe', 'Record the 18-cell lamp run']
export type Study = {
  completed: number; post: Post; checked: boolean; mount: 'spool' | 'cut' | 'platinumA' | 'mounted'
  chamberClosed: boolean; bakeStage: number; holdLeft: number
  replay: { specimen: Specimen; elapsed: number } | null; observed: Specimen[]
  globe: Globe; torr: number; connected: boolean; cells: 9 | 18; speed: Speed; run: Run
  benchmarkLogged: boolean; filedRows: Row[]; message: string
}
export const emptyStudy = (): Study => ({
  completed: 0, post: freshPost(), checked: false, mount: 'spool',
  chamberClosed: false, bakeStage: 0, holdLeft: 0, replay: null, observed: [],
  globe: 'empty', torr: MODEL.airTorr, connected: false, cells: 18, speed: '1 h/s',
  run: coldRun(), benchmarkLogged: false, filedRows: [], message: '',
})
export type Action =
  | { type: 'cutLeads' | 'lock' | 'solder' | 'shake' | 'cutThread' | 'platinumA' | 'platinumB'
    | 'closeChamber' | 'heat' | 'seat' | 'fuse' | 'rough' | 'warm' | 'seal'
    | 'connect' | 'power' | 'boost' | 'newGlobe' | 'newSpecimen' }
  | { type: 'loop'; winding: Post['winding'] }
  | { type: 'replay'; specimen: Specimen }
  | { type: 'tap'; cells: 9 | 18 }
  | { type: 'speed'; speed: Speed }
  | { type: 'advance'; seconds: number }

export const baked = (s: Study) => s.bakeStage === MODEL.holds.length
export const replaying = (s: Study) => !!s.replay && s.replay.elapsed < replayDuration(s.replay.specimen)
export const ticking = (s: Study) => s.holdLeft > 0 || replaying(s) || isPumping(s.globe) || s.run.phase === 'burning' || s.run.phase === 'boosted'

function advance(s: Study, seconds: number): Study {
  if (!Number.isFinite(seconds) || seconds <= 0 || !ticking(s)) return s
  const next = { ...s }
  if (s.holdLeft > 0) {
    next.holdLeft = Math.max(0, s.holdLeft - seconds)
    if (next.holdLeft === 0) next.bakeStage++
  }
  if (s.replay && replaying(s)) {
    const { specimen, elapsed } = s.replay, end = replayDuration(specimen)
    next.replay = { specimen, elapsed: Math.min(end, elapsed + seconds) }
    if (next.replay.elapsed === end && !s.observed.includes(specimen)) next.observed = [...s.observed, specimen]
  }
  if (isPumping(s.globe)) Object.assign(next, exhaust(s.globe, s.torr, seconds))
  next.run = advanceRun(s.run, s.speed, seconds)
  if (next.run.phase !== s.run.phase) next.message = next.run.phase === 'awaiting'
    ? 'The clock reads 3:00 PM. Raise the input to continue the experiment.'
    : 'The globe has cracked. The final observation is in the notebook.'
  return next
}

function operate(s: Study, action: Action): Study {
  const { post, globe, run } = s
  const lampOnStand = s.connected && s.cells === record.cells
  const change = (patch: Partial<Study>, message = ''): Study => ({ ...s, ...patch, message })
  const wire = (patch: Partial<Post>) => change({ post: { ...post, ...patch }, checked: false, connected: false })
  const canWire = (s.completed === 0 || s.completed === 4) && run.phase === 'idle'
  switch (action.type) {
    case 'advance': return advance(s, action.seconds)
    case 'cutLeads': return canWire ? wire({ ...freshPost(), cut: true }) : s
    case 'loop': return canWire && post.cut ? wire({ end: 'loop', winding: action.winding, fastener: 'thumb' }) : s
    case 'lock': return canWire && post.end === 'loop' && post.fastener === 'thumb' ? wire({ fastener: 'locked' }) : s
    case 'solder': return canWire && post.fastener === 'locked' ? wire({ fastener: 'soldered' }) : s
    case 'shake': {
      if (!canWire || !post.cut) return s
      if (secure(post)) return change({ checked: true }, 'Both copper leads held under vibration.')
      return change({ checked: false }, 'The connection needs a clockwise loop, both nuts and solder to pass this check.')
    }
    case 'cutThread': return (s.checked || (s.completed === 4 && post.cut)) && s.mount === 'spool' ? change({ mount: 'cut' }) : s
    case 'platinumA': return s.mount === 'cut' ? change({ mount: 'platinumA' }) : s
    case 'platinumB': return s.mount === 'platinumA' ? change({ mount: 'mounted' }) : s
    case 'closeChamber': return s.mount === 'mounted' && !s.chamberClosed ? change({ chamberClosed: true }) : s
    case 'heat': return s.chamberClosed && !baked(s) && !s.holdLeft && !replaying(s)
      ? change({ holdLeft: MODEL.holds[s.bakeStage] }) : s
    case 'replay': return !s.holdLeft && !replaying(s) ? change({ replay: { specimen: action.specimen, elapsed: 0 } }) : s
    case 'seat': return baked(s) && globe === 'empty' ? change({ globe: 'seated' }) : s
    case 'fuse': return globe === 'seated' ? change({ globe: 'open' }) : s
    case 'rough': return globe === 'open' && !lampOnStand ? change({ globe: 'roughing' }) : s
    case 'warm': return globe === 'roughed' ? change({ globe: 'sprengel' }) : s
    case 'seal': return !lampOnStand && globe !== 'empty' && globe !== 'seated' && globe !== 'sealed' && run.phase !== 'oxidized'
      ? change({ globe: 'sealed' }, s.torr < MODEL.highTorr ? 'The tip is sealed under high vacuum.' : 'The tip is sealed with residual air inside.') : s
    case 'newGlobe': return (run.phase === 'oxidized' || (globe === 'sealed' && (s.completed === 4 || s.torr >= MODEL.highTorr))) && !liveRun(run)
      ? change({ globe: 'empty', torr: MODEL.airTorr, connected: false, run: coldRun() }, 'Fit another specimen from the carbonized batch.') : s
    case 'connect': {
      if (!post.cut || s.connected) return s
      if (s.cells === record.comparisonCells) return s.observed.includes('staged') ? change({ connected: true }) : s
      if (globe === 'empty' || globe === 'seated') return s
      return globe === 'sealed' ? change({ connected: true }) : change({ connected: true, globe: 'open', torr: MODEL.airTorr })
    }
    case 'tap': return !liveRun(run) && s.cells !== action.cells && run.phase !== 'oxidized' && run.phase !== 'cracked'
      ? change({ cells: action.cells, connected: false, run: coldRun() }) : s
    case 'speed': return action.speed !== s.speed ? { ...s, speed: action.speed } : s
    case 'power': {
      if (!s.connected || run.phase !== 'idle') return s
      if (s.cells === record.comparisonCells) return s.observed.includes('staged')
        ? change({ run: { ...coldRun(), phase: 'benchmark' }, benchmarkLogged: true }, 'Straight-carbon comparison recorded on nine cells.') : s
      if (globe === 'empty' || globe === 'seated') return s
      if (globe !== 'sealed' || s.torr >= MODEL.highTorr) return change({
        run: { ...coldRun(), phase: 'oxidized' }, globe: globe === 'sealed' ? 'sealed' : 'open',
      }, 'Residual air oxidized the filament on power-up. Fit a replacement in the Glass House.')
      if (s.completed < 3) return s
      return change({ run: { ...coldRun(), phase: 'burning' } })
    }
    case 'boost': return run.phase === 'awaiting' || (s.completed === 4 && run.phase === 'burning')
      ? change({ run: { ...run, phase: 'boosted', boostAt: run.hours } }) : s
    case 'newSpecimen': return s.completed === 4 && !liveRun(run) ? {
      ...emptyStudy(), completed: 4, speed: s.speed, observed: s.observed, benchmarkLogged: s.benchmarkLogged, filedRows: s.filedRows,
    } : s
  }
}

export function studyReducer(s: Study, action: Action): Study {
  const next = operate(s, action)
  if (next === s) return s
  let completed = s.completed
  if (completed === 0 && next.checked && next.mount === 'mounted') completed = 1
  if (completed === 1 && baked(next) && next.observed.includes('oil')) completed = 2
  if (completed === 2 && next.globe === 'sealed' && next.torr < MODEL.highTorr) completed = 3
  if (completed === 3 && next.run.phase === 'cracked' && next.run.boostAt === record.steadyHours)
    return { ...next, completed: 4, filedRows: notebookRows(next.run, next.post) }
  return completed === next.completed ? next : { ...next, completed }
}

const between = (n: unknown, min: number, max: number): n is number => typeof n === 'number' && Number.isFinite(n) && n >= min && n <= max
export function restoreStudy(raw: string | null): Study {
  try {
    const s = JSON.parse(raw ?? 'null') as Study
    if (!s || !Number.isInteger(s.completed) || !between(s.completed, 0, 4) ||
      !Number.isInteger(s.bakeStage) || !between(s.bakeStage, 0, MODEL.holds.length) || !between(s.holdLeft, 0, MODEL.holds[s.bakeStage] ?? 0) ||
      ![9, 18].includes(s.cells) || !Object.hasOwn(MODEL.playback, s.speed) ||
      ![s.checked, s.chamberClosed, s.connected, s.post.cut, s.benchmarkLogged].every(b => typeof b === 'boolean') ||
      !['spool', 'cut', 'platinumA', 'mounted'].includes(s.mount) || !['straight', 'loop'].includes(s.post.end) ||
      !['thumb', 'locked', 'soldered'].includes(s.post.fastener) || !['CW', 'CCW'].includes(s.post.winding) ||
      (s.checked && !secure(s.post)) || !between(s.torr, MODEL.floorTorr, MODEL.airTorr) ||
      !['empty', 'seated', 'open', 'roughing', 'roughed', 'sprengel', 'exhausted', 'sealed'].includes(s.globe) ||
      !Array.isArray(s.observed) || !s.observed.every(id => Object.hasOwn(SPECIMENS, id)) ||
      (s.replay !== null && (!Object.hasOwn(SPECIMENS, s.replay.specimen) || !between(s.replay.elapsed, 0, replayDuration(s.replay.specimen)))) ||
      !['idle', 'benchmark', 'burning', 'awaiting', 'boosted', 'cracked', 'oxidized'].includes(s.run.phase) ||
      !between(s.run.hours, 0, record.steadyHours + record.boostHours) ||
      (s.run.boostAt !== null && !between(s.run.boostAt, 0, Math.min(record.steadyHours, s.run.hours)))) return emptyStudy()
    const boosted = s.run.phase === 'boosted' || s.run.phase === 'cracked'
    if (boosted !== (s.run.boostAt !== null) || (boosted && s.run.hours > s.run.boostAt! + record.boostHours) ||
      (s.run.phase === 'awaiting' && s.run.hours !== record.steadyHours) ||
      (s.completed > 0 && s.completed < 4 && (!s.checked || s.mount !== 'mounted')) ||
      (s.completed >= 2 && s.completed < 4 && (!baked(s) || !s.observed.includes('oil'))) ||
      (s.completed === 3 && (s.globe !== 'sealed' || s.torr >= MODEL.highTorr))) return emptyStudy()
    if (!Array.isArray(s.filedRows) || s.filedRows.length > MODEL.sampleHours.length + 5 ||
      !s.filedRows.every(r => r && typeof r.event === 'string' && r.event.length <= 60 &&
        between(r.hours, 0, record.steadyHours + record.boostHours) && (r.ohms === null || between(r.ohms, 0, 200)))) return emptyStudy()
    if (s.completed === 4 && (s.filedRows[0]?.ohms !== record.initialOhms || s.filedRows.at(-1)?.event !== 'Glass cracked' ||
      s.filedRows.at(-1)?.hours !== record.steadyHours + record.boostHours)) return emptyStudy()
    return { ...s, observed: [...new Set(s.observed)], message: '' }
  } catch { return emptyStudy() }
}
export function readStudy() {
  try { return restoreStudy(window.localStorage.getItem(STUDY_KEY)) } catch { return emptyStudy() }
}
export function saveStudy(study: Study) {
  try {
    const stored = restoreStudy(window.localStorage.getItem(STUDY_KEY))
    if (stored.completed <= study.completed) window.localStorage.setItem(STUDY_KEY, JSON.stringify(study))
  } catch { /* Storage can be disabled. The current experiment still runs. */ }
}
