import assert from 'node:assert/strict'
import { test } from 'node:test'
import { ARC_PRESETS, ARC_SOURCES, BANK_IDS, CHARCOAL_DIAMETER, CHARCOAL_LENGTH, DOUBLE_PLATE_AREA_IN2, INCH,
  INSTRUMENTS_PER_BANK, PAIRS_PER_INSTRUMENT, SINGLE_PLATE_AREA_IN2, TOTAL_METAL_AREA_IN2, TOTAL_PAIRS, type Atmosphere } from '@/data/davy-arc-era'
import { SOURCE_MAP } from '@/data/sources'
import { STATIONS, STREET, elevation, stationInReach, walkSurface, type Position } from '../davy/davy-layout'
import { clearWalk } from '../davy/davy-route'
import { ARC_ROUTES, ARC_STATIONS, LAB_Y, RACKS } from './davy-arc-layout'
import { readArcNote, saveArcNote } from './davy-arc-note'
import { arcObjective } from './davy-arc-objectives'
import { reserve } from '../voltaic/battery-charge'
import { advanceArc, arcActive, arcReadings, arcReducer, archHeight, bankReady, newArcRun, type ArcAction, type ArcRun } from './davy-arc-simulation'

function prepareFluid() {
  let run = newArcRun()
  for (const measure of ['water','nitric','sulphuric'] as const) run = arcReducer(run,{ type:'measure', measure })
  return run
}
function ready() {
  let run = prepareFluid()
  for (const bank of BANK_IDS) {
    run = arcReducer(run,{ type:'plates', bank })
    run = arcReducer(run,{ type:'draw' })
    run = advanceArc(arcReducer(run, { type: 'pour', bank }), 2)
    run = arcReducer(run, { type: 'link', bank })
  }
  return arcReducer(run, { type: 'fit' })
}
function draw(inches: number, mode: Atmosphere = 'air') {
  const steps: ArcAction[] = [{ type: 'mode', mode }, { type: 'contact' }, { type: 'gap', inches: 0 }, { type: 'gap', inches }]
  return steps.reduce(arcReducer, ready())
}
const near = (a: number, b: number, tolerance = 1e-6) => assert.ok(Math.abs(a - b) < tolerance, a + ' vs ' + b)

test('the subscription instruments, charcoal dimensions and facsimiles match the ledger', () => {
  assert.equal(RACKS.length * INSTRUMENTS_PER_BANK, 200)
  assert.equal(PAIRS_PER_INSTRUMENT, 10)
  assert.equal(TOTAL_PAIRS, 2000)
  assert.deepEqual([SINGLE_PLATE_AREA_IN2, DOUBLE_PLATE_AREA_IN2, TOTAL_METAL_AREA_IN2], [32, 64, 128000])
  near(CHARCOAL_LENGTH, 0.0254)
  near(CHARCOAL_DIAMETER, INCH / 6)
  for (const ref of ARC_SOURCES) assert.ok(SOURCE_MAP[ref], ref)
})
test('the route connects the pavement, basement, lecture bench, reading room and exit around the racks', () => {
  let p: Position = { x: STREET.x, y: elevation(STREET.level), z: STREET.z }
  for (const id of ['entrance', 'laboratory', 'stage', 'folio', 'exit'] as const) {
    const route = ARC_ROUTES.walkingRoute(p, id)
    assert.ok(route.length)
    if (id === 'laboratory' || id === 'stage') assert.ok(route.some((turn) => turn.label === 'House staircase'), id)
    for (const turn of route) { assert.ok(clearWalk(p, turn, RACKS), id + ' via ' + turn.label); p = turn }
    assert.equal(p.y, ARC_ROUTES.targets[id].y)
    if (id !== 'exit') assert.equal(p, ARC_ROUTES.targets[id])
  }
  for (const rack of RACKS) {
    assert.equal(walkSurface(rack.x, rack.z, LAB_Y, RACKS), null)
    const beside = { x: rack.x + Math.sign(rack.x) * (rack.w / 2 + 0.6), y: LAB_Y, z: rack.z }
    assert.equal(stationInReach(beside, 'Chemical laboratory', ARC_STATIONS), 'laboratory')
    assert.equal(walkSurface(rack.x, rack.z, LAB_Y)?.room, 'Chemical laboratory')
  }
  for (const station of ARC_STATIONS) {
    const pos = { x: station.x, z: station.z, y: elevation(station.level) }
    assert.equal(stationInReach(pos, station.room, ARC_STATIONS), station.id)
    assert.equal(stationInReach({ ...pos, y: pos.y + 4.25 }, station.room, ARC_STATIONS), null)
  }
  const old = STATIONS.find((station) => station.id === 'battery')!
  assert.equal(stationInReach({ x: old.x, z: old.z, y: 0 }, old.room, ARC_STATIONS), null)
  const nearStair = ARC_ROUTES.walkingRoute({ x: -12.4, y: LAB_Y, z: -10.7 }, 'stage')
  assert.equal(nearStair[0].label, 'House staircase doorway')
  for (const [x, z] of [[0, 3], [-4.2, 5.6], [4.2, 6.2]]) {
    const from = { x, y: LAB_Y, z }
    const route = ARC_ROUTES.walkingRoute(from, 'stage')
    assert.equal(route.at(-1), ARC_ROUTES.targets.stage)
    route.forEach((turn, i) => assert.ok(clearWalk(route[i - 1] ?? from, turn, RACKS)))
  }
})
test('pouring, pausing and four individual links gate the full circuit', () => {
  const empty = newArcRun()
  assert.equal(reserve(empty, 'porcelain'), 0)
  const water = arcReducer(empty, { type: 'measure', measure: 'water' })
  near(reserve(water, 'porcelain'), 240 / 62)
  const withSulphuric = arcReducer(water, { type: 'measure', measure: 'sulphuric' })
  assert.equal(arcReducer(withSulphuric, { type: 'draw' }), withSulphuric)
  near(reserve(arcReducer(withSulphuric, { type: 'measure', measure: 'nitric' }), 'porcelain'), 4)
  assert.equal(arcReducer(empty, { type: 'link', bank: 'I' }), empty)
  assert.equal(arcReducer(empty,{ type:'draw' }),empty)
  assert.equal(arcReducer(empty,{ type:'pour', bank:'I' }),empty)
  const half = advanceArc(arcReducer(arcReducer(prepareFluid(),{ type:'draw' }), { type: 'pour', bank: 'I' }), 0.7)
  near(half.levels.I, 0.5)
  const paused = arcReducer(half, { type: 'pause-pour' })
  assert.equal(advanceArc(paused, 5), paused)
  const moved = advanceArc(arcReducer(arcReducer(paused,{ type:'draw' }), { type: 'pour', bank: 'IV' }), 2)
  assert.equal(moved.levels.I, 0.5)
  assert.equal(moved.levels.IV, 1)
  assert.equal(arcReducer(moved,{ type:'link', bank:'IV' }),moved)
  const lifted = arcReducer(draw(2), { type:'lift', bank:'II' })
  assert.equal(lifted.closed,false)
  assert.equal(lifted.phase,'idle')
  assert.equal(lifted.levels.II,1)
  assert.ok(!lifted.links.includes('II') && !bankReady(lifted))
  const returned = arcReducer(lifted,{ type:'plates', bank:'II' })
  assert.equal(returned.levels,lifted.levels)
  assert.ok(bankReady(arcReducer(returned,{ type:'link', bank:'II' })))
  for (const bank of BANK_IDS) {
    const missing = arcReducer(ready(), { type: 'link', bank })
    assert.equal(bankReady(missing), false)
    assert.equal(arcReducer(missing, { type: 'contact' }), missing)
  }
})
test('contact closure, touch and withdrawal are distinct operations; blowout requires a new strike', () => {
  let run = arcReducer(ready(), { type: 'contact' })
  assert.equal(run.closed, true)
  assert.equal(arcReadings(run).amps, 0)
  run = arcReducer(run, { type: 'gap', inches: 4 })
  assert.equal(run.phase, 'idle')
  run = arcReducer(run, { type: 'gap', inches: 0 })
  assert.equal(run.phase, 'contact')
  assert.ok(arcReadings(run).amps > 0)
  const small = arcReducer(run, { type: 'step', direction: 1 })
  assert.equal(small.phase, 'arc')
  const four = arcReducer(small, { type: 'gap', inches: 4 })
  near(four.gapIn * INCH, 0.1016)
  assert.ok(archHeight(four.gapIn) > archHeight(small.gapIn))
  assert.ok(arcReadings(four).amps < arcReadings(small).amps)
  assert.ok(arcReadings(four).volts > arcReadings(small).volts)
  assert.ok(arcReadings(four).lumens > 0)
  assert.equal(advanceArc(four, 0.4).observations.air, undefined)
  assert.ok(advanceArc(four, 1.1).observations.air)
  const interrupted = arcReducer(advanceArc(four, 0.8), { type: 'gap', inches: 1 })
  assert.equal(advanceArc(arcReducer(interrupted, { type: 'gap', inches: 4 }), 0.25).observations.air, undefined)
  const blown = arcReducer(four, { type: 'gap', inches: 4.5 })
  assert.equal(blown.phase, 'blown')
  assert.equal(arcReadings(blown).amps, 0)
  assert.equal(arcReducer(blown, { type: 'gap', inches: 1 }).phase, 'blown')
  assert.equal(arcReducer(blown, { type: 'gap', inches: 0 }).phase, 'contact')
  const open = arcReducer(four, { type: 'contact' })
  assert.equal(arcReducer(open, { type: 'contact' }).phase, 'idle')
  assert.equal(arcReducer(four, { type: 'link', bank: 'III' }).closed, false)
})
test('the receiver spans seven inches, records separately, and changing the atmosphere opens the circuit', () => {
  const inAir = draw(7)
  assert.equal(inAir.phase, 'blown')
  const live = advanceArc(draw(7, 'receiver'), 2)
  assert.equal(live.phase, 'arc')
  assert.ok(live.observations.receiver)
  assert.equal(live.observations.air, undefined)
  assert.equal(arcReducer(live, { type: 'gap', inches: 7.5 }).phase, 'blown')
  assert.equal(arcReducer(live, { type: 'probe' }).probeFused, true)
  const air = arcReducer(live, { type: 'mode', mode: 'air' })
  assert.equal(air.closed, false)
  assert.equal(air.phase, 'idle')
  assert.equal(air.observations.receiver, live.observations.receiver)
})
test('erosion opens the gap, feeding restores it, and exhausted charcoal can be replaced', () => {
  const initial = draw(1)
  const worn = advanceArc(initial, 10)
  assert.ok(worn.wear > 0 && worn.gapIn > 1)
  const fed = arcReducer(worn, { type: 'feed' })
  near(fed.gapIn, 1)
  assert.equal(fed.wear, worn.wear)
  const spent = advanceArc(fed, 180)
  assert.equal(spent.phase, 'spent')
  assert.equal(spent.closed, false)
  assert.equal(spent.wear, 1)
  assert.equal(arcReducer(spent, { type: 'contact' }), spent)
  const fresh = arcReducer(spent, { type: 'fit' })
  assert.equal(fresh.wear, 0)
  assert.ok(bankReady(fresh))
})
test('elapsed-time integration survives large ticks across threshold, observation, blowout and cooling', () => {
  const start = draw(3.9)
  const many = (n: number) => {
    let run: ArcRun = start
    for (let i = 0; i < n; i++) run = advanceArc(run, 0.05)
    return run
  }
  for (const n of [200, 500]) {
    const bulk = advanceArc(start, n * 0.05), fine = many(n)
    assert.equal(bulk.phase, fine.phase)
    near(bulk.gapIn, fine.gapIn)
    near(bulk.wear, fine.wear)
    near(bulk.tipK, fine.tipK)
    near(bulk.observations.air!.lumens, fine.observations.air!.lumens)
    assert.ok(bulk.observations.air!.gapIn >= ARC_PRESETS.air.observedIn)
  }
  const cooled = advanceArc(start, 80)
  assert.equal(cooled.phase, 'blown')
  assert.equal(cooled.tipK, 293)
  assert.equal(arcActive(cooled), false)
  assert.equal(advanceArc(start, NaN), start)
})
test('the objective follows the experiment and only completes after filing the open-air observation', () => {
  assert.equal(arcObjective(newArcRun(), null, false, false, true).target, 'entrance')
  assert.equal(arcObjective(newArcRun(), null, true, false, false).target, 'laboratory')
  assert.equal(arcObjective(ready(), 'laboratory', true, false, false).target, 'stage')
  const recorded = advanceArc(draw(4), 2)
  assert.equal(arcObjective(recorded, 'stage', true, false, false).target, 'folio')
  assert.equal(arcObjective(recorded, 'folio', true, true, false).target, 'exit')
  assert.equal(arcObjective(recorded, null, true, true, true).title, 'Arc observation filed')
})

test('the folio reloads readings, preserves the other atmosphere, and recovers from a damaged note', () => {
  let value: string | null = '{unfinished'
  const storage = { getItem: () => value, setItem: (_key: string, data: string) => { value = data } }
  assert.deepEqual(readArcNote(storage), {})
  const air = advanceArc(draw(4), 2).observations
  const receiver = advanceArc(draw(7, 'receiver'), 2).observations
  saveArcNote(air, {}, storage)
  assert.deepEqual(readArcNote(storage), air)
  saveArcNote(receiver, {}, storage)
  assert.deepEqual(readArcNote(storage), { ...air, ...receiver })
  value = JSON.stringify({ ...air, receiver: { gapIn: -1 } })
  assert.deepEqual(readArcNote(storage), air)
  const unavailable = { getItem: () => { throw new Error() }, setItem: () => { throw new Error() } }
  assert.deepEqual(saveArcNote(receiver, air, unavailable), { ...air, ...receiver })
})
