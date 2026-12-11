import assert from 'node:assert/strict'
import { afterEach, describe, test } from 'node:test'
import {
  CARBON_THREAD_SPEC,
  HEAT_TIME_CONSTANT,
  NOMINAL_VOLTAGE,
  R_COLD,
  R_HOT,
  currentAt,
  equilibriumHeat,
  filamentHeatPercent,
  menloOxidationRate,
  powerAt,
  resistanceAt,
  setActiveFilament,
  stressRateAt,
} from './explorer-physics'
import { BRISTOL_BOARD, filamentDef } from '@/data/filament-materials'
import { OCTOBER_NO17_OHMS } from '@/data/trial-candidates'
import { buildExperimentReport } from './experiment-report'
import { loadMenloRuns, saveMenloRun } from './menlo-progress'
import { useExplorer } from './explorer-store'
import {
  blackeningRate,
  gasEquilibriumHeat,
  lifeDrainRate,
} from './langmuir-physics'
import { LANGMUIR_COILED_SPEC, LANGMUIR_STRAIGHT_SPEC } from '@/data/langmuir-era'
import {
  formatSinterTime,
  loadSinterRecord,
  recordSinterWin,
} from './sinter-records'
import { loadWindingRecord, recordWindingWin } from './winding-records'
import {
  formatBurnHours,
  loadTrialsRecord,
  recordTrialsRun,
  sampleTrialProfile,
  TRIAL_FAILURES,
} from './filament-trials'
import {
  drainPendingAchievementToasts,
  isAchievementUnlocked,
  recordEraVisit,
  unlockAchievement,
} from './achievements'

function installMockStorage(initial: Record<string, string> = {}) {
  const store = new Map(Object.entries(initial))
  const prevWindow = (globalThis as { window?: unknown }).window
  ;(globalThis as { window: unknown }).window = {
    localStorage: {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => {
        store.set(k, v)
      },
    },
  }
  return () => {
    if (prevWindow === undefined) delete (globalThis as { window?: unknown }).window
    else (globalThis as { window: unknown }).window = prevWindow
  }
}

let restoreWindow: (() => void) | null = null
afterEach(() => {
  restoreWindow?.()
  restoreWindow = null
  setActiveFilament(CARBON_THREAD_SPEC)
})

describe('filament & gas physics', () => {
  test('1879 carbon thread equilibrium and resistance anchors', () => {
    setActiveFilament(CARBON_THREAD_SPEC)
    assert.equal(equilibriumHeat(0), 0)
    assert.equal(resistanceAt(0), R_COLD)
    assert.equal(resistanceAt(1), R_HOT)
    const heat = equilibriumHeat(NOMINAL_VOLTAGE)
    assert.ok(Math.abs(heat - 1) < 0.005)
    assert.ok(Math.abs(powerAt(NOMINAL_VOLTAGE, 1) - CARBON_THREAD_SPEC.operatingPower) < 0.01)
    assert.equal(currentAt(0, 1), 0)
    assert.equal(stressRateAt(CARBON_THREAD_SPEC.stressThreshold), 0)
    assert.ok(stressRateAt(CARBON_THREAD_SPEC.stressThreshold + 0.2) > 0)
  })

  test('1879 reference specimens reach a glow before air exposure burns them out', () => {
    assert.equal(menloOxidationRate(0.55, false, 0), 0)
    assert.ok(menloOxidationRate(1, false, 1) > 0)
    assert.ok(menloOxidationRate(1, true, 0.89) > 0)
    assert.equal(menloOxidationRate(1, true, 0.9), 0)

    for (const spec of [CARBON_THREAD_SPEC, BRISTOL_BOARD.spec]) {
      setActiveFilament(spec)
      const target = equilibriumHeat(NOMINAL_VOLTAGE)
      let airStress = 0
      for (let step = 1; step <= 16 * 60; step++) {
        const heat = target * (1 - Math.exp(-step / (60 * HEAT_TIME_CONSTANT)))
        assert.equal(stressRateAt(heat) + menloOxidationRate(heat, true, 1), 0)
        airStress += menloOxidationRate(heat, false, 0) / 60
        if (step === 5 * 60) assert.ok(heat > 0.92 && airStress > 0 && airStress < 1)
      }
      assert.ok(airStress >= 1)
    }
  })

  test('filament heat uses the meter scale through full scale', () => {
    assert.equal(Math.round(filamentHeatPercent(1.399)), 96)
    assert.equal(filamentHeatPercent(1.45), 100)
    assert.equal(filamentHeatPercent(2), 100)
  })

  test('Langmuir gas fill cools straight rods and suppresses evaporation', () => {
    const straightVac = gasEquilibriumHeat(NOMINAL_VOLTAGE, 0, LANGMUIR_STRAIGHT_SPEC)
    const straightN2 = gasEquilibriumHeat(NOMINAL_VOLTAGE, 1, LANGMUIR_STRAIGHT_SPEC)
    const coiledN2 = gasEquilibriumHeat(NOMINAL_VOLTAGE, 1, LANGMUIR_COILED_SPEC)
    assert.ok(straightN2 < straightVac - 0.15)
    assert.ok(coiledN2 > straightN2 + 0.1)
    assert.ok(blackeningRate(1, 1, LANGMUIR_COILED_SPEC) < blackeningRate(1, 0, LANGMUIR_COILED_SPEC) * 0.05)
    assert.ok(lifeDrainRate(1, 1, LANGMUIR_COILED_SPEC) < lifeDrainRate(1, 0, LANGMUIR_COILED_SPEC) * 0.1)
  })
})

describe('persisted mini-game records', () => {
  test('elapsed time carries rounded seconds into the next minute', () => {
    assert.equal(formatSinterTime(59.94), '59.9 s')
    assert.equal(formatSinterTime(59.95), '1 m 00 s')
    assert.equal(formatSinterTime(119.49), '1 m 59 s')
    assert.equal(formatSinterTime(119.5), '2 m 00 s')
  })

  test('an invalid timed result preserves the saved best and completion count', () => {
    restoreWindow = installMockStorage()
    const { record } = recordWindingWin(16.5)
    for (const seconds of [0, -1, NaN, Infinity]) {
      assert.deepEqual(recordWindingWin(seconds), { record, isBest: false })
    }
    assert.deepEqual(loadWindingRecord(), record)
  })

  test('corrupt or out-of-range localStorage recovers safely and tracks best runs', () => {
    restoreWindow = installMockStorage({
      'le-sinter-record': '{bad-json',
      'le-winding-record': JSON.stringify({ bestSeconds: -4, coilsWound: 'bad' }),
      'le-filament-trials-record': JSON.stringify({ bestHours: 0, bestMaterial: 'cotton', testsRun: 2, burnouts: 9 }),
    })

    assert.deepEqual(loadSinterRecord(), { bestSeconds: null, rodsFired: 0 })
    assert.deepEqual(loadWindingRecord(), { bestSeconds: null, coilsWound: 0 })
    assert.deepEqual(loadTrialsRecord(), { bestHours: null, bestMaterial: null, testsRun: 2, burnouts: 2, byMaterial: {} })

    assert.equal(recordSinterWin(18.4).isBest, true)
    assert.equal(recordSinterWin(21).isBest, false)
    assert.equal(loadSinterRecord().rodsFired, 2)
    assert.equal(formatSinterTime(63), '1 m 03 s')

    assert.equal(recordWindingWin(12.5).isBest, true)
    assert.equal(loadWindingRecord().coilsWound, 1)

    const run1 = recordTrialsRun({ hours: 14.2, materialId: 'cotton', burnedOut: false, voltage: 110, grade: 'Cherry red', atReferenceVoltage: true })
    assert.equal(run1.isBest, true)
    const run2 = recordTrialsRun({ hours: 8.1, materialId: 'bamboo', burnedOut: true, voltage: 125, grade: 'Pale' })
    assert.equal(run2.isBest, false)
    assert.equal(run2.record.burnouts, 3)
    assert.equal(loadTrialsRecord().byMaterial.cotton.referenceHours, 14.2)
    assert.equal(loadTrialsRecord().byMaterial.bamboo.failureReason, 'Filament burned out')
    assert.equal(formatBurnHours(125.4), '125 h')
  })

  test('an old trials record carries forward its known best and a failed bake preserves it', () => {
    restoreWindow = installMockStorage({
      'le-filament-trials-record': JSON.stringify({ bestHours: 12, bestMaterial: 'cotton-thread', testsRun: 3, burnouts: 1 }),
    })
    assert.deepEqual(loadTrialsRecord().byMaterial['cotton-thread'], {
      hours: 12, voltage: null, grade: null, burnedOut: null, failureReason: null, referenceHours: 0,
    })
    recordTrialsRun({ hours: 0, materialId: 'cotton-thread', voltage: null, grade: 'Failed', burnedOut: false, failureReason: 'Broken in carbonizing' })
    const record = loadTrialsRecord()
    assert.equal(record.testsRun, 3)
    assert.equal(record.byMaterial['cotton-thread'].hours, 12)
    assert.equal(record.byMaterial['cotton-thread'].failureReason, 'Broken in carbonizing')
  })

  test('a dark electrical test counts as a completed screening and records its voltage', () => {
    restoreWindow = installMockStorage()
    recordTrialsRun({ materialId: 'card-no40', hours: 0, voltage: null, grade: 'Failed bake', burnedOut: false, failureReason: 'Brittle charge' })
    const { record, isBest } = recordTrialsRun({ materialId: 'card-no40', hours: 0, voltage: 110, grade: 'Sound bake', burnedOut: false, failureReason: TRIAL_FAILURES.dark.reason })
    assert.deepEqual([record.testsRun, record.burnouts, isBest], [1, 0, false])
    assert.equal(loadTrialsRecord().byMaterial['card-no40'].voltage, 110)
    assert.equal(loadTrialsRecord().byMaterial['card-no40'].failureReason, TRIAL_FAILURES.dark.reason)
    assert.deepEqual(loadMenloRuns().map(({ chapterId, outcome }) => [chapterId, outcome]), [[null, 'failed'], [null, 'failed']])
  })

  test('the 1879 register reads old runs, rejects malformed entries and retains the latest 100 attempts', () => {
    const legacy = { recordedAt: '2026-01-01T12:00:00Z', chapterId: 6, detail: 'A lamp lit.', outcome: 'completed', sourceIds: ['si-nmah-995925'] }
    restoreWindow = installMockStorage({ 'le-menlo-1879-runs': JSON.stringify([legacy, { ...legacy, outcome: 'constructor' }, { ...legacy, recordedAt: 'invalid' }]) })
    assert.deepEqual(loadMenloRuns(), [legacy])
    for (let i = 0; i < 101; i++) saveMenloRun({ chapterId: 6, outcome: 'failed', detail: `Attempt ${i}`, sourceIds: [] })
    const runs = loadMenloRuns()
    assert.equal(runs.length, 100)
    assert.equal(runs[0]?.detail, 'Attempt 100')
    assert.equal(runs.at(-1)?.detail, 'Attempt 1')
  })

  test('a free October cell-bank replay saves once after both stages finish', () => {
    restoreWindow = installMockStorage()
    const lab = useExplorer.getState()
    try {
      lab.setView('gateway')
      lab.enterEra('edison-1879')
      lab.focusMenlo('test')
      lab.loadMenloSpecimen('october')
      lab.setVacuumLevel(1)
      lab.sealTip()
      assert.equal(useExplorer.getState().octoberPending, false)
      lab.startOctoberRun('baseline')
      lab.advanceOctoberRun()
      assert.equal(loadMenloRuns().length, 0)
      lab.startOctoberRun('boost')
      lab.advanceOctoberRun()
      lab.advanceOctoberRun()
      const [run] = loadMenloRuns()
      assert.equal(loadMenloRuns().length, 1)
      assert.equal(run.chapterId, 5)
      assert.match(run.historical ?? '', /18 carbon cells.*13½ hours.*113 Ω.*140 Ω/)
    } finally {
      lab.setView('gateway')
    }
  })

  test('the exported report labels saved trial results and archival benchmarks separately', () => {
    restoreWindow = installMockStorage()
    const { menloProgress, updateMenloProgress } = useExplorer.getState()
    try {
      updateMenloProgress({ completed: [1, 2, 3, 4, 5, 6] })
      recordTrialsRun({ hours: 0, materialId: 'card-no40', voltage: 110, grade: 'Sound bake', burnedOut: false, failureReason: TRIAL_FAILURES.dark.reason })
      const report = buildExperimentReport()
      assert.match(report, /CAMPAIGN & TRIALS SUMMARY[\s\S]+6 of 6 chapters completed/)
      assert.match(report, /RECORDED BENCHMARKS \[HISTORICAL\][\s\S]+43°[\s\S]+113 Ω → ≈140 Ω[\s\S]+295 → 154 Ω/)
      assert.match(report, /\[SIMULATED\] 110 V · 0\.0 h · Sound bake/)
      assert.match(report, /1879 LAMP-WORK HISTORY[\s\S]+Filament Trials[\s\S]+\[SIMULATED · FAILED\] 110 V/)
      assert.match(report, /\[HISTORICAL\] Batchelor recorded excessive resistance of 40,000 Ω/)
    } finally {
      updateMenloProgress(menloProgress)
    }
  })
})

test('the source-linked electrical trial profiles give distinct readings and effects', () => {
  const dark = sampleTrialProfile('dark', 0.5, false)
  assert.deepEqual([dark.glow, dark.resistance, (110 / dark.resistance!).toFixed(3)], [0, 40_000, '0.003'])
  const seconds = TRIAL_FAILURES.ntc.seconds
  assert.deepEqual([0, seconds / 2, seconds].map((time) => sampleTrialProfile('ntc', time, false).resistance), [...OCTOBER_NO17_OHMS])
  assert.ok(sampleTrialProfile('arc', 5, false).flash > 0)
  assert.equal(sampleTrialProfile('mica', 3, true).glow, 1)
  assert.ok(sampleTrialProfile('mica', 3, false).glow < 1)
  assert.ok(sampleTrialProfile('burnt-leads', 3, false).glow > 1)
  assert.ok(sampleTrialProfile('oxide', 3, false).heat > 1)
  for (const profile of ['dark', 'burnt-leads', 'mica', 'arc', 'bake-break', 'ntc', 'oxide'] as const) {
    assert.equal(sampleTrialProfile(profile, TRIAL_FAILURES[profile].seconds, false).ended, true)
  }
  assert.ok(resistanceAt(0, BRISTOL_BOARD.spec) > resistanceAt(1, BRISTOL_BOARD.spec))
  assert.deepEqual([filamentDef('carbon-thread').spec.rCold, filamentDef('carbon-thread').spec.rHot], [113, 140])
})

describe('achievements', () => {
  test('restores legacy progress and preserves independent discoveries from stale tabs', async () => {
    restoreWindow = installMockStorage({
      'le-achievements': JSON.stringify({ 'coil-wound': 100, 'visit-1879': 200, 'read-glass': -1 }),
    })
    const modulePath = './achievements.ts'
    const first: typeof import('./achievements') = await import(`${modulePath}?first-tab`)
    const second: typeof import('./achievements') = await import(`${modulePath}?second-tab`)
    assert.equal(first.isAchievementUnlocked('coil-wound'), true)
    assert.equal(second.isAchievementUnlocked('visit-1879'), true)
    assert.equal(first.isAchievementUnlocked('read-glass'), false)
    assert.equal(first.unlockAchievement('night-watch'), true)
    assert.equal(second.isAchievementUnlocked('night-watch'), false)
    assert.equal(second.unlockAchievement('night-watch'), false)
    assert.equal(second.unlockAchievement('brittle'), true)
    assert.equal(second.recordEraVisit('hid'), false)

    const reloaded: typeof import('./achievements') = await import(`${modulePath}?reloaded-tab`)
    for (const id of ['coil-wound', 'visit-1879', 'night-watch', 'brittle', 'visit-1962']) {
      assert.equal(reloaded.isAchievementUnlocked(id), true, id)
    }
  })

  test('unlocks dedupe, drain toasts, and traveled-light requires every playable era', () => {
    restoreWindow = installMockStorage()
    drainPendingAchievementToasts()

    assert.equal(unlockAchievement('non-existent'), false)
    assert.equal(unlockAchievement('coil-wound'), true)
    assert.equal(unlockAchievement('coil-wound'), false)
    assert.equal(isAchievementUnlocked('coil-wound'), true)
    assert.deepEqual(drainPendingAchievementToasts(), ['coil-wound'])

    for (const view of ['lab', 'tungsten', 'langmuir', 'incandescent-era', 'fluorescent', 'halogen']) {
      assert.equal(recordEraVisit(view), false)
    }
    assert.equal(recordEraVisit('hid'), false)
    assert.equal(recordEraVisit('cfl'), false)
    assert.equal(recordEraVisit('led'), false)
    assert.equal(recordEraVisit('davy-1802'), false)
    assert.equal(recordEraVisit('davy-1808'), false)
    assert.equal(recordEraVisit('lindsay-1835'), false)
    assert.equal(recordEraVisit('delarue-1840'), false)
    assert.equal(recordEraVisit('demoleyns-1841'), false)
    assert.equal(recordEraVisit('geissler-1850s'), false)
    assert.equal(recordEraVisit('swan-1878'), false)
    assert.equal(recordEraVisit('copper-leads-1879'), false)
    assert.equal(recordEraVisit('cotton-thread-1879'), true)
  })
})
