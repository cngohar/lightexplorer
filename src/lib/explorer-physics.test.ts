import assert from 'node:assert/strict'
import { afterEach, describe, test } from 'node:test'
import {
  CARBON_THREAD_SPEC,
  NOMINAL_VOLTAGE,
  R_COLD,
  R_HOT,
  currentAt,
  equilibriumHeat,
  powerAt,
  resistanceAt,
  setActiveFilament,
  stressRateAt,
} from './explorer-physics'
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
  test('corrupt or out-of-range localStorage recovers safely and tracks best runs', () => {
    restoreWindow = installMockStorage({
      'le-sinter-record': '{bad-json',
      'le-winding-record': JSON.stringify({ bestSeconds: -4, coilsWound: 'bad' }),
      'le-filament-trials-record': JSON.stringify({ bestHours: 0, bestMaterial: 'cotton', testsRun: 2, burnouts: 9 }),
    })

    assert.deepEqual(loadSinterRecord(), { bestSeconds: null, rodsFired: 0 })
    assert.deepEqual(loadWindingRecord(), { bestSeconds: null, coilsWound: 0 })
    assert.deepEqual(loadTrialsRecord(), { bestHours: null, bestMaterial: null, testsRun: 2, burnouts: 2 })

    assert.equal(recordSinterWin(18.4).isBest, true)
    assert.equal(recordSinterWin(21).isBest, false)
    assert.equal(loadSinterRecord().rodsFired, 2)
    assert.equal(formatSinterTime(63), '1 m 03 s')

    assert.equal(recordWindingWin(12.5).isBest, true)
    assert.equal(loadWindingRecord().coilsWound, 1)

    const run1 = recordTrialsRun({ hours: 14.2, materialId: 'cotton', burnedOut: false })
    assert.equal(run1.isBest, true)
    const run2 = recordTrialsRun({ hours: 8.1, materialId: 'bamboo', burnedOut: true })
    assert.equal(run2.isBest, false)
    assert.equal(run2.record.burnouts, 3)
    assert.equal(formatBurnHours(125.4), '125 h')
  })
})

describe('achievements', () => {
  test('unlocks dedupe, drain toasts, and traveled-light requires all five playable eras', () => {
    restoreWindow = installMockStorage()
    drainPendingAchievementToasts()

    assert.equal(unlockAchievement('non-existent'), false)
    assert.equal(unlockAchievement('coil-wound'), true)
    assert.equal(unlockAchievement('coil-wound'), false)
    assert.equal(isAchievementUnlocked('coil-wound'), true)
    assert.deepEqual(drainPendingAchievementToasts(), ['coil-wound'])

    for (const view of ['lab', 'tungsten', 'langmuir', 'incandescent-era', 'fluorescent']) {
      assert.equal(recordEraVisit(view), false)
    }
    assert.equal(recordEraVisit('halogen'), true)
  })
})
