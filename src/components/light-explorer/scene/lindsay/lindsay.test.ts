import assert from 'node:assert/strict'
import { describe, test } from 'node:test'
import { INCH_M, LINDSAY_RECORDS, PLATE_SIDE_M, RAIL_STOPS, type Burner } from '@/data/lindsay-era'
import { SOURCE_MAP } from '@/data/sources'
import { DOOR_HALF, FRONT_LEFT, FRONT_RIGHT, OUTLINE, RAIL_LAMP_X, STATIONS, STREET, destination, localPoint, railFocus, surveyPoint, type Destination } from './lindsay-layout'
import { canStand, clearWalk, moveVisitor, walkingRoute } from './lindsay-route'
import { readLindsayNote, saveLindsayNote } from './lindsay-note'
import { canTry, circuit, lightAtPage, lindsayReducer as apply, newLindsayRun, type Branches, type LindsayRun } from './lindsay-simulation'
import { sampleMist } from './mist-physics'

function powered(burner: Burner = 'platinum', glass = false): LindsayRun {
  let run = apply(newLindsayRun(), { type: 'plates' })
  run = apply(run, { type: 'charge' })
  run = apply(run, { type: 'link', link: 'series' })
  run = apply(run, { type: 'mount', burner })
  run = apply(run, { type: 'enclose', glass })
  return apply(run, { type: 'switch' })
}
const tick = (run: LindsayRun, seconds: number) => apply(run, { type: 'tick', seconds })
const read = (run: LindsayRun, branches: Branches = 1) => tick({ ...run, atRail: true, inches: 18, branches }, 6)

describe('Lindsay’s Dundee model', () => {
  test('mist meets the outside of the glass and runs down, while exposed spray can reach the burner', () => {
    const drop = { x: 0, y: 0, z: 0 }
    for (const seed of [0.03,0.36,0.61,0.94]) {
      let atGlass = false, previousY = 1
      for (let frame=0; frame<=100; frame++) {
        sampleMist(drop,frame/100,seed,true)
        const r = Math.hypot(drop.x,drop.z)
        assert.ok(r >= 0.085 - 1e-9)
        if (atGlass) assert.ok(drop.y <= previousY + 1e-9)
        atGlass = r <= 0.085 + 1e-9
        previousY = drop.y
      }
      assert.ok(atGlass)
      sampleMist(drop,0.82,seed,false)
      assert.ok(Math.hypot(drop.x,drop.z) < 0.085)
    }
    const stirred = apply(tick(powered(),4),{ type:'refresh' })
    assert.equal(stirred.polarization,0)
    assert.ok(stirred.agitationSeconds > 0)
    assert.equal(tick(stirred,2).agitationSeconds,0)
  })
  test('the one-inch plates and rail stops use real metres; records cite registered sources', () => {
    assert.equal(PLATE_SIDE_M, 0.0254)
    assert.deepEqual(RAIL_STOPS.map((s) => Number((s.inches * INCH_M).toFixed(4))), [0.1524, 0.2032, 0.4572, 0.9144])
    assert.equal(RAIL_STOPS[3].evidence, 'Simulated')
    for (const e of LINDSAY_RECORDS) for (const ref of e.sources) assert.ok(SOURCE_MAP[ref], ref)
    for (const { eye: [x, , z] } of Object.values(STATIONS)) assert.ok(canStand({ x, z }))
  })
  test('requires plates, charge, a link, and a specimen before current flows', () => {
    let empty = newLindsayRun()
    empty = apply(empty, { type: 'charge' })
    empty = apply(empty, { type: 'link', link: 'series' })
    empty = apply(empty, { type: 'switch' })
    assert.equal(empty.closed, false)
    assert.equal(circuit(empty).amps, 0)
    const series = powered()
    const parallel = apply(series, { type: 'link', link: 'parallel' })
    assert.equal(parallel.closed, false)
    assert.ok(circuit(series).branchA > circuit(apply(parallel, { type: 'switch' })).branchA * 4)
  })
  test('a load polarizes the battery, resting it or agitating it recovers the voltage', () => {
    const fresh = powered(), sag = tick(fresh, 60)
    assert.ok(circuit(sag).volts < circuit(fresh).volts)
    assert.ok(sag.polarization > 0.4)
    const rested = tick(apply(sag, { type: 'switch' }), 15)
    assert.ok(rested.polarization < sag.polarization)
    assert.equal(circuit(apply(sag, { type: 'refresh' })).volts, circuit(fresh).volts)
  })
  test('platinum holds, carbon oxidizes faster in air, and hot copper melts', () => {
    const platinum = tick(powered(), 25)
    assert.equal(platinum.remaining, 1)
    assert.ok(platinum.kelvin < 2041 && platinum.kelvin > 1600)
    assert.ok(lightAtPage(tick(powered('carbon'), 2)).lumens > lightAtPage(tick(powered(), 2)).lumens)
    const air = tick(powered('carbon'), 30), glass = tick(powered('carbon', true), 30)
    assert.equal(air.closed, false)
    assert.ok(glass.closed && glass.remaining > 0.7)
    const copper = tick(powered('copper'), 4)
    assert.equal(copper.remaining, 0)
    assert.equal(circuit(copper).amps, 0)
    assert.equal(apply(copper, { type: 'mount', burner: 'copper' }).remaining, 1)
  })
  test('illuminance follows inverse-square and requires a sustained observation at 18 inches', () => {
    const hot = tick(powered(), 3), at18 = lightAtPage({ ...hot, inches: 18 })
    assert.ok(at18.readable)
    assert.equal(lightAtPage({ ...hot, inches: 36 }).readable, false)
    assert.ok(Math.abs(lightAtPage({ ...hot, inches: 6 }).lux / at18.lux - 9) < 1e-9)
    assert.equal(read(hot).observations[1]?.burner, 'platinum')
    assert.deepEqual(tick({ ...hot, inches: 18, atRail: false }, 8).observations, {})
    const interrupted = apply(tick({ ...hot, inches: 18, atRail: true }, 1), { type: 'distance', inches: 8 })
    assert.equal(interrupted.steadySeconds, 0)
    assert.deepEqual(tick(interrupted, 5).observations, {})
  })
  test('a second steady trial can replace the same branch reading with the new enclosure', () => {
    const first = read(powered())
    const enclosed = tick(apply(first, { type: 'enclose', glass: true }), 6)
    assert.equal(first.observations[1]?.glass, false)
    assert.equal(enclosed.observations[1]?.glass, true)
    assert.equal(tick(enclosed, 1).observations, enclosed.observations)
  })
  test('equal parallel burners divide the current and dim each page', () => {
    const one = powered('platinum', true)
    for (const n of [2, 3] as const) {
      const split = read(one, n)
      assert.equal(circuit(split).amps, n * circuit(split).branchA)
      assert.ok(circuit(split).branchA < circuit(read(one)).branchA)
      assert.ok(lightAtPage(split).lux < lightAtPage(read(one)).lux)
      assert.ok(split.observations[n])
    }
  })
  test('gust and mist cool an exposed wire; the tube protects it and the flax card', () => {
    for (const trial of ['draft', 'mist'] as const) {
      const air = tick(powered(), 3), glass = tick(powered('platinum', true), 3)
      const exposed = tick(apply(air, { type: 'trial', trial }), 1)
      const covered = tick(apply(glass, { type: 'trial', trial }), 1)
      assert.ok(exposed.closed && exposed.kelvin < air.kelvin && exposed.kelvin > 1000)
      assert.equal(covered.kelvin, tick(glass, 1).kelvin)
      assert.equal(covered.candle, false)
      assert.equal(canTry(covered, 'candle-card'), false)
      assert.equal(canTry(apply(covered, { type: 'relight' }), 'candle-card'), true)
      assert.ok(canTry(covered, 'glass-card') && !canTry(exposed, 'glass-card'))
    }
  })
  test('ledger notes survive re-entry, independent branch saves, and corrupt storage', () => {
    const entries = new Map<string, string>()
    const storage = { getItem: (k: string) => entries.get(k) ?? null, setItem: (k: string, v: string) => { entries.set(k, v) } }
    storage.setItem('le-lindsay-1835-reading-2', 'bad')
    const first = read(powered()).observations, third = read(powered('platinum', true), 3).observations
    saveLindsayNote(first, {}, storage)
    saveLindsayNote(third, {}, storage)
    assert.deepEqual(readLindsayNote(storage), { ...first, ...third })
  })
})


describe('Thistle Hall survey walk', () => {
  test('keeps the pre-hotel frontage, depth and four distinct worktables in metres', () => {
    assert.ok(Math.abs(FRONT_RIGHT - FRONT_LEFT - 21.4) < 0.15)
    assert.ok(Math.abs(Math.min(...OUTLINE.map(p => p.z)) + 19.6) < 0.15)
    const stations = Object.values(STATIONS)
    for (const [i, a] of stations.entries()) {
      assert.ok(!canStand(a.at), a.id + ' table footprint')
      assert.ok(canStand(a.stepBack), a.id + ' local step back')
      for (const b of stations.slice(i + 1)) assert.ok(Math.hypot(a.at.x - b.at.x, a.at.z - b.at.z) > 8, a.id + ' to ' + b.id)
    }
    const s = STATIONS.rail, lamp = localPoint(s.at, s.yaw, RAIL_LAMP_X, 0)
    for (const stop of RAIL_STOPS) {
      const [x, , z] = railFocus(stop.inches, INCH_M)
      assert.ok(Math.abs(Math.hypot(x - lamp.x, z - lamp.z) - stop.inches * INCH_M) < 1e-9)
    }
  })
  test('walks through the arch, stops at the front wall, cross-wall, stair banks and worktables', () => {
    assert.ok(clearWalk({ x: 0, z: 1.2 }, { x: 0, z: -1.2 }))
    const start = { x: DOOR_HALF + 0.5, z: 1.2 }
    assert.ok(moveVisitor(start, 0, -3).z > 0)
    assert.ok(!clearWalk({ x: -2, z: -9 }, { x: -2, z: -12.5 }))
    assert.ok(!canStand(surveyPoint(468, 219)))
    assert.ok(!canStand({ x: 14, z: -5 }))
    for (const s of Object.values(STATIONS)) {
      const moved = moveVisitor(s.stepBack, s.at.x - s.stepBack.x, s.at.z - s.stepBack.z)
      assert.ok(Math.hypot(moved.x - s.at.x, moved.z - s.at.z) > 0.66)
    }
  })
  test('routes every stop to every other stop and returns to the street through the real doorway', () => {
    const order: Destination[] = ['street','entrance','battery','burner','rail','ledger']
    for (const a of order) for (const b of order) {
      let p = destination(a)
      const target = destination(b), route = walkingRoute(p, target)
      assert.deepEqual(route.at(-1), target, a + ' to ' + b)
      for (const turn of route) {
        assert.ok(clearWalk(p, turn))
        if (p.z * turn.z < 0) {
          const x = p.x + (turn.x - p.x) * (-p.z / (turn.z - p.z))
          assert.ok(Math.abs(x) < DOOR_HALF)
        }
        p = turn
      }
    }
    assert.deepEqual(walkingRoute(STREET, STATIONS.ledger.at), [])
  })
  test('the visitor can refresh the same chest at the rail after an extended walk and record all three loads', () => {
    let run = tick(powered('platinum', true), 90)
    assert.deepEqual(run.observations, {})
    for (const n of [1, 2, 3] as const) {
      run = read(apply(run, { type: 'refresh' }), n)
      assert.ok(run.observations[n])
    }
  })
})
