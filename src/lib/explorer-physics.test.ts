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
import { BRISTOL_BOARD } from '@/data/filament-materials'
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
