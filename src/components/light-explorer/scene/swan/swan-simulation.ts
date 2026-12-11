export const BURNERS = {
  paper: { name: 'Carbonised paper', year: '1860', resistance: 'Irregular' },
  rod: { name: 'Carbon pencil', year: '1878–79', resistance: '1–3 Ω' },
  thread: { name: 'Parchmentised thread', year: '1880', resistance: '40–90 Ω' },
} as const
export type Burner = keyof typeof BURNERS
export type LampBurner = Exclude<Burner, 'paper'>
const STAGES = [
  'stock', 'treated', 'prepared', 'posted', 'mounted', 'rough', 'fine', 'exhausted', 'outgassed',
  'sealed-cold', 'sealed-live', 'delivered-cold', 'delivered-live',
] as const
export type Stage = typeof STAGES[number]
export type Seal = 'cold' | 'live'
type Lecture = 'idle' | 'burnout' | 'blackened' | 'running' | 'steady'
export const HOLD_SECONDS = 3
export const GAS_JETS = 70
export const HALL_LAMPS = 20
export const SWAN_MILESTONE = 'swan-carbon-1878'
export const PUMP_PRESSURE: Partial<Record<Stage, number>> = { mounted: 760, rough: 38, fine: 1.9, exhausted: 0.08, outgassed: 0.08 }

export type Study = {
  stages: Record<Burner, Stage>
  rodProved: boolean
  hallProved: boolean
}
export type Trial = {
  study: Study
  selected: Burner
  lecture: Lecture
  held: number
  gas: boolean
  hall: 'off' | 'lit' | 'blackened'
}

export type Action =
  | { type: 'select'; burner: Burner }
  | { type: 'prepare' | 'treat' | 'post' | 'mount' | 'seal' | 'return' | 'replace'; burner: Burner }
  | { type: 'pump'; burner: LampBurner; heated: boolean }
  | { type: 'lecture'; feed: 'limited' | 'excess' }
  | { type: 'tick'; seconds: number }
  | { type: 'stop-lecture' | 'gas' | 'feeder' }

export const emptyStudy = (): Study => ({ stages: { paper: 'stock', rod: 'stock', thread: 'stock' }, rodProved: false, hallProved: false })
export function newTrial(study = emptyStudy()): Trial {
  return { study, selected: 'rod', lecture: 'idle', held: 0, gas: true, hall: 'off' }
}
export function delivered(stage: Stage): Seal | null {
  return stage === 'delivered-live' ? 'live' : stage === 'delivered-cold' ? 'cold' : null
}
export const complete = (study: Study) => study.rodProved && study.hallProved

export function trialReducer(run: Trial, action: Action): Trial {
  const { study } = run
  const stage = 'burner' in action ? study.stages[action.burner] : undefined
  const advance = (burner: Burner, next: Stage): Trial => ({
    ...run, study: { ...study, stages: { ...study.stages, [burner]: next } },
  })
  switch (action.type) {
    case 'select': return { ...run, selected: action.burner }
    case 'treat':
      return action.burner === 'thread' && stage === 'stock' ? advance('thread', 'treated') : run
    case 'prepare':
      return stage === (action.burner === 'thread' ? 'treated' : 'stock') ? advance(action.burner, 'prepared') : run
    case 'post':
      return action.burner !== 'paper' && stage === 'prepared' ? advance(action.burner, 'posted') : run
    case 'mount':
      return stage === 'posted' ? advance(action.burner, 'mounted') : run
    case 'pump': {
      // Each stroke represents one interval of continuous mercury-drop exhaustion.
      if (stage === 'mounted') return advance(action.burner, 'rough')
      if (stage === 'rough') return advance(action.burner, 'fine')
      if (stage === 'fine' || stage === 'exhausted') return advance(action.burner, action.heated ? 'outgassed' : 'exhausted')
      return run
    }
    case 'seal':
      if (stage === 'exhausted') return advance(action.burner, 'sealed-cold')
      return stage === 'outgassed' ? advance(action.burner, 'sealed-live') : run
    case 'return':
      if (stage === 'sealed-cold') return advance(action.burner, 'delivered-cold')
      return stage === 'sealed-live' ? advance(action.burner, 'delivered-live') : run
    case 'replace':
      if (!stage || !delivered(stage)) return run
      return action.burner === 'thread'
        ? { ...advance('thread', 'stock'), hall: 'off', gas: true }
        : { ...advance('rod', 'stock'), lecture: 'idle', held: 0 }
    case 'lecture': {
      const seal = delivered(study.stages.rod)
      if (!seal || run.lecture === 'running') return run
      const lecture = action.feed === 'excess' ? 'burnout' : seal === 'cold' ? 'blackened' : 'running'
      return { ...run, lecture, held: 0 }
    }
    case 'tick': {
      if (run.lecture !== 'running' || !Number.isFinite(action.seconds) || action.seconds <= 0) return run
      const held = Math.min(HOLD_SECONDS, run.held + action.seconds)
      if (held < HOLD_SECONDS) return { ...run, held }
      return { ...run, held, lecture: 'steady', study: { ...study, rodProved: true } }
    }
    case 'stop-lecture':
      return run.lecture === 'idle' ? run : { ...run, held: 0, lecture: 'idle' }
    case 'gas':
      return run.hall === 'lit' ? run : { ...run, gas: !run.gas }
    case 'feeder': {
      if (run.hall === 'lit') return { ...run, hall: 'off' }
      const seal = delivered(study.stages.thread)
      if (run.gas || !seal) return run
      if (seal === 'cold') return { ...run, hall: 'blackened' }
      return { ...run, hall: 'lit', study: { ...study, hallProved: true } }
    }
  }
}

const STORAGE_KEY = 'le-swan-study-v1'
export function readStudy(): Study {
  const study = emptyStudy()
  try {
    const value = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? 'null')
    for (const burner of Object.keys(BURNERS) as Burner[]) {
      const stage = value?.stages?.[burner]
      if (STAGES.includes(stage) && (burner === 'thread' || stage !== 'treated') &&
        (burner !== 'paper' || stage === 'stock' || stage === 'prepared')) study.stages[burner] = stage
    }
    study.rodProved = value?.rodProved === true
    study.hallProved = value?.hallProved === true
  } catch { /* Storage can be unavailable on a private visit. */ }
  return study
}
export function saveStudy(study: Study) {
  try { window.localStorage.setItem(STORAGE_KEY, JSON.stringify(study)) } catch { /* The visit retains its parcels. */ }
}
