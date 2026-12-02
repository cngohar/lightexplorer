import assert from 'node:assert/strict'
import { test } from 'node:test'
import { CAMPUS_SCENARIOS } from './campus-scenarios'
import { START, canWalk, routeBetween, type CampusPoint } from './campus-layout'
import { workSpot } from './campus-work'
import { finishAction, nextAction, SLOTS, type Effect } from './factory-work'

const gasProcesses: Effect[] = ['wind', 'mount', 'dry', 'fill', 'seal', 'solder', 'light']
const processesByEra = {
  tungsten: ['mix', 'press', 'bake', 'sinter', 'mount', 'pump', 'seal', 'solder', 'light'],
  langmuir: gasProcesses,
  'incandescent-era': ['wind', 'rewind', ...gasProcesses.slice(1)],
  fluorescent: ['coat', 'bake', 'mount', 'dry', 'mercury', 'fill', 'seal', 'solder', 'preheat', 'light'],
  halogen: ['wind', 'mount', 'dry', 'dose', 'fill', 'seal', 'solder', 'light'],
}

for (const era of ['tungsten', 'langmuir', 'incandescent-era', 'fluorescent', 'halogen'] as const) {
  const scenario = CAMPUS_SCENARIOS[era]
  test(scenario.place + ' job supports every transfer, room crossing, and process', () => {
    let shift = scenario.initial
    let previous: CampusPoint = START
    const visited = new Set<string>()
    const effects: Effect[] = []
    while (shift.index < scenario.orders.length) {
      const action = nextAction(shift, scenario.orders, scenario.names)
      assert.ok(action, 'missing action for order ' + shift.index)
      const spot = workSpot(action, scenario.stations)
      for (const point of routeBetween(previous, spot, scenario.upstairs)) {
        const samples = Math.max(1, Math.ceil(Math.hypot(point.x - previous.x, point.z - previous.z) / 0.08))
        for (let i = 0; i <= samples; i++) {
          assert.ok(canWalk({
            x: previous.x + (point.x - previous.x) * i / samples,
            z: previous.z + (point.z - previous.z) * i / samples,
          }, scenario.upstairs), action.label)
        }
        previous = point
      }
      visited.add(scenario.stations[SLOTS[action.slot].station].building)
      const updated = finishAction(shift, action, scenario.orders)
      assert.notEqual(updated, shift)
      assert.equal(finishAction(updated, action, scenario.orders), updated)
      if (action.verb === 'take') assert.equal(updated.held, action.part)
      else assert.equal(updated.held, null)
      if (action.effect) effects.push(action.effect)
      if (action.effect === 'rewind') {
        assert.equal(shift.inventory.coil, 'die')
        assert.equal(updated.inventory.coil, undefined)
        assert.equal(updated.inventory.doubleCoil, 'die')
      }
      if (action.effect === 'coat') {
        assert.equal(updated.inventory.fluorescentBlank, undefined)
        assert.equal(updated.inventory.fluorescentPhosphor, undefined)
        assert.equal(updated.inventory.fluorescentWet, 'blower')
      }
      shift = updated
    }

    assert.deepEqual([...visited].sort(), ['glass', 'lab', 'shop'])
    assert.equal(shift.inventory.lamp, era === 'tungsten' || era === 'fluorescent' || era === 'halogen' ? 'testHolder' : 'testHanging')
    assert.equal(shift.inventory.base, undefined)
    if (era === 'fluorescent' || era === 'halogen') {
      assert.deepEqual(shift.inventory, { lamp: 'testHolder' })
      assert.ok(scenario.sources.length >= 5)
    }
    assert.equal(nextAction(shift, scenario.orders, scenario.names), undefined)
    const processes = effects.filter((effect) => effect !== 'heat')
    assert.deepEqual(processes, processesByEra[era])
  })
}
