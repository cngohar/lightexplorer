import assert from 'node:assert/strict'
import { test } from 'node:test'
import { AFTER_OCTOBER, COTTON_CHRONOLOGY, COTTON_CLAIMS, COTTON_ID, COTTON_REFS, OCTOBER_RECORD as record } from '@/data/cotton-thread-era'
import { LIGHT_ERAS } from '@/data/eras'
import { SOURCE_MAP } from '@/data/sources'
import { TECH_NODE_MAP } from '@/data/tech-tree'
import { isEraAccessible, resolveTechTreeStatuses } from '@/lib/tech-tree'
import { WORKSHOPS } from '../../gateway/workshops'
import type { CampusPoint } from '../campus/campus-position'
import { LAB, STAIR } from '../regulator/regulator-layout'
import { freshPost, secure } from '../regulator/regulator-model'
import { BRICK, GLASS, ROUTES, STOPS, TABLES, areaAt } from './cotton-layout'
import { MODEL, SPECIMENS, advanceRun, exhaust, mirrorSpot, notebookRows, notebookTime, postJitter, replayDuration, resistance } from './cotton-model'
import { baked, emptyStudy, restoreStudy, studyReducer, type Action, type Study } from './cotton-study'

function actions(s: Study, ...steps: Action[]) { return steps.reduce(studyReducer, s) }
function mount() {
  return actions(emptyStudy(), { type: 'cutLeads' }, { type: 'loop', winding: 'CW' }, { type: 'lock' },
    { type: 'solder' }, { type: 'shake' }, { type: 'cutThread' }, { type: 'platinumA' }, { type: 'platinumB' })
}
function cottonBatch() {
  let s = actions(mount(), { type: 'closeChamber' })
  for (const seconds of MODEL.holds) s = actions(s, { type: 'heat' }, { type: 'advance', seconds })
  return s
}
function prepared() {
  return actions(cottonBatch(), { type: 'replay', specimen: 'oil' }, { type: 'advance', seconds: replayDuration('oil') },
    { type: 'seat' }, { type: 'fuse' })
}
function exhausted() {
  return actions(prepared(), { type: 'rough' }, { type: 'advance', seconds: 20 }, { type: 'warm' }, { type: 'advance', seconds: 20 })
}
test('both gateway launchers open a distinct optional workshop and either completion path researches it', () => {
  assert.equal(LIGHT_ERAS.find(e => e.id === COTTON_ID)?.visual, COTTON_ID)
  assert.equal(WORKSHOPS[COTTON_ID].view, COTTON_ID)
  const node = TECH_NODE_MAP[COTTON_ID]
  assert.deepEqual([node.eraId, node.buildState, node.col, node.row], [COTTON_ID, 'built-era', 2, 2.55])
  assert.ok(isEraAccessible(COTTON_ID, resolveTechTreeStatuses({}, [], false, { 'copper-leads-1879': 1 }), false))
  assert.equal(resolveTechTreeStatuses({}, [], false, { 'davy-platinum-fusion': 1 })['edison-1879'], 'available')
  assert.equal(resolveTechTreeStatuses({}, [], false, { [COTTON_ID]: 1 })[COTTON_ID], 'researched')
  assert.equal(resolveTechTreeStatuses({ 'shift-1879': 1 }, [], false)[COTTON_ID], 'researched')
  assert.equal(WORKSHOPS['edison-1879'].view, 'lab')
})
test('both doors, the stair and all working positions are connected in both directions without crossing solids', () => {
  for (const [a, b] of [[STOPS.yard, STOPS.wire], [STOPS.wire, STOPS.bake], [STOPS.bake, STOPS.pump],
    [STOPS.pump, STOPS.battery], [STOPS.battery, STOPS.yard], [STOPS.glass, STOPS.office], [STOPS.office, STOPS.stair]]) {
    for (const [from, to] of [[a, b], [b, a]]) {
      let p: CampusPoint = { ...from.eye }
      const path = ROUTES.walkingRoute(p, to.eye)
      assert.ok(path.length, from.name + ' to ' + to.name)
      const areas = new Set([areaAt(p)])
      for (const waypoint of path) {
        const dx = waypoint.x - p.x, dz = waypoint.z - p.z, n = Math.max(1, Math.ceil(Math.hypot(dx, dz) / 0.09))
        for (let i = 0; i < n; i++) {
          p = ROUTES.moveVisitor(p, dx / n, dz / n)
          areas.add(areaAt(p))
        }
        assert.ok(Math.hypot(p.x - waypoint.x, p.z - waypoint.z) < 0.001,
          `${from.id} → ${to.id}: manual walking reached ${JSON.stringify(p)} en route to ${JSON.stringify(waypoint)}`)
      }
      assert.equal(p.level, to.eye.level)
      if (from.eye.level !== to.eye.level) assert.ok(areas.has('Laboratory stair'))
      if ([from, to].includes(STOPS.pump)) assert.ok(areas.has('Böhm’s Glass House'))
    }
  }
  assert.ok(Math.abs(ROUTES.floorHeight({ x: STAIR.x, z: (STAIR.bottom + STAIR.top) / 2 }) - LAB.upper / 2) < 1e-9)
  for (const p of [BRICK.shop, BRICK.office, TABLES.pump, { x: GLASS.x + 2, z: 0 }, { x: 2, z: 0 },
    { x: GLASS.x, z: -4, level: 1 }, { ...TABLES.battery, level: 1 }]) assert.equal(ROUTES.canStand(p), false)
})
test('both external posts pass the vibration check before each end of the straight thread is fastened to platinum', () => {
  let s = actions(emptyStudy(), { type: 'lock' }, { type: 'solder' }, { type: 'platinumB' }, { type: 'closeChamber' })
  assert.deepEqual(s, emptyStudy())
  s = actions(s, { type: 'cutLeads' }, { type: 'loop', winding: 'CCW' }, { type: 'lock' }, { type: 'solder' }, { type: 'shake' })
  assert.equal(s.checked, false)
  for (const t of [0, 1, 6, 9]) assert.ok(postJitter(s.post, t) >= MODEL.slipMin && postJitter(s.post, t) <= MODEL.slipMax)
  s = actions(s, { type: 'loop', winding: 'CW' }, { type: 'lock' }, { type: 'shake' }, { type: 'cutThread' })
  assert.equal(s.mount, 'spool')
  s = actions(s, { type: 'solder' }, { type: 'shake' }, { type: 'cutThread' }, { type: 'platinumB' })
  assert.deepEqual([s.checked, s.mount, s.completed], [true, 'cut', 0])
  s = actions(s, { type: 'platinumA' }, { type: 'platinumB' })
  assert.deepEqual(s, mount())
  assert.equal(s.completed, 1)
  assert.ok(secure(s.post))
  assert.equal(postJitter(s.post, 1), 0)
})
test('the four manually started cotton heats and the October 21 specimens have independent outcomes', () => {
  let s = actions(mount(), { type: 'heat' }, { type: 'advance', seconds: 200 })
  assert.equal(s.bakeStage, 0)
  s = actions(s, { type: 'closeChamber' }, { type: 'heat' }, { type: 'advance', seconds: 200 })
  assert.equal(s.bakeStage, 1)
  s = cottonBatch()
  assert.equal(baked(s), true)
  assert.equal(s.completed, 1)
  for (const specimen of ['tar', 'paper', 'clay', 'staged', 'oil'] as const) {
    s = actions(s, { type: 'replay', specimen }, { type: 'advance', seconds: replayDuration(specimen) })
    assert.ok(s.observed.includes(specimen))
    assert.equal(s.completed, specimen === 'oil' ? 2 : 1)
  }
  assert.equal(s.bakeStage, 4)
  s = actions(s, { type: 'tap', cells: 9 }, { type: 'connect' }, { type: 'power' })
  assert.deepEqual([s.run.phase, s.benchmarkLogged, s.globe, record.comparisonDegrees], ['benchmark', true, 'empty', 43])
  s = actions(s, { type: 'tap', cells: 18 }, { type: 'power' })
  assert.equal(s.run.phase, 'idle')
  assert.equal(s.connected, false)
})
test('roughing precedes warm Sprengel exhaustion, and an open globe or an early seal oxidizes on power-up', () => {
  const ready = prepared(), rough = studyReducer(ready, { type: 'rough' })
  assert.equal(studyReducer(ready, { type: 'warm' }), ready)
  const p1 = exhaust('roughing', MODEL.airTorr, 1)
  assert.ok(p1.torr > MODEL.roughTorr && p1.torr < MODEL.airTorr)
  assert.ok(Math.abs(exhaust(p1.globe, p1.torr, 1).torr - exhaust('roughing', MODEL.airTorr, 2).torr) < 1e-9)
  for (const s of [rough, studyReducer(rough, { type: 'seal' }), studyReducer(rough, { type: 'advance', seconds: 30 })]) {
    const fail = actions(s, { type: 'connect' }, { type: 'power' })
    assert.equal(fail.run.phase, 'oxidized')
    assert.equal(fail.completed, 2)
    const retry = actions(fail, { type: 'newGlobe' }, { type: 'seat' }, { type: 'fuse' })
    assert.deepEqual([retry.globe, retry.torr, retry.connected], ['open', MODEL.airTorr, false])
  }
  const s = exhausted()
  assert.deepEqual([s.globe, s.torr], ['exhausted', MODEL.floorTorr])
  assert.ok(s.torr < MODEL.highTorr)
  assert.equal(actions(s, { type: 'seal' }).completed, 3)
})
test('the 18-cell run steps inside the first half hour, waits for the boost and fractures one hour later', () => {
  let s = actions(exhausted(), { type: 'seal' }, { type: 'connect' }, { type: 'power' })
  assert.equal(s.run.phase, 'burning')
  const spot = mirrorSpot(s.run, s.post)
  for (const [seconds, speed] of [[1800, '1×'], [0.5, '1 h/s'], [0.125, '4 h/s']] as const) {
    assert.equal(advanceRun(s.run, speed, seconds).hours, record.riseHours)
  }
  assert.equal(resistance(0, s.post), 113)
  s = actions(s, { type: 'advance', seconds: 0.5 }, { type: 'boost' })
  assert.equal(s.run.phase, 'burning')
  assert.equal(resistance(s.run.hours, s.post), 140)
  assert.ok(mirrorSpot(s.run, s.post) < spot)
  for (let h = 0.5; h <= 13.5; h += 0.1) assert.ok(Math.abs(resistance(h, s.post) - 140) <= MODEL.noiseOhms)
  s = actions(s, { type: 'speed', speed: '4 h/s' }, { type: 'advance', seconds: 300 })
  assert.deepEqual([s.run.hours, s.run.phase, s.completed], [13.5, 'awaiting', 3])
  assert.deepEqual(restoreStudy(JSON.stringify(s)).run, s.run)
  s = actions(s, { type: 'boost' }, { type: 'advance', seconds: 0.125 })
  assert.deepEqual([s.run.hours, s.run.phase, s.completed], [14, 'boosted', 3])
  s = actions(restoreStudy(JSON.stringify(s)), { type: 'advance', seconds: 20 })
  assert.deepEqual([s.run.hours, s.run.phase, s.completed], [14.5, 'cracked', 4])
  assert.equal(mirrorSpot(s.run, s.post), 0)
  const rows = notebookRows(s.run, s.post)
  assert.deepEqual(rows.slice(0, 2).map(r => [notebookTime(r.hours), r.ohms]), [['1:30 AM', 113], ['2:00 AM', 140]])
  assert.deepEqual(rows.slice(-2).map(r => notebookTime(r.hours)), ['3:00 PM', '4:00 PM'])
  s = actions(s, { type: 'newSpecimen' }, { type: 'cutLeads' }, { type: 'cutThread' })
  assert.equal(s.completed, 4)
  assert.equal(s.mount, 'cut')
  assert.deepEqual(s.post, { ...freshPost(), cut: true })
  assert.deepEqual(restoreStudy(JSON.stringify(s)).filedRows, rows)
})
test('the notebook restores partial work, rejects damaged measurements and resolves its historical sources', () => {
  const s = actions(prepared(), { type: 'rough' }, { type: 'advance', seconds: 1 })
  assert.deepEqual(restoreStudy(JSON.stringify(s)), s)
  for (const raw of ['{', '{}', JSON.stringify({ ...s, torr: -1 }), JSON.stringify({ ...s, run: null })]) {
    assert.deepEqual(restoreStudy(raw), emptyStudy())
  }
  assert.equal(COTTON_CLAIMS.run.tag, 'Documented (primary)')
  assert.equal(COTTON_CLAIMS.cells.tag, 'Approximate')
  assert.equal(COTTON_CLAIMS.hookup.tag, 'Interpretive')
  assert.equal(COTTON_CLAIMS.cottonSchedule.tag, 'Interpretive')
  assert.equal(MODEL.tag, 'Simulated')
  for (const { evidence } of Object.values(SPECIMENS)) assert.equal(evidence.tag, 'Documented (primary)')
  for (const ref of COTTON_REFS) assert.ok(SOURCE_MAP[ref], ref)
  assert.ok(!COTTON_CHRONOLOGY.some(row => row.evidence.text.includes('p. 119')))
  assert.ok(AFTER_OCTOBER[0].evidence.text.includes('p. 119'))
})
