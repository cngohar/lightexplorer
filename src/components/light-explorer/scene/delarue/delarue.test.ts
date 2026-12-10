import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  CELL_BANKS,
  COST_CASES,
  DELARUE_EVIDENCE,
  DELARUE_REFS,
  PRESSURE,
  THERMAL,
  fahrenheit,
  pencePerThousandLumenHours,
} from '@/data/delarue-era'
import { BUNHILL, BUNHILL_1819, BUNHILL_OS_1872, EDWARDS, EDWARDS_TRACE, SURVEY_INSETS, projectTrace } from '@/data/delarue-survey'
import { SOURCE_MAP } from '@/data/sources'
import { walkingGrid } from '../campus/walking-grid'
import { BUNHILL_LAYOUT } from './delarue-bunhill-layout'
import { MARYLEBONE_LAYOUT, TIERS } from './delarue-marylebone-layout'
import { canStandIn } from './delarue-layout'
import { readTrial, writeTrial } from './delarue-note'
import {
  advanceLecture,
  advanceTrial,
  equilibriumK,
  LECTURE,
  LECTURE_BATTERY,
  newTrial,
  trialReducer,
  type LectureStage,
  type Trial,
} from './delarue-simulation'

function pumped(cells: 4 | 8 | 12 = 8) {
  let t = trialReducer(newTrial(), { type: 'vessel', vessel: 'legend' })
  t = trialReducer(t, { type: 'wire', wire: 'helix' })
  t = trialReducer(t, { type: 'cells', cells })
  for (let i = 0; i < 8; i++) t = trialReducer(t, { type: 'stroke' })
  return t
}
const close = (t: Trial) => trialReducer(t, { type: 'contact' })

test('the two independently aligned Horwood editions bracket the numbered plot at the alley', () => {
  const revised = projectTrace(BUNHILL_1819)
  for (const s of [BUNHILL, revised]) {
    assert.ok(s.frontage > 5.6 && s.frontage < 6.3)
    assert.ok(s.depth > 11 && s.depth < 13)
    assert.ok(s.streetWidth > 8.9 && s.streetWidth < 9.6)
    assert.ok(s.metresPerPixel > 0.185 && s.metresPerPixel < 0.187)
  }
  const os = BUNHILL_OS_1872
  const metres = ([x, y]: readonly number[], [xx, yy]: readonly number[]) =>
    Math.hypot(xx - x, yy - y) * os.metresPerPixel
  assert.equal(metres(os.outline[0], os.outline[1]).toFixed(1), '6.2')
  assert.equal(metres(os.crossStreet[0], os.crossStreet[1]).toFixed(1), '11.3')
  assert.equal(
    TIERS.reduce((seats, bank) => seats + bank.rows * bank.placesPerRow, 0),
    600,
  )
  assert.ok(EDWARDS.frontage > 9 && EDWARDS.frontage < 10)
  assert.ok(EDWARDS.depth > 36 && EDWARDS.depth < 38)
  assert.ok(EDWARDS.streetWidth > 16 && EDWARDS.streetWidth < 18)
  const inset = SURVEY_INSETS['marylebone-1836']
  for (const [px, py] of EDWARDS_TRACE.outline) {
    assert.ok(px >= inset.origin[0] && px < inset.origin[0] + inset.width)
    assert.ok(py >= inset.origin[1] && py < inset.origin[1] + inset.height)
  }
})

for (const venue of [BUNHILL_LAYOUT, MARYLEBONE_LAYOUT]) {
  test(venue.name + ' connects the opposite pavement to every stop and back through its door', () => {
    const stand = (p: { x: number; z: number }) => canStandIn(venue, p)
    const nav = walkingGrid(stand)
    assert.ok(stand({ x: venue.door, z: 0 }))
    assert.ok(!stand({ x: venue.door + venue.doorWidth / 2 + 0.05, z: 0 }))
    for (const o of venue.obstacles) assert.ok(!stand(o))
    for (const a of venue.stops)
      for (const b of venue.stops) {
        const route = nav.walkingRoute(a.eye, b.eye)
        assert.ok(route.length > 0, a.id + ' → ' + b.id)
        let prev = a.eye
        for (const leg of route) {
          assert.ok(nav.clearWalk(prev, leg))
          prev = leg
        }
        assert.deepEqual(prev, b.eye)
      }
  })
}

test('brass series selection, refitting, and the pressure limits are enforced at the bench', () => {
  assert.deepEqual(CELL_BANKS, [4, 8, 12])
  const air = newTrial(),
    low = pumped()
  assert.equal(trialReducer(air, { type: 'stroke' }), air)
  assert.equal(low.mmHg, PRESSURE.piston)
  assert.equal(trialReducer(close(low), { type: 'cells', cells: 12 }).cells, 8)
  assert.equal(trialReducer(close(low), { type: 'stroke' }).strokes, low.strokes)
  assert.equal(advanceTrial(low, 400).mmHg, PRESSURE.leak)
  assert.equal(trialReducer(low, { type: 'wire', wire: 'straight' }).mmHg, PRESSURE.air)
  assert.equal(trialReducer(low, { type: 'vessel', vessel: 'grove' }).mmHg, PRESSURE.air)
  assert.ok(equilibriumK(low) > equilibriumK({ ...low, wire: 'straight' }))
  assert.ok(equilibriumK(low) > equilibriumK({ ...low, mmHg: PRESSURE.air }))
})

test('the simulation qualifies a continuous hold, clears interrupted holds, and fuses before a dangerous run qualifies', () => {
  assert.deepEqual(
    [THERMAL.glowLow, THERMAL.qualifying, THERMAL.glowHigh, THERMAL.melt].map((k) => Math.round(fahrenheit(k))),
    [2690, 2780, 3104, 3214],
  )
  const t = close(pumped()),
    interrupted = advanceTrial(t, 9)
  assert.equal(interrupted.reading, null)
  assert.ok(interrupted.heldSeconds > 0)
  assert.equal(close(interrupted).heldSeconds, 0)
  const qualified = advanceTrial(t, 18)
  assert.ok(qualified.reading)
  assert.ok(qualified.kelvin >= THERMAL.glowLow && qualified.kelvin <= THERMAL.glowHigh)
  let fragmented = t
  for (let i = 0; i < 720; i++) fragmented = advanceTrial(fragmented, 0.025)
  assert.deepEqual(fragmented, qualified)
  const fused = advanceTrial(close(pumped(12)), 12)
  assert.equal(fused.fused, true)
  assert.equal(fused.closed, false)
  assert.equal(fused.reading, null)
  assert.equal(close(fused), fused)
  const replacement = trialReducer(fused, { type: 'replace' })
  assert.equal(replacement.fused, false)
  assert.equal(replacement.kelvin, THERMAL.ambient)
  assert.equal(replacement.mmHg, PRESSURE.air)
  assert.equal(advanceTrial(close(pumped(4)), 60).reading, null)
})

test('the primary lecture observations and simulated costs have separate units and sources', () => {
  assert.equal(LECTURE_BATTERY.cruickshank + LECTURE_BATTERY.wollaston, 232)
  assert.equal(LECTURE_BATTERY.arcInches, 0.75)
  let stage: LectureStage = 'charged'
  for (const expected of ['first-arc', 'gas-out', 'relit', 'charged']) {
    stage = advanceLecture(stage)
    assert.equal(stage, expected)
  }
  assert.deepEqual(LECTURE['first-arc'], { minutes: 60, gas: true, arc: true, soda: true })
  assert.deepEqual(LECTURE.relit, { minutes: 135, gas: false, arc: true, soda: false })
  assert.deepEqual(
    COST_CASES.map((c) => pencePerThousandLumenHours(c.pencePerHour, c.lumens)),
    [187.5, 5, 3.75],
  )
  const sources = [...DELARUE_REFS, ...DELARUE_EVIDENCE.flatMap((e) => e.sources)]
  for (const id of sources) assert.ok(SOURCE_MAP[id], id)
})
test('only qualifying, physically possible readings survive a storage round trip', () => {
  let raw: string | null = null
  const storage = {
    getItem: () => raw,
    setItem: (_k: string, v: string) => {
      raw = v
    },
  }
  const reading = advanceTrial(close(pumped()), 20).reading!
  writeTrial(reading, storage)
  assert.deepEqual(readTrial(storage), reading)
  for (const value of [
    '{',
    JSON.stringify({ ...reading, kelvin: 2041 }),
    JSON.stringify({ ...reading, cells: 6 }),
    JSON.stringify({ ...reading, vessel: 'grove', mmHg: 0.5 }),
  ]) {
    raw = value
    assert.equal(readTrial(storage), null)
  }
})
