import assert from 'node:assert/strict'
import { describe, test } from 'node:test'
import { nearWork } from '../campus/campus-position'
import { finishAction, nextAction } from '../edison/factory-work'
import { BUILDING_KEYS, INSPECT, SITE, START, UPPER, canWalkMenlo, doorPoint, floorHeight, menloWorkSpot, placeAt, routeMenlo, segmentWalk, walkStep } from './menlo-layout'
import { MENLO_SCENARIO } from './menlo-scenario'

describe('1879 campus', () => {
  test('site order and documented laboratory proportion', () => {
    assert.equal(SITE.lab.d / SITE.lab.w, 4)
    assert.ok(SITE.shop.z < SITE.glass.z)
    assert.ok(SITE.glass.z < SITE.lab.z)
    assert.ok(SITE.office.z > SITE.lab.z)
  })

  test('each door, stair, practice room and inspection point has a return route', () => {
    for (const target of [...BUILDING_KEYS.map((id) => doorPoint(id)), ...Object.values(INSPECT)]) {
      assert.equal(canWalkMenlo(target), true, JSON.stringify(target))
      for (const [from, to] of [[START, target], [target, START]]) {
        const route = routeMenlo(from, to)
        assert.deepEqual(route.at(-1), to, JSON.stringify([from, to]))
        assert.equal(route.every((point, i) => segmentWalk(i ? route[i - 1] : from, point)), true)
      }
    }
    assert.equal(placeAt(INSPECT.test), 'upperLab')
    assert.equal(placeAt(INSPECT.trials), 'trials')
    assert.equal(placeAt(INSPECT.library), 'library')
    assert.equal(floorHeight(INSPECT.library), UPPER)
  })

  test('walls, stair rails and furniture constrain walking and station reach', () => {
    assert.equal(segmentWalk({ x: 5, z: 1 }, { x: 2, z: 1 }), false)
    assert.equal(segmentWalk({ x: 2, z: 4.6 }, { x: 2, z: 3.5 }), false)
    assert.equal(walkStep({ x: -1.2, z: 10.6 }, { x: -2, z: 10.6 }), null)
    assert.equal(canWalkMenlo({ x: 2.04, z: -6.1, level: 1 }), false)
    assert.equal(nearWork({ ...INSPECT.test, level: 0 }, INSPECT.test), false)
  })

  test('every guided take, transfer and operation is reachable at the same scale as real walking', () => {
    const { initial, orders, names } = MENLO_SCENARIO
    let shift = initial
    let position = START
    let completed = 0
    for (let action = nextAction(shift, orders, names); action; action = nextAction(shift, orders, names)) {
      const spot = menloWorkSpot(action)
      const path = routeMenlo(position, spot)
      assert.deepEqual(path.at(-1), spot, action.label)
      assert.equal(path.every((point, i) => segmentWalk(i ? path[i - 1] : position, point)), true, action.label)
      assert.equal(nearWork(path.at(-1)!, spot), true)
      position = spot
      shift = finishAction(shift, action, orders)
      completed++
    }
    assert.equal(shift.index, orders.length)
    assert.equal(shift.inventory.lamp, 'testHolder')
    assert.ok(completed > orders.length)
  })
})
