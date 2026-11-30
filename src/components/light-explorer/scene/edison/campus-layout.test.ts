import assert from 'node:assert/strict'
import { test } from 'node:test'
import { BUILDING_IDS, BUILDINGS, DOOR_Z, START, TOP_STEP, UPPER_FLOOR, areaAt, canWalk, entrance, floorAt, indoorPoint, routeBetween, yardPoint, type CampusPoint } from './campus-layout'
import { FREE_LAB_SPOT, tongsAction, workSpot } from './campus-work'
import { NEW_SHIFT, finishAction, nextAction } from './factory-work'

function checkRoute(from: CampusPoint, to: CampusPoint) {
  let previous = from
  for (const waypoint of routeBetween(from, to)) {
    for (let i = 0; i <= 64; i++) {
      const t = i / 64
      const point = { x: previous.x + (waypoint.x - previous.x) * t, z: previous.z + (waypoint.z - previous.z) * t }
      if (!canWalk(point)) assert.fail(JSON.stringify({ from, to, previous, waypoint, point }))
    }
    previous = waypoint
  }
  assert.deepEqual(previous, to)
}

test('doors and stairs connect all station routes through the yard', () => {
  const targets = [START, FREE_LAB_SPOT, yardPoint(-20, 6.5), yardPoint(20, 6.5)]
  for (const building of BUILDING_IDS) {
    const { x, z } = BUILDINGS[building]
    targets.push(entrance(building), indoorPoint(building, x, z + 5.47),
      indoorPoint(building, x + 2, z + TOP_STEP - 0.015), yardPoint(x - 1.35, z + DOOR_Z + 0.52))
  }
  targets.push(workSpot(tongsAction('shopTongs', true)), workSpot(tongsAction('glassTongs', false)))
  let shift = NEW_SHIFT
  for (let action = nextAction(shift); action; action = nextAction(shift)) {
    targets.push(workSpot(action))
    shift = finishAction(shift, action)
  }
  for (const from of targets) {
    for (const to of targets) checkRoute(from, to)
  }
  assert.equal(areaAt(FREE_LAB_SPOT), 'lab')
  assert.equal(floorAt(FREE_LAB_SPOT), UPPER_FLOOR)
  assert.ok(!canWalk({ x: entrance('lab').x + 2, z: 4 }))
})
