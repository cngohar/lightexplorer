import assert from 'node:assert/strict'
import { test } from 'node:test'
import { GAS_IDS, GASES, PRESSURE, type Gas } from '@/data/geissler-era'
import { VENUES } from './geissler-layout'
import { parseNotebook } from './geissler-note'
import { canLogSpectrum, complete, emptyNotebook, newTrial, optics, regime, trialReducer as act, type Trial } from './geissler-simulation'

function pump(run: Trial, cycles: number) {
  for (let i = 0; i < cycles; i++) for (const step of ['exhaust', 'raise', 'vessel', 'lower'] as const) {
    run = act(run, { type: 'pump', step })
  }
  return run
}
function powered(run: Trial) { return act(act(run, { type: 'seal' }), { type: 'power' }) }
function prepare(gas: Gas, run = newTrial()) {
  const tube = pump(act(run, { type: 'geometry', geometry: 'capillary' }), 5)
  return powered(act(tube, { type: 'fill', gas }))
}

test('the mercury displacement cycle evacuates only on a full ordered stroke and respects the glass seal', () => {
  const air = newTrial()
  assert.equal(act(air, { type: 'pump', step: 'lower' }), air)
  assert.equal(act(air, { type: 'fill', gas: 'hydrogen' }), air)
  const vesselOpen = act(act(act(air, { type: 'pump', step: 'exhaust' }), { type: 'pump', step: 'raise' }), { type: 'pump', step: 'vessel' })
  assert.equal(vesselOpen.mmHg, PRESSURE.air)
  assert.equal(act(vesselOpen, { type: 'seal' }), vesselOpen)
  const low = pump(air, 5)
  assert.ok(low.mmHg < 1 && low.mmHg >= PRESSURE.deep)
  assert.ok(Math.abs(low.mmHg - (PRESSURE.floor + (760 - PRESSURE.floor) * PRESSURE.residual ** 5)) < 1e-10)
  assert.equal(pump(air, 40).mmHg, PRESSURE.floor)
  const sealed = act(low, { type: 'seal' })
  assert.equal(pump(sealed, 2), sealed)
  assert.equal(act(low, { type: 'power' }).mmHg, 760)
  assert.equal(act(sealed, { type: 'fill', gas: 'mercury' }), sealed)
  const cracked = powered(pump(act(air, { type: 'lead', lead: 'base-metal' }), 7))
  assert.equal(cracked.mmHg, 760)
  assert.equal(regime(cracked), 'spark')
})

test('five period gases and the pressure regimes drive different spectra, cell banks and magnetic geometry', () => {
  assert.deepEqual([...GAS_IDS], ['air', 'hydrogen', 'nitrogen', 'co2', 'mercury'])
  assert.equal(new Set(Object.values(GASES).map(g => JSON.stringify(g.spectrum))).size, GAS_IDS.length)
  assert.equal(regime(newTrial()), 'dark')
  assert.deepEqual([0, 2, 3, 4, 5, 6].map(n => regime(powered(pump(newTrial(), n)))),
    ['spark', 'spark', 'streamer', 'striated', 'striated', 'fluorescence'])
  for (const [mmHg, expected] of [[20, 'streamer'], [5, 'striated'], [0.4, 'striated'], [0.399, 'fluorescence']] as const)
    assert.equal(regime({ ...powered(newTrial()), mmHg }), expected)
  for (const battery of ['Bunsen', 'Grove'] as const) for (const cells of [2, 4, 6] as const) {
    const run = prepare('air', act(act(newTrial(), { type: 'battery', battery }), { type: 'cells', cells }))
    assert.equal(run.cells, cells)
    assert.equal(run.battery, battery)
    assert.equal(act(run, { type: 'cells', cells: 2 }), run)
  }
  const deep = powered(pump(newTrial(), 6))
  const n = act(deep, { type: 'magnet', pole: 'north' }), s = act(n, { type: 'magnet', pole: 'south' })
  const reverse = act(n, { type: 'reverse' })
  assert.equal(optics(n).transverse, -optics(s).transverse)
  assert.equal(optics(n).transverse, -optics(reverse).transverse)
  assert.equal(optics(n).cathode, -optics(reverse).cathode)
  assert.equal(optics(n).arch, optics(s).arch)
  assert.notEqual(optics(n).wallShift, optics(s).wallShift)
  assert.equal(optics(act(n, { type: 'power' })).arch, 0)
  assert.ok(optics(prepare('air')).strata > 0)
})

test('sustained glow and platinum deposition depend on elapsed exposure and the active electrode', () => {
  const run = prepare('nitrogen', act(newTrial(), { type: 'cells', cells: 6 }))
  const once = act(run, { type: 'tick', seconds: 3 })
  let split = run
  for (let i = 0; i < 30; i++) split = act(split, { type: 'tick', seconds: 0.1 })
  assert.deepEqual(split.notebook, once.notebook)
  assert.ok(Math.abs(once.deposit[0] - split.deposit[0]) < 1e-10)
  assert.ok(Math.abs(once.phase - split.phase) < 1e-10)
  assert.equal(once.deposit[1], 0)
  assert.equal(act(run, { type: 'tick', seconds: NaN }), run)
  let resumed = act(act(run, { type: 'tick', seconds: 2 }), { type: 'disconnect' })
  resumed = act(act(resumed, { type: 'power' }), { type: 'tick', seconds: 1.5 })
  assert.equal(resumed.notebook.glow, null)
  const reversed = act(act(once, { type: 'reverse' }), { type: 'tick', seconds: 200 })
  assert.equal(reversed.deposit[1], 0.55)
  assert.equal(reversed.deposit[0], once.deposit[0])
  assert.deepEqual(act(prepare('air'), { type: 'tick', seconds: 20 }).deposit, [0, 0])
})

test('the Bonn notebook requires distinct glowing capillaries, a sub-one-Torr hold and a live magnetic trial', () => {
  const plain = powered(pump(newTrial(), 5))
  assert.equal(canLogSpectrum(plain), false)
  assert.equal(act(plain, { type: 'field-note' }), plain)
  let run = prepare('hydrogen')
  run = act(act(run, { type: 'tick', seconds: 3.1 }), { type: 'spectrum' })
  assert.equal(act(run, { type: 'spectrum' }), run)
  run = act(act(run, { type: 'magnet', pole: 'south' }), { type: 'field-note' })
  assert.equal(complete(run.notebook), false)
  run = prepare('mercury', act(act(run, { type: 'disconnect' }), { type: 'new-tube' }))
  assert.equal(complete(act(run, { type: 'spectrum' }).notebook), true)
  const book = act(run, { type: 'spectrum' }).notebook
  assert.deepEqual(parseNotebook(JSON.stringify(book)), book)
  assert.deepEqual(parseNotebook('{oops'), emptyNotebook())
  const invalid = { glow: { ...book.glow, mmHg: 2 }, spectra: [book.spectra[0], book.spectra[0], { gas: 'neon', mmHg: 0.7, cells: 6 }], magnetic: { ...book.magnetic, pole: 'off' } }
  assert.deepEqual(parseNotebook(JSON.stringify(invalid)), { glow: null, spectra: [book.spectra[0]], magnetic: null })
})

test('both full-scale Bonn routes cross the doorway and reach the benches and transfer sign', () => {
  for (const venue of Object.values(VENUES)) {
    assert.ok(venue.routes.canStand({ x: venue.door, z: 0 }))
    assert.ok(!venue.routes.canStand({ x: venue.front / 2 - 0.8, z: 0 }))
    for (const obstacle of venue.obstacles) assert.equal(venue.routes.canStand(obstacle), false)
    for (const start of venue.stops) for (const dest of venue.stops) {
      let from = start.eye
      const path = venue.routes.walkingRoute(from, dest.eye)
      assert.ok(path.length, start.id + ' → ' + dest.id)
      for (const to of path) { assert.ok(venue.routes.clearWalk(from, to)); from = to }
      assert.deepEqual(from, dest.eye)
    }
  }
})
