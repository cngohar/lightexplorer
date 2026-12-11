import assert from 'node:assert/strict'
import { test } from 'node:test'
import { CHRONOLOGY, CLAIMS, REGULATOR_ID, REGULATOR_REFS } from '@/data/regulator-era'
import { LIGHT_ERAS } from '@/data/eras'
import { SOURCE_MAP } from '@/data/sources'
import { TECH_NODE_MAP } from '@/data/tech-tree'
import { isEraAccessible, resolveTechTreeStatuses } from '@/lib/tech-tree'
import { WORKSHOPS } from '../../gateway/workshops'
import { VisitorWork, workSpot } from '../campus/visitor-work'
import { LAB, ROUTES, STAIR, STOPS, TABLES, areaAt } from './regulator-layout'
import { INITIAL_SETUP, MODEL, TAPS, advanceThermal, coldRun, freshPost, slips, type Post, type Setup } from './regulator-model'
import { emptyStudy, newVisit, restoreStudy, studyReducer, type Action } from './regulator-study'

const prepared: Post = { cut: true, end: 'loop', winding: 'CW', fastener: 'soldered' }
function simulate(setup: Partial<Setup>, seconds = 10, post = prepared) {
  return advanceThermal({ ...coldRun(), status: 'running' }, { ...INITIAL_SETUP, ...setup }, post, seconds).run
}
test('the workshop opens from both gateways and preserves existing Menlo research and campaign access', () => {
  const node = TECH_NODE_MAP[REGULATOR_ID], era = LIGHT_ERAS.find(e => e.visual === REGULATOR_ID)
  assert.equal(node.eraId, era?.visual)
  assert.equal(node.buildState, 'built-era')
  assert.equal(WORKSHOPS[REGULATOR_ID].view, REGULATOR_ID)
  assert.equal(WORKSHOPS['edison-1879'].view, 'lab')
  assert.deepEqual(node.prerequisites, ['swan-1878'])
  const davy = resolveTechTreeStatuses({ 'davy-platinum-fusion': 1 }, [], false)
  assert.equal(davy[REGULATOR_ID], 'locked')
  assert.equal(davy['edison-1879'], 'available')
  for (const statuses of [resolveTechTreeStatuses({}, [], true), resolveTechTreeStatuses({ 'swan-carbon-1878': 1 }, [], false)]) {
    assert.ok(isEraAccessible(REGULATOR_ID, statuses, false))
  }
  for (const id of ['regulator-comparison', 'shift-1879']) assert.equal(resolveTechTreeStatuses({ [id]: 1 }, [], false)[REGULATOR_ID], 'researched')
  assert.equal(resolveTechTreeStatuses({}, [], false, { [REGULATOR_ID]: 1 })[REGULATOR_ID], 'researched')
})
test('all claims and dates resolve to the source register and model-only taps stay labelled', () => {
  for (const ref of REGULATOR_REFS) assert.ok(SOURCE_MAP[ref], ref)
  assert.equal(CLAIMS.mirror.tag, 'Approximate')
  assert.equal(CLAIMS.winding.tag, 'Interpretive')
  assert.equal(CLAIMS.traces.tag, 'Interpretive')
  assert.equal(CLAIMS.model.tag, MODEL.tag)
  assert.deepEqual(TAPS.filter(t => t.label.startsWith('Simulated')).map(t => t.cells), [12, 24])
  assert.deepEqual(TAPS.filter(t => t.label.includes('post-window')).map(t => t.cells), [9, 18])
  assert.ok(CHRONOLOGY.some(([date]) => date.includes('May 1879 · Epilogue')))
  assert.ok(CHRONOLOGY.some(([date]) => date.includes('Aug 1879 · Retrospective')))
})
test('manual and assisted paths pass through the door, four rooms and stair in both directions', () => {
  const visited = new Set<string>()
  for (const from of Object.values(STOPS)) for (const to of Object.values(STOPS)) {
    let p = { ...from.eye }, height = ROUTES.floorHeight(p)
    const route = ROUTES.walkingRoute(p, to.eye)
    assert.ok(route.length, from.name + ' → ' + to.name)
    for (const leg of route) {
      const n = Math.max(1, Math.ceil(Math.hypot(leg.x - p.x, leg.z - p.z) / 0.085))
      const dx = (leg.x - p.x) / n, dz = (leg.z - p.z) / n
      for (let i = 0; i < n; i++) {
        p = ROUTES.moveVisitor(p, dx, dz)
        assert.ok(ROUTES.canStand(p))
        assert.ok(Math.abs(ROUTES.floorHeight(p) - height) < 0.08, 'no floor jumps')
        height = ROUTES.floorHeight(p)
        if (from === STOPS.yard && to === STOPS.wire) visited.add(areaAt(p))
      }
      assert.ok(Math.hypot(leg.x - p.x, leg.z - p.z) < 0.001, from.name + ' → ' + to.name)
    }
    assert.equal(p.level, to.eye.level)
  }
  assert.deepEqual([...visited], ['Laboratory yard', 'Front office', 'Library', 'Model room', 'Rear machine shop', 'Laboratory stair', 'Upstairs laboratory'])
  assert.ok(!ROUTES.canStand({ x: 2, z: 0 }))
  assert.ok(!ROUTES.canStand({ x: STAIR.x + STAIR.half, z: STAIR.bottom - 1 }))
  assert.ok(!ROUTES.canStand({ ...STOPS.yard.eye, level: 1 }))
})
test('bench work reaches the apparatus on the upper floor and cancellation cannot apply an action', () => {
  for (const id of Object.keys(TABLES) as (keyof typeof TABLES)[]) {
    const work = new VisitorWork(), table = TABLES[id], p = { ...STOPS[id].eye }
    const hand = workSpot(table.x, LAB.upper + 1.02, table.z + 0.08)
    let touches = 0
    work.handle(hand, () => { touches++ }); work.cancel()
    work.handle(hand, () => { touches++; assert.ok(work.hand.distanceTo(hand.hand) < 0.001) })
    for (let i = 0; i < 250 && work.active; i++) work.advance(p, ROUTES.floorHeight(p), ROUTES, 0.04, false)
    assert.equal(touches, 1, id)
    assert.equal(p.level, 1)
  }
})
test('loops, lock-nuts and solder are ordered, with modeled slips on loose and reverse-wound leads', () => {
  let state = newVisit()
  const act = (action: Action) => { state = studyReducer(state, action) }
  act({ type: 'lock' }); act({ type: 'solder' }); act({ type: 'shake' })
  assert.deepEqual(state.study.post, freshPost())
  act({ type: 'cut' }); act({ type: 'form', end: 'loop', winding: 'CCW' }); act({ type: 'lock' }); act({ type: 'solder' }); act({ type: 'shake' })
  assert.equal(state.study.completed, 0)
  for (const p of [state.study.post, { ...prepared, fastener: 'thumb' } as Post]) {
    const run = simulate({}, MODEL.step, p)
    assert.ok(slips(p)); assert.ok(run.postSlipActive)
    const spike = run.postResistance - MODEL.postOhms[p.fastener]
    assert.ok(spike >= MODEL.slipMinOhms && spike <= MODEL.slipMaxOhms)
  }
  act({ type: 'form', end: 'loop', winding: 'CW' }); act({ type: 'lock' }); act({ type: 'shake' })
  assert.equal(state.study.completed, 0)
  act({ type: 'solder' }); act({ type: 'shake' })
  assert.deepEqual(state.study.post, prepared); assert.equal(state.study.completed, 1)
})
test('fixed steps give identical temperatures, contacts and a bounded chronological trace across render cadences', () => {
  const setup: Setup = { ...INITIAL_SETUP, variant: 'us-214636', gap: 50 }
  const whole = simulate(setup, 36)
  let split: ReturnType<typeof coldRun> = { ...coldRun(), status: 'running' }
  for (let i = 0; i < 900; i++) {
    split = advanceThermal(split, setup, prepared, 0.011).run
    split = advanceThermal(split, setup, prepared, 0.029).run
  }
  assert.equal(whole.steps, 1800)
  assert.equal(split.steps, whole.steps)
  assert.equal(split.spiralKelvin, whole.spiralKelvin)
  assert.equal(split.actuatorKelvin, whole.actuatorKelvin)
  assert.deepEqual(split.trace, whole.trace)
  assert.equal(whole.trace.length, MODEL.traceCapacity)
  assert.equal(whole.nextSample, 60)
  assert.ok(whole.closures > 2)
  assert.equal(whole.chatterCount, 0)
})
test('supply, actuator, jacket and gap affect the model, including fallback when a primary contact fails', () => {
  const baseline = simulate({})
  assert.equal(baseline.status, 'fused')
  assert.equal(baseline.actuatorKelvin, MODEL.ambientK)
  const wire = { variant: 'us-214636', gap: 50 } as const, air = { variant: 'us-214637', gap: 50 } as const
  assert.ok(simulate({ ...wire, gap: 25 }).chatterCount > 0)
  for (const base of [wire, air]) {
    for (const gap of [MODEL.chatterGap, 50, MODEL.lateGap]) assert.equal(simulate({ ...base, gap }).status, 'running')
    assert.equal(simulate({ ...base, gap: 90 }).status, 'fused')
  }
  assert.ok(simulate({ ...wire, mode214636: 'radiated-heat' }).firstTrip! > simulate(wire).firstTrip!)
  assert.notEqual(simulate({ ...wire, alumJacket: true }).peakKelvin, simulate(wire).peakKelvin)
  assert.notEqual(simulate({ ...air, mode214637: 'mercury' }).firstTrip, simulate(air).firstTrip)
  assert.notEqual(simulate({ ...air, lag: 1.5 }).firstTrip, simulate(air).firstTrip)
  assert.notEqual(simulate({ chemistry: 'bunsen' }, 0.1).current, simulate({}, 0.1).current)
  assert.notEqual(simulate({ cells: 12 }, 0.1).current, simulate({}, 0.1).current)
  assert.notEqual(simulate({ conductor: 'platinum-iridium' }, 0.1).resistance, simulate({}, 0.1).resistance)
  const backupTrip = simulate({ ...air, primaryFault: true }).firstTrip!
  assert.ok(backupTrip > simulate(air).firstTrip!)
  const backup = simulate({ ...air, primaryFault: true }, backupTrip)
  assert.ok(backup.backupContactClosed && backup.shuntClosed)
})
test('four guided trials require matched wire and diaphragm runs before sandbox unlock, with cold reloads', () => {
  let state = newVisit()
  const act = (action: Action) => { state = studyReducer(state, action) }
  const advance = (seconds: number) => act({ type: 'advance', seconds })
  act({ type: 'setup', changes: { cells: 24, chemistry: 'bunsen', mode214636: 'radiated-heat' } })
  assert.deepEqual(state.study.setup, INITIAL_SETUP)
  for (const action of [{ type: 'cut' }, { type: 'form', end: 'loop', winding: 'CW' }, { type: 'lock' }, { type: 'solder' }, { type: 'shake' }] as const) act(action)
  act({ type: 'power' }); advance(8)
  assert.equal(state.study.completed, 2); assert.ok(state.study.rows.some(r => r.event === 'Fusion'))
  act({ type: 'setup', changes: { variant: 'us-214636', gap: 50 } }); act({ type: 'power' }); advance(4)
  act({ type: 'power' }); assert.equal(state.study.completed, 2)
  act({ type: 'power' }); advance(8); assert.equal(state.study.completed, 3)
  act({ type: 'setup', changes: { variant: 'us-214637', gap: 45 } }); act({ type: 'power' }); advance(10)
  act({ type: 'file' }); assert.equal(state.study.air, null); assert.equal(state.study.completed, 3)
  act({ type: 'power' }); act({ type: 'setup', changes: { gap: 50 } }); act({ type: 'power' }); advance(10)
  assert.ok(state.study.air)
  state = newVisit(restoreStudy(JSON.stringify(state.study)))
  assert.equal(state.run.status, 'idle'); assert.equal(state.study.completed, 3)
  act({ type: 'file' }); assert.equal(state.study.completed, 4)
  act({ type: 'setup', changes: { cells: 24, conductor: 'platinum-iridium', lag: 2, mode214637: 'mercury' } })
  assert.equal(state.study.setup.cells, 24)
  assert.deepEqual(restoreStudy(JSON.stringify(state.study)), state.study)
  assert.deepEqual(restoreStudy('{'), emptyStudy())
  const malformed = restoreStudy('{"completed":4,"setup":{"cells":-99,"gap":-5},"rows":[null,{}]}')
  assert.ok(malformed.completed < 3)
  assert.deepEqual(malformed.setup, INITIAL_SETUP); assert.deepEqual(malformed.rows, [])
})
