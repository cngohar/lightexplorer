import assert from 'node:assert/strict'
import { describe, test } from 'node:test'
import { GLOBE, THERMAL, fahrenheit } from '@/data/demoleyns-era'
import { VisitorWork } from '../campus/visitor-work'
import { areaAt, bankTerminal, canStand, DOOR, rigSpot, routes, spiralSeat, spiralTray, STATIONS, TABLE } from './demoleyns-layout'
import { newTrial, transmittedLumens, trialReducer, type Cells, type Powder, type ToolAction, type Trial } from './demoleyns-simulation'
import { readPatentReading, savePatentReading } from './demoleyns-record'

function assembled(cells: Cells = 8, powder: Powder = 'boxwood') {
  const actions: ToolAction[] = [{ type: 'assemble' }, { type: 'leads' }, { type: 'cells', cells },
    { type: 'fit', spiral: 'lower' }, { type: 'fit', spiral: 'upper' }, { type: 'load', powder }]
  return actions.reduce(trialReducer, newTrial())
}
function pump(run: Trial) {
  for (let i = 0; i < 6; i++) run = trialReducer(run, { type: 'stroke' })
  return run
}
function ignite(run: Trial, feed: 'trickle' | 'flood' = 'trickle') {
  return trialReducer(trialReducer(run, { type: 'feed', feed }), { type: 'switch' })
}
const tick = (run: Trial, seconds: number) => trialReducer(run, { type: 'tick', seconds })

describe('BP 9053 powder-bridge trial', () => {
  test('assembly and brass links control supply, and the open feed breaks the bridge', () => {
    const fresh = newTrial()
    assert.equal(trialReducer(fresh, { type: 'switch' }), fresh)
    assert.equal(trialReducer(fresh, { type: 'leads' }), fresh)
    const open = trialReducer(assembled(), { type: 'switch' })
    assert.equal(open.closed, true)
    assert.equal(tick(open, 20).kelvin, THERMAL.ambient)
    for (const action of [{ type: 'cells', cells: 12 }, { type: 'stroke' }, { type: 'load', powder: 'plumbago' }] as const)
      assert.equal(trialReducer(open, action), open)
    const variant = trialReducer(assembled(), { type: 'battery', battery: 'napier' })
    assert.equal(variant.assembled, false)
    assert.equal(variant.leads, false)
  })
  test('piston strokes reach the floor, leakage approaches eight and opening the globe admits air', () => {
    const pumped = pump(assembled())
    assert.equal(pumped.mmHg, GLOBE.floor)
    assert.ok(tick(pumped, 5).mmHg > GLOBE.floor)
    assert.ok(tick(pumped, 5).mmHg < GLOBE.leak)
    assert.equal(tick(pumped, 500).mmHg, GLOBE.leak)
    for (const action of [{ type: 'vent' }, { type: 'load', powder: 'plumbago' }, { type: 'clean' }] as const)
      assert.equal(trialReducer(pumped, action).mmHg, GLOBE.air)
  })
  test('open-air charcoal burns out, a trickle in vacuum qualifies, and material changes the heat and wear', () => {
    const inAir = tick(ignite(assembled()), 12)
    assert.equal(inAir.hopper, 0)
    assert.equal(inAir.closed, false)
    assert.equal(inAir.reading, null)
    const wood = tick(ignite(pump(assembled())), 17)
    const graphite = tick(ignite(pump(assembled(8, 'plumbago'))), 17)
    for (const r of [wood, graphite]) {
      assert.equal(r.held, 10)
      assert.ok(r.reading && r.reading.kelvin >= THERMAL.qualifying && r.reading.kelvin < THERMAL.melt)
      assert.ok(r.soot > 0 && r.hopper > 0 && r.hopper < 1 && r.charge < 1)
      assert.ok(transmittedLumens(r) < transmittedLumens({ ...r, soot: 0 }))
    }
    assert.ok(wood.kelvin > graphite.kelvin)
    assert.ok(wood.hopper < graphite.hopper)
    assert.equal(Math.round(fahrenheit(THERMAL.qualifying)), 2780)
  })
  test('four cells stay below the target and twelve fuse a repairable spiral', () => {
    const weak = tick(ignite(pump(assembled(4))), 25)
    assert.ok(weak.kelvin < THERMAL.qualifying)
    assert.equal(weak.reading, null)
    const fused = tick(ignite(pump(assembled(12))), 7)
    assert.equal(fused.fused, true)
    assert.equal(fused.closed, false)
    assert.equal(fused.reading, null)
    const repaired = trialReducer(fused, { type: 'fit', spiral: 'upper' })
    assert.ok(repaired.upper && !repaired.fused)
    assert.equal(repaired.mmHg, GLOBE.air)
  })
  test('hold is continuous, fixed-step and survives in the ledger after a later blackout', () => {
    const run = ignite(pump(assembled()))
    const almost = tick(run, 10)
    assert.ok(almost.held > 0 && almost.held < 10 && !almost.reading)
    const paused = trialReducer(almost, { type: 'feed', feed: 'off' })
    assert.equal(paused.held, 0)
    assert.equal(tick(trialReducer(paused, { type: 'feed', feed: 'trickle' }), 5).reading, null)
    const saved = tick(run, 16)
    let segmented = run
    for (let i = 0; i < 64; i++) segmented = tick(segmented, 0.25)
    assert.deepEqual(saved, segmented)
    const flood = tick(trialReducer(saved, { type: 'feed', feed: 'flood' }), 12)
    assert.ok(flood.soot >= GLOBE.blackout)
    assert.equal(transmittedLumens(flood), 0)
    assert.ok(flood.kelvin < saved.kelvin && !flood.closed && flood.feed === 'off')
    assert.equal(flood.reading, saved.reading)
    assert.equal(trialReducer(flood, { type: 'clean' }).soot, 0)
    const exhausted = tick({ ...run, charge: 0.002 }, 3)
    assert.equal(exhausted.charge, 0)
    assert.equal(exhausted.closed, false)
    assert.equal(trialReducer(exhausted, { type: 'recharge' }).charge, 1)
  })
  test('a recorded reading round-trips and invalid or old storage starts with a blank ledger', () => {
    const data = new Map<string, string>()
    const storage = { getItem: (k: string) => data.get(k) ?? null, setItem: (k: string, v: string) => { data.set(k, v) } }
    assert.equal(readPatentReading(storage), null)
    const r = tick(ignite(pump(assembled())), 20).reading!
    savePatentReading(r, storage)
    assert.deepEqual(readPatentReading(storage), r)
    for (const invalid of ['{}', 'bad json', JSON.stringify({ ...r, kelvin: THERMAL.melt })]) {
      for (const key of data.keys()) data.set(key, invalid)
      assert.equal(readPatentReading(storage), null)
    }
  })
})

test('visitor routes reach every bench and the street through the real doorways', () => {
  for (const a of STATIONS) for (const b of STATIONS) {
    let from = a.eye
    const path = routes.walkingRoute(from, b.eye)
    assert.ok(path.length)
    for (const to of path) { assert.ok(routes.clearWalk(from, to)); from = to }
    assert.deepEqual(from, b.eye)
  }
  assert.ok(!canStand({ x: 0, z: 0 }) && canStand({ x: DOOR, z: 0 }))
  assert.equal(areaAt(STATIONS[1].eye), 'Entrance passage')
  for (const table of Object.values(TABLE)) assert.equal(canStand(table), false)
})

test('third-person work reaches the terminal and carries each spiral from the tray before installing it', () => {
  const worker = new VisitorWork()
  const p = { ...STATIONS[2].eye }
  let placed = false
  worker.handle(bankTerminal(4), () => { placed = true }, bankTerminal(8))
  for (let i = 0; worker.active && i < 600; i++) worker.advance(p, 0, routes, 0.05, false)
  assert.ok(placed && !worker.active && canStand(p))
  for (const spiral of ['upper', 'lower'] as const) {
    const seat = rigSpot(spiralSeat(spiral))
    let carried = false
    placed = false
    worker.fitPart(spiral, rigSpot(spiralTray(spiral)), seat, () => {
      assert.ok(worker.hand.distanceTo(seat.hand) < 0.001)
      placed = true
    })
    for (let i = 0; worker.active && i < 600; i++) {
      worker.advance(p, 0, routes, 0.05, false)
      carried ||= worker.part === spiral
    }
    assert.ok(carried && placed && !worker.active && canStand(p))
  }
})
