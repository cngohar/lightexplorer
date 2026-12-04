import assert from 'node:assert/strict'
import { test } from 'node:test'
import { TRIAL_CANDIDATES } from '../../../../data/trial-candidates'
import { branchCircuit } from '../../../../lib/menlo-circuit'
import { menloChapterUnlocked, menloMaterialLock } from '../../../../lib/menlo-progress'
import { finishAction, nextAction, openActions } from '../edison/factory-work'
import { MENLO_MISSIONS, menloMission } from './menlo-campaign'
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
  assert.equal(menloChapterUnlocked(progress, 5), true)
  assert.equal(menloChapterUnlocked(progress, 6), false)
  assert.ok(menloMaterialLock(progress, 'bristol-board'))
  progress.completed.push(5)
  assert.equal(menloMaterialLock(progress, 'bristol-board'), '')
  assert.ok(menloMaterialLock(progress, 'bamboo-splint'))
  progress.completed.push(6)
  assert.equal(menloMaterialLock(progress, 'bamboo-splint'), '')
  assert.equal(menloMaterialLock(progress, 'tungsten'), '')
  assert.equal(menloChapterUnlocked({ ...progress, completed: [], sandbox: true }, 6), true)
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
