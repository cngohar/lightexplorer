import assert from 'node:assert/strict'
import { test } from 'node:test'
import { getActiveFilament, NOMINAL_VOLTAGE, powerAt } from './explorer-physics'
import { liveSim, useExplorer } from './explorer-store'
import { filamentDef } from '@/data/filament-materials'
import { INCANDESCENT_COIL_SPEC } from '@/data/incandescent-era'
import { LANGMUIR_COILED_SPEC, LANGMUIR_STRAIGHT_SPEC } from '@/data/langmuir-era'
import { gasEquilibriumHeat, relativeEfficacy } from './langmuir-physics'
import { FLUORESCENT_RATING, FLUORESCENT_SAMPLES } from '@/data/fluorescent-era'
import { MENLO_DEGAS_AT, MENLO_ROUGH_AT, menloPumpStage } from './menlo-progress'

test('fitting a filament clears live burnout state and a style change also clears the bulb', () => {
  const lab = useExplorer.getState()
  lab.enterEra('langmuir')
  lab.setBulbBlackening(0.2)
  lab.setFilamentLife(0)
  lab.pushSimSample(1.4, 1, 1, 0)
  Object.assign(liveSim, { heat: 1.4, brightness: 1, stress: 1 })
  lab.breakFilament()
  lab.resetFilament()

  assert.deepEqual(liveSim, { heat: 0, brightness: 0, stress: 0, life: 1, blackening: 0.2, oxidized: false })
  const { broken, uiHeat, uiBrightness, uiStress, filamentLife } = useExplorer.getState()
  assert.deepEqual([broken, uiHeat, uiBrightness, uiStress, filamentLife], [false, 0, 0, 0, 1])

  lab.setFilamentLife(0.4)
  lab.setGasFillLevel(0.7)
  lab.setFilamentStyle('coiled')
  const fitted = useExplorer.getState()
  assert.deepEqual([fitted.filamentLife, fitted.gasFill, fitted.bulbBlackening], [1, 0, 0])
  assert.deepEqual([liveSim.life, liveSim.blackening], [1, 0])
})

test('the fluorescent tube preheats before it lights and can only be exchanged with the circuit off', () => {
  const lab = useExplorer.getState()
  const stage = () => {
    const { fluorescentStage, fluorescentSample, powered } = useExplorer.getState()
    return [fluorescentStage, fluorescentSample, powered]
  }
  lab.setView('gateway')
  lab.enterEra('fluorescent')
  lab.stepFluorescentStarter()
  assert.deepEqual(stage(), ['off', 'white', false])
  lab.enterLab()
  lab.setPowered(true)
  assert.deepEqual(stage(), ['off', 'white', false])
  lab.stepFluorescentStarter()
  lab.fitFluorescentSample('green')
  assert.deepEqual(stage(), ['preheat', 'white', false])
  lab.stepFluorescentStarter()
  lab.fitFluorescentSample('green')
  assert.deepEqual(stage(), ['running', 'white', true])
  lab.stepFluorescentStarter()
  lab.fitFluorescentSample('green')
  assert.deepEqual(stage(), ['off', 'green', false])
  lab.stepFluorescentStarter()
  lab.setPowered(false)
  assert.deepEqual(stage(), ['off', 'green', false])
  assert.deepEqual(Object.values(FLUORESCENT_SAMPLES).map(({ efficacy }) => efficacy * FLUORESCENT_RATING.watts), [450, 900])
})

test('the switch stays open during a fill or burnout and a new era has nominal voltage', () => {
  const lab = useExplorer.getState()
  lab.setView('gateway')
  lab.setVoltage(0)
  lab.enterEra('langmuir')
  assert.equal(useExplorer.getState().voltage, NOMINAL_VOLTAGE)

  lab.setPowered(true)
  assert.equal(useExplorer.getState().powered, true)
  lab.setGasValve('filling')
  lab.setPowered(true)
  assert.equal(useExplorer.getState().powered, false)

  lab.setGasValve('closed')
  lab.breakFilament()
  lab.setPowered(true)
  assert.equal(useExplorer.getState().powered, false)
})

test('the 1936 comparison holds the fill fixed and improves modeled efficacy with the double coil', () => {
  const lab = useExplorer.getState()
  lab.setView('gateway')
  lab.enterEra('incandescent-era')
  assert.equal(useExplorer.getState().filamentStyle, 'double-coil')
  assert.equal(getActiveFilament(), INCANDESCENT_COIL_SPEC)

  const efficacy = () => {
    const spec = getActiveFilament()
    const heat = gasEquilibriumHeat(NOMINAL_VOLTAGE, useExplorer.getState().gasFill, spec)
    return relativeEfficacy(heat, powerAt(NOMINAL_VOLTAGE, heat))
  }
  const double = efficacy()
  lab.setPowered(true)
  lab.setFilamentStyle('coiled')
  assert.equal(useExplorer.getState().gasFill, 1)
  assert.equal(useExplorer.getState().powered, false)
  assert.equal(getActiveFilament(), LANGMUIR_COILED_SPEC)
  const modeledGain = double / efficacy() - 1
  assert.ok(modeledGain > 0.10 && modeledGain < 0.16)
  assert.equal(gasEquilibriumHeat(NOMINAL_VOLTAGE, 0, INCANDESCENT_COIL_SPEC), gasEquilibriumHeat(NOMINAL_VOLTAGE, 0, LANGMUIR_COILED_SPEC))
  lab.setPowered(true)
  lab.setGasValve('evacuating')
  lab.setPowered(true)
  assert.equal(useExplorer.getState().powered, false)

  lab.setView('gateway')
  lab.enterEra('langmuir')
  lab.setFilamentStyle('double-coil')
  assert.equal(useExplorer.getState().filamentStyle, 'straight')
  assert.equal(useExplorer.getState().gasFill, 0)
  assert.equal(getActiveFilament(), LANGMUIR_STRAIGHT_SPEC)
})

test('Menlo Park presets load explicitly and walking preserves the fitted experiment', () => {
  const actions = useExplorer.getState()
  const read = () => useExplorer.getState()
  actions.setView('gateway')
  actions.updateMenloProgress({ sandbox: true })
  actions.enterEra('edison-1879')
  assert.equal(read().filamentMaterial, 'bristol-board')
  actions.setHistoryIndex(1)
  actions.loadMenloSpecimen('october')
  assert.equal(read().menloSpecimen, 'december')

  actions.focusMenlo('test')
  actions.loadMenloSpecimen('october')
  assert.deepEqual([read().menloSpecimen, read().filamentMaterial, getActiveFilament().rCold], ['october', 'carbon-thread', 113])
  actions.setHistoryIndex(2)
  assert.equal(read().menloSpecimen, 'october')
  actions.setPowered(true)
  actions.setVoltage(115)
  actions.focusMenlo('vacuum')
  actions.startVacuum()
  actions.setVacuumLevel(0.58)
  actions.focusMenlo('library')
  assert.deepEqual([read().powered, read().voltage, read().vacuumRunning, read().vacuumLevel, read().historyIndex], [true, 115, true, 0.58, 2])

  actions.focusMenlo('filament')
  actions.setFilamentMaterial('carbon-bamboo')
  assert.deepEqual([read().menloSpecimen, read().filamentMaterial], ['experiment', 'carbon-bamboo'])
  actions.focusMenlo('test')
  actions.loadMenloSpecimen('december')
  assert.deepEqual([read().menloSpecimen, read().filamentMaterial, read().voltage], ['december', 'bristol-board', NOMINAL_VOLTAGE])
  actions.setView('gateway')
  actions.updateMenloProgress({ sandbox: false })
})

test('Menlo Park restores the last Materials Lab pick after visiting an October specimen', () => {
  const originalWindow = Object.getOwnPropertyDescriptor(globalThis, 'window')
  const actions = useExplorer.getState()
  actions.updateMenloProgress({ sandbox: true })
  let saved = 'carbon-bamboo'
  const storage = {
    getItem: () => saved,
    setItem: (_key: string, value: string) => { saved = value },
  }
  Object.defineProperty(globalThis, 'window', { configurable: true, value: { localStorage: storage } })
  const read = () => useExplorer.getState()
  try {
    actions.setView('gateway')
    actions.enterEra('edison-1879')
    assert.deepEqual([read().menloSpecimen, read().filamentMaterial], ['experiment', 'carbon-bamboo'])
    assert.equal(getActiveFilament(), filamentDef('carbon-bamboo').spec)

    actions.focusMenlo('filament')
    actions.setFilamentMaterial('bristol-board')
    assert.equal(saved, 'bristol-board')
    actions.focusMenlo('test')
    actions.loadMenloSpecimen('october')
    assert.equal(read().filamentMaterial, 'carbon-thread')
    actions.enterEra('edison-1879')
    assert.deepEqual([read().menloSpecimen, read().filamentMaterial], ['december', 'bristol-board'])
    assert.equal(getActiveFilament(), filamentDef('bristol-board').spec)
  } finally {
    actions.setView('gateway')
    if (originalWindow) Object.defineProperty(globalThis, 'window', originalWindow)
    else Reflect.deleteProperty(globalThis, 'window')
    actions.updateMenloProgress({ sandbox: false })
  }
})

test('Menlo chronology guards specimen installs and sandbox respects the Materials Lab preference', () => {
  const actions = useExplorer.getState()
  const read = () => useExplorer.getState()
  actions.setView('gateway')
  actions.updateMenloProgress({ completed: [], sandbox: false })
  actions.enterEra('edison-1879')
  actions.focusMenlo('test')
  assert.deepEqual([read().menloSpecimen, read().filamentMaterial], ['october', 'carbon-thread'])
  actions.loadMenloSpecimen('december')
  actions.setFilamentMaterial('carbon-bamboo')
  assert.equal(read().menloSpecimen, 'october')
  actions.updateMenloProgress({ sandbox: true })
  actions.loadMenloSpecimen('december')
  assert.equal(read().menloSpecimen, 'december')
  actions.setPowered(true)
  actions.updateMenloProgress({ sandbox: false })
  assert.deepEqual([read().powered, read().menloSpecimen], [false, 'october'])
  actions.setView('gateway')
})

test('October cell bank needs a sealed globe and completes in sequence', () => {
  const actions = useExplorer.getState()
  const read = () => useExplorer.getState()
  actions.setView('gateway')
  actions.enterEra('edison-1879')
  actions.focusMenlo('test')
  actions.loadMenloSpecimen('october')
  actions.startOctoberRun('baseline')
  assert.equal(read().octoberRun, 'idle')
  actions.setVacuumLevel(1)
  actions.sealTip()
  actions.startOctoberRun('boost')
  assert.equal(read().octoberRun, 'idle')
  actions.startOctoberRun('baseline')
  assert.equal(read().powered, true)
  assert.equal(read().octoberRun, 'baseline')
  actions.advanceOctoberRun()
  assert.equal(read().octoberRun, 'ready')
  actions.startOctoberRun('boost')
  actions.advanceOctoberRun()
  assert.deepEqual([read().octoberRun, read().broken, read().powered], ['cracked', true, false])
  actions.resetFilament()
  assert.deepEqual([read().octoberRun, read().broken], ['idle', false])
  actions.setView('gateway')
})

test('Chapter 5 earns completion through a fresh cell-bank run after the workshop handoff', () => {
  const actions = useExplorer.getState()
  const read = () => useExplorer.getState()
  const originalProgress = read().menloProgress
  actions.setView('gateway')
  actions.updateMenloProgress({ completed: [1, 2, 3, 4], sandbox: false, unforgiving: true })
  actions.enterEra('edison-1879')
  try {
    actions.focusMenlo('test')
    actions.setVacuumLevel(1)
    actions.sealTip()
    actions.startOctoberRun('baseline')
    actions.advanceOctoberRun()
    actions.startOctoberRun('boost')
    actions.advanceOctoberRun()
    assert.equal(read().octoberRun, 'cracked')
    assert.equal(read().menloProgress.completed.includes(5), false)

    actions.focusMenlo(null)
    actions.prepareOctoberTest()
    const { menloSpecimen, sealed, powered, broken, octoberPending, octoberRun } = read()
    assert.deepEqual([menloSpecimen, sealed, powered, broken, octoberPending, octoberRun], ['october', true, false, false, true, 'idle'])

    actions.focusMenlo('test')
    actions.setVoltage(150)
    actions.setPowered(true)
    actions.breakFilament()
    assert.equal(read().octoberRun, 'cracked')
    assert.equal(read().octoberPending, true)
    assert.equal(read().menloProgress.completed.includes(5), false)

    actions.startOctoberRun('baseline')
    actions.advanceOctoberRun()
    assert.equal(read().menloProgress.completed.includes(5), false)
    actions.startOctoberRun('boost')
    actions.advanceOctoberRun()
    actions.advanceOctoberRun()
    assert.deepEqual(read().menloProgress.completed, [1, 2, 3, 4, 5])
    assert.equal(read().octoberPending, false)
  } finally {
    actions.setView('gateway')
    actions.updateMenloProgress(originalProgress)
  }
})

test('the Menlo pump stops at roughing and high vacuum before warming or sealing', () => {
  const actions = useExplorer.getState()
  const read = () => useExplorer.getState()
  actions.setView('gateway')
  actions.enterEra('edison-1879')
  actions.focusMenlo('vacuum')
  actions.resetVacuum()
  try {
    actions.startVacuum()
    assert.equal(menloPumpStage(read().vacuumLevel, read().warmingVacuum).target, MENLO_ROUGH_AT)
    actions.setVacuumLevel(MENLO_ROUGH_AT)
    actions.stopVacuum()
    actions.warmVacuum()
    actions.sealTip()
    assert.deepEqual([read().vacuumRunning, read().sealed], [false, false])
    actions.startVacuum()
    assert.equal(menloPumpStage(read().vacuumLevel, read().warmingVacuum).target, MENLO_DEGAS_AT)
    actions.setVacuumLevel(MENLO_DEGAS_AT)
    actions.stopVacuum()
    actions.startVacuum()
    assert.equal(read().vacuumRunning, false)
    actions.warmVacuum()
    assert.equal(menloPumpStage(read().vacuumLevel, read().warmingVacuum).target, 1)
    actions.breakFilament()
    assert.equal(liveSim.oxidized, true)
    actions.resetFilament()
    actions.setVacuumLevel(1)
    actions.sealTip()
    assert.deepEqual([read().sealed, read().vacuumRunning, read().warmingVacuum], [true, false, false])
    actions.breakFilament()
    assert.equal(liveSim.oxidized, false)
  } finally {
    actions.setView('gateway')
  }
})

test('completing the Menlo lamp job fits a fresh, sealed and powered December lamp', () => {
  const actions = useExplorer.getState()
  actions.setView('gateway')
  actions.enterEra('edison-1879')
  actions.focusMenlo('test')
  actions.loadMenloSpecimen('october')
  actions.focusMenlo(null)
  actions.startVacuum()
  actions.setVacuumLevel(0.4)
  actions.setVoltage(150)
  actions.breakFilament()
  liveSim.stress = 1

  actions.startTransition('gateway')
  actions.completeMenloLamp()
  assert.equal(useExplorer.getState().powered, false)
  actions.completeTransition()

  actions.completeMenloLamp()
  const { menloSpecimen, filamentMaterial, sealed, vacuumLevel, vacuumRunning, powered, broken, voltage } = useExplorer.getState()
  assert.deepEqual([menloSpecimen, filamentMaterial], ['december', 'bristol-board'])
  assert.deepEqual([sealed, vacuumLevel, vacuumRunning], [true, 1, false])
  assert.deepEqual([powered, broken, voltage], [true, false, NOMINAL_VOLTAGE])
  assert.equal(liveSim.stress, 0)
  assert.equal(getActiveFilament(), filamentDef('bristol-board').spec)
  actions.setView('gateway')
})

test('1959 Quartzline halogen mode switches only when entered and unpowered', () => {
  const lab = useExplorer.getState()
  const read = () => useExplorer.getState()
  lab.setView('gateway')
  lab.enterEra('halogen')
  lab.setHalogenMode('baseline')
  assert.deepEqual([read().view, read().halogenMode, read().powered], ['halogen', 'iodine', false])

  lab.enterLab()
  // Switching fill while energized is blocked so the hot tube cannot swap mid-run
  lab.setPowered(true)
  lab.setHalogenMode('baseline')
  assert.equal(read().halogenMode, 'iodine')

  lab.setPowered(false)
  lab.setBulbBlackening(0.4)
  lab.setHalogenMode('baseline')
  assert.deepEqual([read().halogenMode, read().bulbBlackening], ['baseline', 0])

  lab.setView('gateway')
})
