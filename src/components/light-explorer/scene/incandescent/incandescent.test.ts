import assert from 'node:assert/strict'
import { test } from 'node:test'
import { LIGHT_ERAS } from '@/data/eras'
import {
  INCANDESCENT_BENCH_RATINGS,
  INCANDESCENT_MILESTONES,
  INCANDESCENT_PART_IDS,
  INCANDESCENT_PARTS,
  INCANDESCENT_SOURCES,
} from '@/data/incandescent-era'
import { SOURCE_MAP } from '@/data/sources'
import { WORKSHOPS } from '../../gateway/workshops'
import { finishAction, nextAction } from '../edison/factory-work'
import { INC_EVIDENCE, INC_TOUR } from './incandescent-evidence'
import {
  BUILDING_IDS,
  FOCUS_IDS,
  INC_FOCUSES,
  INC_START,
  incDoor,
  incRoomAt,
  incSegment,
  incWorkSpot,
  routeInc,
} from './incandescent-layout'
import { incandescentScenario } from './incandescent-scenario'
import { advanceIncandescent, coldIncandescent, incandescentMetrics, setIncandescentPower } from './incandescent-simulation'

test('1936 coiled-coil era is wired between 1913 and 1938 and every claim uses registered sources', () => {
  const index = LIGHT_ERAS.findIndex(({ id }) => id === 'incandescent-era')
  assert.deepEqual(LIGHT_ERAS.slice(index - 1, index + 2).map(({ year }) => year), [1913, 1936, 1938])
  assert.equal(LIGHT_ERAS[index].status, 'available')
  assert.equal(LIGHT_ERAS[index].visual, 'incandescent-era')
  assert.equal(WORKSHOPS['incandescent-era'].view, 'incandescent-era')

  assert.equal(INCANDESCENT_PART_IDS.length, 7)
  assert.deepEqual(INCANDESCENT_BENCH_RATINGS.map((r) => r.watts), [50, 60, 100])

  const claims = [...INCANDESCENT_MILESTONES, ...Object.values(INC_EVIDENCE).flat()]
  const partRefs = Object.values(INCANDESCENT_PARTS).flatMap((part) => part.slice(1))
  const tourRefs = INC_TOUR.flatMap((stop) => stop.sourceRefs)
  const refs = [...INCANDESCENT_SOURCES, ...claims.flatMap((c) => c.sourceRefs), ...partRefs, ...tourRefs]
  for (const ref of refs) assert.ok(SOURCE_MAP[ref], `missing source: ${ref}`)
  assert.equal(SOURCE_MAP['patent-us2049338a'], undefined)
  assert.equal(SOURCE_MAP['patent-us2145105a'], undefined)
})

test('all four 1936 buildings, doors, and focus stands connect cleanly without crossing walls', () => {
  const destinations = [
    INC_START,
    ...BUILDING_IDS.map((id) => incDoor(id)),
    ...FOCUS_IDS.map((id) => INC_FOCUSES[id].stand),
  ]
  assert.deepEqual(BUILDING_IDS, ['shop', 'glass', 'assembly', 'lab'])
  for (const id of BUILDING_IDS) assert.equal(incRoomAt(incDoor(id)), id)
  for (const id of FOCUS_IDS) assert.equal(incRoomAt(INC_FOCUSES[id].stand), INC_FOCUSES[id].room)

  for (const from of destinations) {
    for (const to of destinations) {
      const route = routeInc(from, to)
      assert.deepEqual(route.at(-1), to)
      assert.ok(route.every((point, i) => incSegment(route[i - 1] ?? from, point)))
    }
  }
})

test('1936 4-wing lamp manufacturing shift visits all wings and finishes at the photometry socket', () => {
  const scenario = incandescentScenario()
  let shift = scenario.initial
  let player = INC_START
  const visitedRooms = new Set<string>()
  const effects: string[] = []
  for (let i = 0; i < scenario.orders.length * 2 && shift.index < scenario.orders.length; i++) {
    const action = nextAction(shift, scenario.orders, scenario.names)
    assert.ok(action)
    const next = incWorkSpot(action)
    assert.deepEqual(routeInc(player, next).at(-1), next, action.label)
    visitedRooms.add(incRoomAt(next))
    if (action.effect) effects.push(action.effect)
    shift = finishAction(shift, action, scenario.orders)
    player = next
  }
  assert.equal(shift.index, scenario.orders.length)
  assert.deepEqual([...visitedRooms].sort(), ['assembly', 'glass', 'lab', 'shop'])
  assert.deepEqual(shift.inventory, { lamp: 'incTestHolder' })
  assert.deepEqual(effects, ['wind', 'rewind', 'sinter', 'etch', 'coat', 'press', 'mount', 'seal', 'solder', 'light'])
})

test('1936 photometry model gives double-coil gain over single-coil at steady argon fill', () => {
  let single = setIncandescentPower(coldIncandescent('coiled', 60), true)
  let dbl = setIncandescentPower(coldIncandescent('double-coil', 60), true)
  for (let i = 0; i < 40; i++) {
    single = advanceIncandescent(single, 0.1)
    dbl = advanceIncandescent(dbl, 0.1)
  }
  const singleMetrics = incandescentMetrics(single)
  const doubleMetrics = incandescentMetrics(dbl)
  assert.equal(singleMetrics.canRecord, true)
  assert.equal(doubleMetrics.canRecord, true)
  assert.ok(doubleMetrics.efficacyPct > singleMetrics.efficacyPct)
})
