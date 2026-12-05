import assert from 'node:assert/strict'
import { test } from 'node:test'
import { SEPTEMBER_OXIDES, TRIAL_CANDIDATES } from '../../../../data/trial-candidates'
import { getSources } from '../../../../data/sources'
import { branchCircuit } from '../../../../lib/menlo-circuit'
import { menloChapterUnlocked, menloMaterialLock } from '../../../../lib/menlo-progress'
import { finishAction, nextAction, openActions } from '../edison/factory-work'
import { CARBON_TEST_DEFLECTION, DECEMBER_BAKE, DECEMBER_SPRENGEL, DECEMBER_THIN_GLASS, MENLO_MISSIONS, MUFFLE_WEIGHTS, menloMission, menloScenario, muffleOutcome, nextMenloChapter, shuntEffect } from './menlo-campaign'
import { START, canWalkMenlo, menloWorkSpot, routeMenlo, segmentWalk } from './menlo-layout'

test('all guided and open recipes have reachable tasks and finish when allowed tasks are taken out of order', () => {
  const missions = [...MENLO_MISSIONS, ...(['rapid', 'paper-core', 'clay'] as const).map((method) => menloMission(4, method))]
  for (const mission of missions) {
    const open = mission.id !== 1
    let shift = mission.initial
    let position = START
    let steps = 0
    while (shift.index < mission.orders.length) {
      assert.ok(++steps <= mission.orders.length * 2)
      const action = open ? openActions(shift, mission.orders).at(-1) : nextAction(shift, mission.orders)
      assert.ok(action, `Chapter ${mission.id} stalled at ${shift.index}`)
      const spot = menloWorkSpot(action)
      assert.ok(canWalkMenlo(spot), action.label)
      const route = routeMenlo(position, spot)
      assert.deepEqual(route.at(-1), spot, action.label)
      assert.ok(route.every((point, i) => segmentWalk(i ? route[i - 1] : position, point)), action.label)
      position = spot
      shift = finishAction(shift, action, mission.orders, open)
      assert.equal(finishAction(shift, action, mission.orders, open), shift)
    }
    if (mission.id === 6) {
      assert.equal(shift.inventory.lamp, 'testHolder')
      assert.equal(shift.inventory.cord, 'testCord')
    }
  }
})

test('October completion unlocks the December lamp and later materials follow the whole campaign', () => {
  const progress = { completed: [1, 2, 3, 4], sandbox: false, unforgiving: false }
  assert.equal(nextMenloChapter(progress), 5)
  assert.equal(menloChapterUnlocked(progress, 5), true)
  assert.equal(menloChapterUnlocked(progress, 6), false)
  assert.ok(menloMaterialLock(progress, 'bristol-board'))
  progress.completed.push(5)
  assert.equal(nextMenloChapter(progress), 6)
  assert.equal(menloMaterialLock(progress, 'bristol-board'), '')
  assert.ok(menloMaterialLock(progress, 'bamboo-splint'))
  progress.completed.push(6)
  assert.equal(nextMenloChapter(progress), undefined)
  assert.equal(menloMaterialLock(progress, 'bamboo-splint'), '')
  assert.equal(menloMaterialLock(progress, 'tungsten'), '')
  assert.equal(menloChapterUnlocked({ ...progress, completed: [], sandbox: true }, 6), true)
  assert.equal(nextMenloChapter({ ...progress, completed: [4], sandbox: true }, 4), 5)
})

test('Chapter 4 lets the charged tube take either route and holds the recorded test until after heating and evacuation', () => {
  const staged = menloMission(4, 'staged')
  const rapid = menloMission(4, 'rapid')
  let shift = staged.initial
  for (const label of ['Pick up tar and lampblack spiral', 'Load the tar and lampblack spiral']) {
    const action = openActions(shift, staged.orders)[0]
    assert.equal(action.label, label)
    shift = finishAction(shift, action, staged.orders, true)
  }
  assert.deepEqual(openActions(shift, rapid.orders).map(({ label }) => label), ['Heat the spiral rapidly'])
  for (const label of ['Hold at 165°F', 'Hold at 220°F', 'Hold at 320°F', 'Finish heating over a flame']) {
    const actions = openActions(shift, staged.orders)
    assert.deepEqual(actions.map((action) => action.label), [label])
    shift = finishAction(shift, actions[0], staged.orders, true)
  }
  assert.equal(shift.inventory.prototype, 'carbonOven')
  assert.equal(CARBON_TEST_DEFLECTION, 43)
  assert.match(staged.result, /nine Condit & Hanson cells/)
  const testLamp = staged.orders.at(-1)
  assert.ok(testLamp?.kind === 'work' && testLamp.effect === 'light')
  const moveToTest = staged.orders[testLamp.after![0]]
  assert.ok(moveToTest.kind === 'move' && moveToTest.destination === 'testHolder')
  const seal = staged.orders[moveToTest.after![0]]
  assert.ok(seal.kind === 'work' && seal.effect === 'seal')
  const pump = staged.orders[seal.after![0]]
  assert.ok(pump.kind === 'work' && pump.effect === 'pump')
})

test('the screening catalogue includes the twenty October 27 entries under distinct IDs', () => {
  assert.equal(new Set(TRIAL_CANDIDATES.map(({ id }) => id)).size, TRIAL_CANDIDATES.length)
  assert.equal(TRIAL_CANDIDATES.filter(({ year }) => year === '27 Oct 1879').length, 20)
  assert.equal(TRIAL_CANDIDATES.find(({ id }) => id === 'cedar-splint')?.short, 'Red cedar shavings')
})

test('an open switch stops the series string and only its own parallel branch', () => {
  assert.deepEqual(branchCircuit('series', [true, false, true], 120, 120), { lamps: [0, 0, 0], total: 0, watts: 0 })
  assert.deepEqual(branchCircuit('parallel', [true, false, true], 120, 120), { lamps: [1, 0, 1], total: 2, watts: 240 })
  assert.equal(branchCircuit('series', [true, true, true], 120, 120).total, 1 / 3)
})

test('September screening uses the same seven source-linked coats in both entries', () => {
  const oxides = TRIAL_CANDIDATES.filter(({ profile }) => profile === 'oxide')
  assert.deepEqual(oxides.map(({ id }) => id), SEPTEMBER_OXIDES.map(({ id }) => id))
  assert.ok(oxides.every(({ benchmarkNote, sourceRefs }) => /No historical burn time/.test(benchmarkNote) && getSources(sourceRefs).length === 2))
  const scenario = menloScenario(menloMission(3, 'staged'), 'Chromium oxide')
  assert.equal(openActions(scenario.initial, scenario.orders, scenario.names).find(({ part }) => part === 'oxidePaste')?.label, 'Pick up chromium oxide charge')
})

test('the shunt setting changes the outcome as voltage rises', () => {
  assert.equal(shuntEffect(76, 85), 'regulator')
  assert.equal(shuntEffect(76, 135), 'shunt-melt')
  assert.equal(shuntEffect(30, 135), 'chatter')
  assert.equal(shuntEffect(52, 135), 'regulator')
})

test('December requires the weighted bake, thin glass and both pump stages before sealing', () => {
  assert.deepEqual([muffleOutcome(null), ...MUFFLE_WEIGHTS.map(muffleOutcome)], ['empty', 'warped', 'sound', 'sound', 'sound'])
  const { orders } = menloMission(6, 'staged')
  assert.deepEqual(orders[15].after, [10, 11, 12, 13, 14])
  const bake = orders[DECEMBER_BAKE]
  assert.ok(bake.kind === 'work' && bake.output?.carbon === 'carbonOven')
  assert.deepEqual(orders[10].after, [DECEMBER_THIN_GLASS])
  assert.deepEqual(orders[DECEMBER_SPRENGEL].after, [17])
  assert.deepEqual(orders[28].after, [DECEMBER_SPRENGEL])
  assert.deepEqual(orders[18].after, [28])
})
