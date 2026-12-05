import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  CFL_ADOPTION_BARRIERS,
  CFL_DESIGN_PATHS,
  CFL_MILESTONES,
  CFL_PART_IDS,
  CFL_PARTS,
  CFL_SL18_VARIANTS,
  CFL_SOURCES,
} from '@/data/cfl-era'
import { LIGHT_ERAS } from '@/data/eras'
import { SOURCE_MAP } from '@/data/sources'
import { WORKSHOPS } from '../../gateway/workshops'
import { finishAction, nextAction } from '../edison/factory-work'
import { CFL_EVIDENCE, CFL_TOUR } from './cfl-evidence'
import {
  BUILDING_IDS,
  CFL_FOCUSES,
  CFL_START,
  FOCUS_IDS,
  cflDoor,
  cflRoomAt,
  cflSegment,
  cflWorkSpot,
  routeCfl,
} from './cfl-layout'
import { cflScenario } from './cfl-scenario'
import {
  CFL_IGNITION_S,
  CFL_WARMUP_S,
  advanceCfl,
  cflOutput,
  cflStage,
  coldCfl,
  evaluateCflFit,
  setCflPower,
} from './cfl-simulation'

test('CFL is playable at 1980 between HID and LED and every claim uses registered sources', () => {
  const index = LIGHT_ERAS.findIndex(({ id }) => id === 'cfl-era')
  assert.deepEqual(LIGHT_ERAS.slice(index - 1, index + 2).map(({ year }) => year), [1962, 1980, 2000])
  assert.equal(LIGHT_ERAS[index].status, 'available')
  assert.equal(LIGHT_ERAS[index].visual, 'cfl')
  assert.equal(WORKSHOPS.cfl.view, 'cfl')

  assert.equal(CFL_PART_IDS.length, 10)
  const claims = [...CFL_MILESTONES, ...CFL_ADOPTION_BARRIERS, ...Object.values(CFL_EVIDENCE).flat()]
  const partRefs = Object.values(CFL_PARTS).flatMap((part) => part.slice(1))
  const variantRefs = Object.values(CFL_SL18_VARIANTS).flatMap((v) => [...v.sourceRefs])
  const pathRefs = CFL_DESIGN_PATHS.flatMap((p) => [...p.sourceRefs])
  const tourRefs = CFL_TOUR.flatMap((t) => t.sourceRefs)
  const refs = [...CFL_SOURCES, ...claims.flatMap((c) => c.sourceRefs), ...partRefs, ...variantRefs, ...pathRefs, ...tourRefs]
  for (const ref of refs) assert.ok(SOURCE_MAP[ref], `missing source: ${ref}`)
})

test('Terneuzen doors and all stations connect without crossing walls or benches', () => {
  const destinations = [
    CFL_START,
    ...BUILDING_IDS.map((id) => cflDoor(id)),
    ...FOCUS_IDS.map((id) => CFL_FOCUSES[id].stand),
  ]
  for (const id of BUILDING_IDS) assert.equal(cflRoomAt(cflDoor(id)), id)
  for (const id of FOCUS_IDS) assert.equal(cflRoomAt(CFL_FOCUSES[id].stand), CFL_FOCUSES[id].room)

  for (const from of destinations) {
    for (const to of destinations) {
      const route = routeCfl(from, to)
      assert.deepEqual(route.at(-1), to)
      assert.ok(route.every((point, i) => cflSegment(route[i - 1] ?? from, point)))
    }
  }
})

test('SL-18 assembly job routes cleanly to the test holder and closes the 240 V switch', () => {
  const scenario = cflScenario()
  let shift = scenario.initial
  let player = CFL_START
  const effects: string[] = []
  const actions: string[] = []
  for (let i = 0; i < scenario.orders.length * 2 && shift.index < scenario.orders.length; i++) {
    const action = nextAction(shift, scenario.orders, scenario.names)
    assert.ok(action)
    const next = cflWorkSpot(action)
    assert.deepEqual(routeCfl(player, next).at(-1), next, action.label)
    actions.push(action.label)
    if (action.effect) effects.push(action.effect)
    shift = finishAction(shift, action, scenario.orders)
    player = next
  }
  assert.equal(shift.index, scenario.orders.length)
  assert.deepEqual(shift.inventory, { lamp: 'cflTestHolder' })
  assert.deepEqual(effects, ['coat', 'fit', 'seal', 'solder', 'light'])
  assert.equal(actions.at(-1), 'Close the 240 V test switch')
})

test('SL-18 simulation preheats under 2 s, warms up smoothly, and checks 520 g household holder fit', () => {
  const cold = coldCfl()
  assert.equal(cflStage(cold), 'Off')
  assert.equal(cflOutput(cold), 0)

  const preheating = advanceCfl(setCflPower(cold, true), 0.5)
  assert.equal(preheating.starterPhase, 'preheat')
  assert.equal(cflStage(preheating), 'Starter preheat (<2 s claim)')

  const ignited = advanceCfl(preheating, CFL_IGNITION_S)
  assert.equal(ignited.starterPhase, 'ignited')
  assert.equal(cflStage(ignited), 'Simulated run-up')
  assert.ok(cflOutput(ignited) > 0.25 && cflOutput(ignited) < 0.6)

  const steady = advanceCfl(ignited, CFL_WARMUP_S)
  assert.equal(cflStage(steady), 'Steady discharge')
  assert.equal(cflOutput(steady), 1)

  assert.equal(evaluateCflFit('enclosed-shade').fits, false)
  assert.equal(evaluateCflFit('enclosed-shade').clearsSize, false)
  assert.equal(evaluateCflFit('light-pendant').fits, false)
  assert.equal(evaluateCflFit('light-pendant').supportsWeight, false)
  assert.equal(evaluateCflFit('reinforced-table').fits, true)
})
