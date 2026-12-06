import assert from 'node:assert/strict'
import { test } from 'node:test'
import { SEPTEMBER_OXIDES, TRIAL_CANDIDATES } from '../../../../data/trial-candidates'
import { getSources } from '../../../../data/sources'
import { branchCircuit } from '../../../../lib/menlo-circuit'
import { menloChapterUnlocked, menloMaterialLock } from '../../../../lib/menlo-progress'
import { finishAction, NEW_SHIFT, nextAction, openActions, type Order, type Shift } from '../edison/factory-work'
import { CARBON_TEST_DEFLECTION, MENLO_MISSIONS, MUFFLE_WEIGHTS, menloMission, menloScenario, muffleOutcome, nextMenloChapter, shuntEffect } from './menlo-campaign'
import { LAMP_RECORDS, menloRegisterSearch } from './menlo-evidence'
import { START, canWalkMenlo, menloWorkSpot, routeMenlo, segmentWalk } from './menlo-layout'

function perform(shift: Shift, orders: Order[], label: string) {
  const action = openActions(shift, orders).find((candidate) => candidate.label === label)
  assert.ok(action, `Missing work action: ${label}`)
  return finishAction(shift, action, orders, true)
}

test('all guided and open recipes have reachable tasks and finish when allowed tasks are taken out of order', () => {
  const missions = [...MENLO_MISSIONS, menloMission(3, 'staged', 'Chromium oxide'), ...(['rapid', 'paper-core', 'clay'] as const).map((method) => menloMission(4, method))]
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

test('Chapter 4 uses separate stock for the spiral and straight-carbon routes', () => {
  const staged = menloMission(4, 'staged')
  const rapid = menloMission(4, 'rapid')
  const spiral = menloMission(4, 'paper-core')
  let shift = perform(staged.initial, staged.orders, 'Form and attach the straight carbon specimen')
  for (const label of ['Pick up straight carbon test specimen', 'Load the straight carbon specimen']) {
    shift = perform(shift, staged.orders, label)
  }
  assert.equal(perform(rapid.initial, rapid.orders, 'Form and attach the straight carbon specimen').inventory.straightCarbon, 'menloFilamentPrep')
  assert.match(rapid.result, /straight carbon specimen/)
  let spiralShift = perform(spiral.initial, spiral.orders, 'Roll and wind the lampblack spiral')
  for (const label of ['Pick up tar and lampblack spiral', 'Load the tar and lampblack spiral']) {
    spiralShift = perform(spiralShift, spiral.orders, label)
  }
  assert.deepEqual(openActions(spiralShift, spiral.orders).map(({ label }) => label), ['Bake on a paper core'])
  for (const label of ['Hold at 165°F', 'Hold at 220°F', 'Hold at 320°F', 'Finish heating over a flame']) {
    const actions = openActions(shift, staged.orders).filter(({ slot }) => slot === 'carbonOven')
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
  const scenario = menloScenario(menloMission(3, 'staged', 'Chromium oxide'), 'Chromium oxide')
  assert.ok(openActions(scenario.initial, scenario.orders, scenario.names).every(({ part }) => part !== 'oxidePaste'))
  const issued = perform(scenario.initial, scenario.orders, 'Issue the chromium oxide charge')
  assert.equal(openActions(issued, scenario.orders, scenario.names).find(({ part }) => part === 'oxidePaste')?.label, 'Pick up chromium oxide charge')
  const magnesia = menloMission(3, 'staged', 'Magnesia')
  assert.equal(perform(magnesia.initial, magnesia.orders, 'Mix magnesia with finely divided iridium').inventory.oxidePaste, 'menloFilamentPrep')
})

test('the shunt setting changes the outcome as voltage rises', () => {
  assert.equal(shuntEffect(76, 85), 'regulator')
  assert.equal(shuntEffect(76, 135), 'shunt-melt')
  assert.equal(shuntEffect(30, 135), 'chatter')
  assert.equal(shuntEffect(52, 135), 'regulator')
})

test('December requires the weighted bake and both pump stages before sealing', () => {
  assert.deepEqual([muffleOutcome(null), ...MUFFLE_WEIGHTS.map(muffleOutcome)], ['empty', 'warped', 'sound', 'sound', 'sound'])
  const { orders } = menloMission(6, 'staged')
  const rough = orders.findIndex((order) => order.kind === 'work' && order.effect === 'pump')
  const exhaust = orders.findIndex((order) => order.kind === 'work' && order.effect === 'mercury')
  const degas = orders.findIndex((order) => order.kind === 'work' && order.effect === 'dry')
  assert.deepEqual(orders[exhaust].after, [rough])
  assert.deepEqual(orders[degas].after, [exhaust])
  assert.deepEqual(orders.find((order) => order.kind === 'work' && order.effect === 'seal')?.after, [degas])
  const bake = orders.findIndex((order) => order.kind === 'work' && order.output?.carbon === 'carbonOven')
  assert.ok(orders.find((order) => order.kind === 'move' && order.part === 'carbon')?.after?.includes(bake))
})

test('the December campaign issues the screw clamps and prepares the test leads from wire', () => {
  const { initial, orders } = menloMission(6, 'staged')
  assert.equal(initial.inventory.clampA, 'clampA')
  assert.equal(initial.inventory.clampB, 'clampB')
  assert.equal(initial.inventory.copperA, undefined)
  assert.equal(NEW_SHIFT.inventory.copperA, 'copperA')
  assert.ok(orders.every((order) => order.kind !== 'work' || order.slot !== 'shopVise'))
  const shift = perform(initial, orders, 'Cut and loop the copper test leads')
  assert.equal(shift.inventory.copperWire, undefined)
  assert.equal(shift.inventory.copperA, 'copperA')
  assert.equal(shift.inventory.copperB, 'copperB')
})

test('each campaign makes its source-linked parts from issued materials before they can be picked up', () => {
  for (const mission of MENLO_MISSIONS) {
    const { initial, orders } = mission
    const preparation = orders.filter((order) => order.kind === 'work' && order.phase === 'Prepare stock')
    assert.ok(preparation.length > 0)
    for (const order of preparation) {
      assert.ok(order.kind === 'work' && order.source && getSources([order.source]).length === 1)
      assert.ok(order.remove?.every((part) => initial.inventory[part]))
      const produced = perform(initial, orders, order.label)
      assert.ok(order.remove?.every((part) => produced.inventory[part] === undefined))
      for (const [part, slot] of Object.entries(order.output ?? {})) {
        const key = part as keyof Shift['inventory']
        assert.equal(initial.inventory[key], undefined, part)
        assert.equal(produced.inventory[key], slot, part)
      }
    }
  }
  assert.equal(nextAction(MENLO_MISSIONS[0].initial, MENLO_MISSIONS[0].orders)?.label, 'Wind the platinum spiral')
})

test('the October workshop carbonizes the straight thread with its wires attached', () => {
  const { initial, orders } = menloMission(5, 'staged')
  let shift = perform(initial, orders, 'Take a length of Coats cotton thread')
  for (const part of ['cottonThread', 'platinumA', 'platinumB']) {
    assert.ok(openActions(shift, orders).every(({ effect }) => effect !== 'bake'))
    for (const verb of ['take', 'place']) {
      const action = openActions(shift, orders).find((candidate) => candidate.part === part && candidate.verb === verb)
      assert.ok(action)
      shift = finishAction(shift, action, orders, true)
    }
  }
  const bake = openActions(shift, orders).find(({ effect }) => effect === 'bake')
  assert.ok(bake)
  shift = finishAction(shift, bake, orders, true)
  assert.equal(shift.inventory.carbonizedThread, 'carbonOven')
  for (const part of ['cottonThread', 'platinumA', 'platinumB'] as const) assert.equal(shift.inventory[part], undefined)
})

test('register search keeps dated readings and specimens distinct', () => {
  const search = (query: string) => LAMP_RECORDS.filter((record) => menloRegisterSearch(query)(`${record.date} ${record.specimen} ${record.result}`))
  assert.deepEqual(search('oct 21 43°').map(({ specimen }) => specimen), ['Straight-carbon specimen'])
  assert.deepEqual(search('113 Ω October 22').map(({ specimen }) => specimen), ['Straight Coats cotton thread'])
  assert.deepEqual(search('Bohm december 6').map(({ specimen }) => specimen), ['Thinner inside glass · Lamps 137–140'])
  assert.deepEqual(search('2 december 50 clamps').map(({ specimen }) => specimen), ['Electric-light clamps'])
  assert.ok(LAMP_RECORDS.every(({ refs }) => refs.length && getSources([...refs]).length === refs.length))
})
