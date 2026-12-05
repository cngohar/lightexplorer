import assert from 'node:assert/strict'
import { test } from 'node:test'
import { LIGHT_ERAS } from '@/data/eras'
import { HID_MILESTONES, HID_PARTS, HID_SOURCES } from '@/data/hid-era'
import { SOURCE_MAP } from '@/data/sources'
import { WORKSHOPS } from '../../gateway/workshops'
import { finishAction, nextAction } from '../edison/factory-work'
import { HID_EVIDENCE } from './hid-evidence'
import {
  advanceComparison, advanceManifold, checkFault, coldComparison, coldFault, compareReading, diagnoseFault,
  HID_CHECKS, hidTargetLight, readHidNotebook, switchComparison, switchFault, VENTED_MANIFOLD,
} from './hid-experiments'
import { BUILDING_IDS, FOCUS_IDS, HID_FOCUSES, HID_START, hidDoor, hidRoomAt, hidSegment, hidWorkSpot, routeHid } from './hid-layout'
import { hidScenario } from './hid-scenario'
import { advanceHid, coldHid, HID_MODEL, hidDetectorDetent, hidFloodTarget, hidIlluminance, hidOutput, hidSpectrum, hidStage, restrikeWait, setHidPower, startHidTrial } from './hid-simulation'

test('HID is playable between Quartzline and CFL and its claims use registered sources', () => {
  const index = LIGHT_ERAS.findIndex(({ id }) => id === 'hid-era')
  assert.deepEqual(LIGHT_ERAS.slice(index - 1, index + 2).map(({ year }) => year), [1959, 1962, 1980])
  assert.equal(LIGHT_ERAS[index].status, 'available')
  assert.equal(WORKSHOPS.hid.view, 'hid')
  const claims = [...HID_MILESTONES, ...Object.values(HID_EVIDENCE).flat()]
  const parts = Object.values(HID_PARTS).flatMap(Object.values)
  const refs = [...HID_SOURCES, ...claims.flatMap(({ sourceRefs }) => sourceRefs), ...parts.flatMap((part) => part.slice(1))]
  for (const ref of refs) assert.ok(SOURCE_MAP[ref], ref)
})

test('Nela Park doors and inspections connect without crossing walls or the pool', () => {
  const destinations = [HID_START, ...BUILDING_IDS.map((id) => hidDoor(id)), ...FOCUS_IDS.map((id) => HID_FOCUSES[id].stand)]
  for (const id of BUILDING_IDS) assert.equal(hidRoomAt(hidDoor(id)), id)
  for (const id of FOCUS_IDS) assert.equal(hidRoomAt(HID_FOCUSES[id].stand), HID_FOCUSES[id].room)
  assert.equal(hidSegment({ x: -6, z: 0 }, { x: 6, z: 0 }), false)
  for (const from of destinations) for (const to of destinations) {
    const route = routeHid(from, to)
    assert.deepEqual(route.at(-1), to)
    assert.ok(route.every((point, i) => hidSegment(route[i - 1] ?? from, point)))
  }
  const from = HID_FOCUSES.endurance.stand
  const route = routeHid(from, HID_FOCUSES.research.stand)
  const length = route.reduce((total, point, i) => {
    const previous = route[i - 1] ?? from
    return total + Math.hypot(point.x - previous.x, point.z - previous.z)
  }, 0)
  assert.ok(length < 55, 'The off-site route should avoid circling the north building')
})

test('both HID build jobs reach the ballast switch and leave a fitted lamp in the test bay', () => {
  for (const lamp of ['mh', 'hps'] as const) {
    const scenario = hidScenario(lamp)
    let shift = scenario.initial
    let player = HID_START
    const actions: string[] = []
    const effects: string[] = []
    for (let i = 0; i < scenario.orders.length * 2 && shift.index < scenario.orders.length; i++) {
      const action = nextAction(shift, scenario.orders, scenario.names)
      assert.ok(action)
      const next = hidWorkSpot(action)
      assert.deepEqual(routeHid(player, next).at(-1), next, action.label)
      actions.push(action.label)
      if (action.effect) effects.push(action.effect)
      shift = finishAction(shift, action, scenario.orders)
      player = next
    }
    assert.equal(shift.index, scenario.orders.length)
    assert.deepEqual(shift.inventory, { lamp: 'hidTestHolder' })
    assert.equal(scenario.orders.length, lamp === 'hps' ? 17 : 16)
    assert.deepEqual(effects, ['fit', 'pump', 'dose', 'fill', 'seal', 'mount', 'seal', ...(lamp === 'hps' ? ['pump'] : []), 'solder', 'fit', 'light'])
    assert.equal(actions.at(-1), 'Close the ballast circuit')
  }
})

test('a timed outage re-closes the common circuit and records only the delay after power returns', () => {
  for (const lamp of ['mh', 'hps'] as const) {
    const lit = advanceHid(setHidPower(coldHid(lamp), true), HID_MODEL[lamp].warm)
    const trial = startHidTrial(lit, 1)
    assert.equal(hidStage(trial), 'Timed outage')
    const open = advanceHid(trial, 0.5)
    assert.equal(open.power, false)
    assert.equal(hidOutput(open), 0)
    const pending = advanceHid(open, 0.5)
    assert.equal(hidStage(pending), 'Hot restrike')
    const wait = restrikeWait(lit)
    const reset = advanceHid(trial, wait + 1)
    assert.ok(reset.arc)
    assert.ok(Math.abs((reset.trial?.restart ?? 0) - (wait - 1)) < 1e-9)
    const long = advanceHid(startHidTrial(lit, 15), 15)
    assert.equal(long.trial?.restart, 0)
    assert.equal(hidStage(long), 'Starting gas')
    const cancelled = advanceHid(setHidPower(open, false), 20)
    assert.equal(cancelled.trial, undefined)
    assert.equal(cancelled.arc, false)
  }
})

test('the photometer drops to one-quarter on doubling distance and the floodlight aim preserves throw', () => {
  const off = coldHid('mh')
  const steady = advanceHid(setHidPower(off, true), HID_MODEL.mh.warm)
  assert.equal(hidIlluminance(off, 0.5), 0)
  assert.equal(hidIlluminance(steady, 1), 1)
  assert.equal(hidIlluminance(steady, 2), 0.25)
  const origin = HID_FOCUSES.yard
  const west = hidFloodTarget(origin, 28)
  const north = hidFloodTarget(origin, -28)
  assert.ok(west.x < north.x && west.z > north.z)
  assert.ok(Math.abs(Math.hypot(west.x - origin.x, west.z - origin.z) - Math.hypot(north.x - origin.x, north.z - origin.z)) < 1e-9)
})

test('HID lamps warm, cool with no light, and can automatically restrike on the same circuit', () => {
  for (const lamp of ['mh', 'hps'] as const) {
    const lit = setHidPower(coldHid(lamp), true)
    assert.equal(hidStage(lit), 'Starting gas')
    const steady = advanceHid(lit, HID_MODEL[lamp].warm)
    assert.equal(hidStage(steady), 'Steady output')
    assert.equal(hidOutput(steady), 1)
    const interrupted = setHidPower(steady, false)
    assert.equal(hidStage(interrupted), 'Cooling')
    const pending = setHidPower(interrupted, true)
    assert.equal(hidStage(pending), 'Hot restrike')
    const halfway = advanceHid(pending, restrikeWait(pending) / 2)
    assert.equal(hidOutput(halfway), 0)
    const restarted = advanceHid(halfway, restrikeWait(halfway) + 0.5)
    assert.equal(hidStage(restarted), 'Warming up')
    assert.ok(hidOutput(restarted) < hidOutput(steady))
    assert.equal(advanceHid(setHidPower(halfway, false), HID_MODEL[lamp].cool).arc, false)
  }
  const sodium = { ...coldHid('hps'), arc: true, heat: 1 }
  assert.ok(hidSpectrum(sodium, 574) > hidSpectrum(sodium, 589))
  assert.ok(hidSpectrum(sodium, 604) > hidSpectrum(sodium, 589))
})

test('the paired test starts together and records both readings at a shared detector detent', () => {
  const cold = coldComparison()
  assert.equal(compareReading(cold, 1, 0, 0), undefined)
  assert.deepEqual([0.1, 0.61, 0.63, 1.88, 2.3].map(hidDetectorDetent), [0.5, 0.5, 0.75, 2, 2])
  const on = switchComparison(cold, 1000)
  assert.ok(on.mh.arc && on.hps.arc)
  const early = advanceComparison(on, 5)
  const entry = compareReading(early, 1.5, 6000, 100)
  assert.ok(entry)
  assert.equal(entry.elapsed, 5)
  assert.equal(entry.mh, hidIlluminance(early.mh, 1.5))
  assert.equal(entry.hps, hidIlluminance(early.hps, 1.5))
  assert.notEqual(entry.mh, entry.hps)
  const steady = advanceComparison(early, 30)
  assert.ok(hidTargetLight(steady.mh)[2] > 2 * hidTargetLight(steady.hps)[2])
  assert.deepEqual(compareReading(steady, 2, 36_000, 100), { at: 100, elapsed: 35, distance: 2, mh: 0.25, hps: 0.25 })
  const off = switchComparison(steady, 37_000)
  assert.equal(off.mh.arc || off.hps.arc, false)
  assert.equal(compareReading(off, 2, 37_000, 100), undefined)
  assert.deepEqual(readHidNotebook(JSON.stringify([null, entry, { ...entry, distance: -1 }, { ...entry, mh: 5 }])), [entry])
  assert.deepEqual(readHidNotebook('{'), [])
})

test('the modeled fault keeps a cold lamp dark until the observations support the repair', () => {
  const off = coldFault()
  assert.equal(checkFault(off, 'pilot', 500), off)
  const dark = switchFault(off)
  assert.ok(dark.run.power && !dark.run.arc)
  assert.equal(diagnoseFault(dark, 'starter'), dark)
  const observed = HID_CHECKS.reduce((fault, { id }) => checkFault(fault, id, 500), dark)
  assert.equal(checkFault(observed, 'starter', 600).checks.length, 3)
  assert.equal(observed.pulseAt, 500)
  const wrong = diagnoseFault(observed, 'hot')
  assert.ok(!wrong.run.arc)
  const repaired = diagnoseFault(wrong, 'starter')
  assert.ok(repaired.run.arc)
  assert.equal(switchFault(repaired).run.arc, false)
})

test('opening the manifold valve lowers pressure and closing it holds the reading', () => {
  assert.equal(advanceManifold(VENTED_MANIFOLD, 30), VENTED_MANIFOLD)
  const half = advanceManifold({ ...VENTED_MANIFOLD, opening: 0.5 }, 3)
  const full = advanceManifold({ ...VENTED_MANIFOLD, opening: 1 }, 3)
  assert.ok(full.pressure < half.pressure && half.pressure < 1)
  const closed = { ...half, opening: 0 }
  assert.equal(advanceManifold(closed, 10), closed)
  assert.ok(advanceManifold(full, 300).pressure > 0)
})
