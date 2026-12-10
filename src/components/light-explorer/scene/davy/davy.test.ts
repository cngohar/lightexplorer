import assert from 'node:assert/strict'
import { test } from 'node:test'
import { DAVY_BOOKENDS } from '@/data/davy-bookends'
import type { Specimen } from '@/data/davy-era'
import { evaluateObservations, markPrologueSeen, prologueSeen, shouldOpenEpilogueOnExit, shouldPromptEpilogueOnBack } from './davy-bookends'
import {
  advanceDavy, batteryReady, chargedCount, chooseSpecimen, CLAMPS, closeOrOpen, currentAmps, hasStarted, isActive, LINKS,
  luminousFlux, newExperiment, nextStation, procedureStep, seatSpecimen, toggleLink, togglePour, trialResult, TROUGHS, turnClamp, type DavyRun,
} from './davy-simulation'
import { AISLES, DESTINATIONS, GALLERY_Y, PLATE_SIDE, R, RISE, ROOMS, STAIR, STATIONS, STEEL_LENGTH, STREET_FRONT, THEATRE, elevation, ft, stationInReach, walkSurface } from './davy-layout'
import { NEW_VISIT, davyObjective, objectiveAchieved } from './davy-objectives'
import { WALK_TARGETS, walkingRoute, type WalkTarget } from './davy-route'
import { prepareCharge, reserve } from '../voltaic/battery-charge'

test('the measured spaces are in metres and every destination lands on walkable floor', () => {
  assert.equal(2 * R, ft(60))
  assert.equal(THEATRE.apron, ft(15))
  assert.equal(THEATRE.passage, ft(8))
  assert.equal(THEATRE.lantern, ft(15))
  assert.ok(Math.abs(PLATE_SIDE - 0.1016) < 1e-10)
  assert.equal(STEEL_LENGTH, PLATE_SIDE)
  assert.ok(GALLERY_Y - 0.29 - 0.32 * THEATRE.pitRows > 2, 'headroom beneath the gallery at the top tread')
  assert.equal(AISLES.length, 4)
  assert.deepEqual([THEATRE.pitRows, THEATRE.galleryRows], [11, 3])
  for (const [id, width, depth] of [['repository', 44, 33], ['reading', 26, 24]] as const) {
    const room = ROOMS.find((r) => r.id === id)!
    assert.ok(Math.abs(room.x1 - room.x0 - ft(width)) < 1e-6 && Math.abs(room.z1 - room.z0 - ft(depth)) < 1e-6)
  }
  for (const p of DESTINATIONS) assert.ok(walkSurface(p.x, p.z, elevation(p.level)), p.id)
})

type Point = [number, number]
function walk(start: Point, elevation: number, waypoints: Point[]) {
  let [x, z] = start, y = elevation
  for (const [tx, tz] of waypoints) {
    const count = Math.max(1, Math.ceil(Math.hypot(tx - x, tz - z) / 0.04)), fromX = x, fromZ = z
    for (let i = 1; i <= count; i++) {
      x = fromX + (tx - fromX) * i / count; z = fromZ + (tz - fromZ) * i / count
      const floor = walkSurface(x, z, y)
      assert.ok(floor, 'Blocked at ' + [x, y, z].map((n) => n.toFixed(2)).join(', '))
      y = floor.y
    }
  }
  return y
}
function upstairs(left: number): Point[] {
  const first = left + STAIR.width / 2, second = first + STAIR.width
  return [[first, -11.65], [first, -4.8], [second, -4.8], [second, -11.65]]
}
test('street, stage, battery, archive, repository and laboratory connect via real doors and stairs', () => {
  const house = upstairs(-17.6)
  const threshold: Point[] = [[4.3, -11.65], [-14.5, -11.65]]
  const stage: Point[] = [[5, -11.65], [5, -9.5], [2.65, -9.5], [2.65, -2.0], [2.65, -0.78], [0, -0.78]]
  assert.equal(walk([4.3, -24], -RISE, [...threshold, ...house, ...stage]), 0)
  assert.equal(walk([-14.5, -11.65], -RISE, [...house.toReversed(), [4.56,-11.65], [4.56,-0.7]]), -2 * RISE)
  assert.equal(walk([4.3,-24], -RISE, [[4.3,-11.65],[4.56,-11.65],[4.56,-0.65]]), -RISE)
  assert.equal(walk([4.3, -24], -RISE, [[4.3, -16.2], [0.25, -16.2], [-1, -15.5], [-3.65, -15.2]]), -RISE)
  assert.equal(walk([2.65,-2], 0, [[2.65,-6.13],[0,-6.13]]), 0)
  assert.equal(walkSurface(0, -THEATRE.apron, 0), null, 'the fireplace wall blocks passage')
  assert.equal(walkSurface(0, -7.64, 0), null, 'the battery table blocks passage')
  assert.equal(walkSurface(-2.55, 3.65, -RISE), null, 'a repository column blocks passage')
  assert.equal(walkSurface(5.9, 0.54, -2 * RISE), null, 'a furnace blocks passage')
})
test('the dedicated street stair reaches the gallery, and all four pit aisles reach the passage', () => {
  const stone = upstairs(11.45)
  const gallery: Point[] = [[10.25, -11.65],[10.25,0.67],[6.58,0.67]]
  assert.equal(walk([12.6,-24],-RISE,[...stone,...stone,...gallery]), GALLERY_Y)
  for (const a of AISLES) assert.equal(walk([0,0], 0, [[(R-0.25)*Math.cos(a),(R-0.25)*Math.sin(a)]]), 0)
})
test('the two street doors work in both directions, retaining wall collisions between them', () => {
  for (const x of [4.3, 12.6]) {
    assert.equal(walk([x, -29.5], -RISE, [[x, -18], [x, -29.5]]), -RISE)
  }
  assert.equal(walkSurface(7, -20.04, -RISE), null)
})

test('objective directions lead through walkable doors and stairs from every marked room', () => {
  for (const place of DESTINATIONS) {
    const start = { x: place.x, y: elevation(place.level), z: place.z }
    for (const id of Object.keys(WALK_TARGETS) as WalkTarget[]) {
      const route = walkingRoute(start, id)
      if (id === 'exit') assert.ok(route.at(-1)!.z < STREET_FRONT)
      else assert.equal(route.at(-1), WALK_TARGETS[id], place.label + ' to ' + id)
      assert.equal(walk([start.x, start.z], start.y, route.map((p) => [p.x, p.z])), WALK_TARGETS[id].y)
    }
  }
  for (const [x, y, z] of [[-2, 0, -8], [-3.2, -RISE, -17.6], [13.9, -RISE, -13.6], [-6, -RISE, -7.5], [-7.3, -2 * RISE, -16.5]]) {
    const route = walkingRoute({ x, y, z }, 'battery')
    assert.equal(route.at(-1), WALK_TARGETS.battery)
    assert.equal(walk([x, z], y, route.map((p) => [p.x, p.z])), 0)
  }
  assert.equal(walkingRoute({ x: 12.6, y: -RISE, z: STREET_FRONT + 1 }, 'exit').at(-1)?.label, 'Gallery street door')
  for (const [start, target] of [['entrance', 'battery'], ['stage', 'folio']] as const) {
    const route = walkingRoute(WALK_TARGETS[start], target)
    assert.ok(route.some((p) => p.label === 'House staircase'))
    assert.ok(route.every((p) => p.z >= STREET_FRONT), 'Keep the indoor route inside')
  }
})

test('station controls require the right floor, room and physical reach', () => {
  for (const s of STATIONS) {
    const p = { x: s.x, z: s.z, y: elevation(s.level) }
    assert.equal(stationInReach(p, s.room), s.id)
    assert.equal(stationInReach(p, 'Adjacent passage'), null)
    assert.equal(stationInReach({ ...p, y: p.y - RISE }, s.room), null)
    assert.equal(stationInReach({ ...p, z: p.z + 20 }, s.room), null)
  }
})

function preparedBatch() {
  let run = newExperiment()
  for (const bank of TROUGHS) run = prepareCharge(run,'wood',{ type:'plates', bank })
  for (const measure of ['water','nitric'] as const) run = prepareCharge(run,'wood',{ type:'measure', measure })
  return run
}
function drawJug(run: DavyRun) {
  return prepareCharge(run,'wood',{ type:'draw' })
}
function fullBoxes() {
  return TROUGHS.reduce((run, id) => advanceDavy(togglePour(drawJug(run), id), 2), preparedBatch())
}
function connectedBank() {
  return LINKS.reduce(toggleLink, fullBoxes())
}
function fasten(run: DavyRun, specimen: Specimen) {
  return CLAMPS.reduce(turnClamp, seatSpecimen(chooseSpecimen(run, specimen)))
}
test('the objective follows a platinum visit from the pavement through the ledger and back outside', () => {
  let run = newExperiment()
  const inside = { ...NEW_VISIT, entered: true }
  assert.equal(davyObjective(run, null, NEW_VISIT).id, 'enter')
  assert.equal(davyObjective(run, null, inside).target, 'battery')
  assert.equal(davyObjective(run, 'battery', inside).id, 'plates')
  for (const bank of TROUGHS) run = prepareCharge(run,'wood',{ type:'plates', bank })
  assert.equal(davyObjective(run, 'battery', inside).id, 'mix')
  run = preparedBatch()
  assert.equal(davyObjective(run, 'battery', inside).id, 'draw')
  run = drawJug(run)
  assert.equal(davyObjective(run, 'battery', inside).id, 'fill')
  run = advanceDavy(togglePour(run, 'IV'), 0.8)
  assert.deepEqual(davyObjective(run, 'battery', inside).progress?.parts, [0, 0, 0, 0.5])
  run = fullBoxes()
  assert.ok(objectiveAchieved('fill', run, 'battery', inside))
  assert.equal(davyObjective(run, 'battery', inside).id, 'link')
  run = connectedBank()
  assert.equal(davyObjective(run, 'battery', inside).target, 'tray')
  assert.equal(davyObjective(run, 'tray', inside).id, 'choose')
  run = chooseSpecimen(run, 'platinum')
  assert.equal(davyObjective(run, 'tray', inside).target, 'stage')
  assert.equal(davyObjective(run, 'stage', inside).id, 'place')
  run = turnClamp(seatSpecimen(run), 'Right')
  assert.deepEqual(davyObjective(run, 'stage', inside).progress?.parts, [0, 1])
  run = turnClamp(run, 'Left')
  assert.equal(davyObjective(run, 'stage', inside).id, 'contact')
  run = closeOrOpen(run)
  assert.equal(davyObjective(run, 'stage', inside).id, 'observe')
  run = advanceDavy(run, 10)
  const fused = { ...inside, fused: true }
  assert.equal(davyObjective(run, 'stage', fused).target, 'folio')
  assert.equal(davyObjective(run, 'folio', fused).id, 'read')
  assert.equal(davyObjective(run, 'folio', { ...fused, readFolio: true }).target, 'exit')
  assert.equal(davyObjective(run, null, { ...fused, left: true }).id, 'finished')
})

test('detours, circuit interruptions and secondary observations give the next actionable objective', () => {
  const visit = { ...NEW_VISIT, entered: true }
  const partial = advanceDavy(togglePour(newExperiment(), 'I'), 0.5)
  assert.equal(davyObjective(partial, null, visit).id, 'find-battery')
  assert.equal(objectiveAchieved('fill', partial, null, visit), false)
  const live = closeOrOpen(fasten(connectedBank(), 'platinum'))
  const loose = turnClamp(live, 'Left')
  assert.equal(davyObjective(loose, 'stage', visit).id, 'clamp')
  assert.equal(objectiveAchieved('observe', loose, 'stage', visit), false)
  assert.equal(davyObjective(closeOrOpen(live), 'stage', visit).id, 'contact')
  const unlinked = toggleLink(live, 'I–II')
  assert.equal(davyObjective(unlinked, 'stage', visit).id, 'find-battery')
  assert.equal(davyObjective(unlinked, 'battery', visit).id, 'link')
  const repaired = toggleLink(unlinked, 'I–II')
  assert.equal(davyObjective(repaired, 'battery', visit).id, 'find-bench')
  for (const specimen of ['steel', 'copper', 'charcoal'] as const) {
    const result = advanceDavy(closeOrOpen(fasten(connectedBank(), specimen)), 12)
    assert.equal(davyObjective(result, 'stage', visit).target, 'tray')
    assert.equal(davyObjective(result, 'tray', visit).id, 'choose')
    assert.equal(objectiveAchieved('choose', result, 'tray', visit), false)
    assert.equal(davyObjective(chooseSpecimen(result, 'platinum'), 'tray', visit).target, 'stage')
  }
})
test('the jug can be paused, redirected and resumed without losing liquid or requiring a specimen', () => {
  const empty = newExperiment()
  assert.equal(hasStarted(empty), false)
  assert.equal(reserve(empty, 'wood'), 0)
  const water = prepareCharge(empty, 'wood', { type: 'measure', measure: 'water' })
  assert.equal(reserve(water, 'wood'), 400 / 101)
  assert.equal(drawJug(water), water)
  assert.equal(togglePour(empty,'I'), empty)
  assert.equal(drawJug(empty),empty)
  assert.equal(prepareCharge(empty,'wood',{ type:'measure', measure:'nitric' }),empty)
  const prepared = preparedBatch()
  assert.equal(prepareCharge(prepared,'wood',{ type:'measure', measure:'sulphuric' }),prepared)
  const dry = drawJug({ ...prepared, installed: [] })
  assert.equal(togglePour(dry,'I'),dry)
  let run = togglePour(drawJug(prepared), 'I')
  assert.equal(hasStarted(run), true)
  run = advanceDavy(run, 0.4)
  assert.equal(run.levels.I, 0.25)
  run = togglePour(run, 'I')
  assert.equal(isActive(run), false)
  assert.equal(advanceDavy(run, 10), run)
  run = advanceDavy(togglePour(run, 'I'), 0.4)
  run = advanceDavy(togglePour(run, 'II'), 1.6, 0.25)
  assert.deepEqual(run.levels, { I: 0.5, II: 0.5, III: 0, IV: 0 })
  assert.equal(run.jug,0)
  assert.equal(run.pouring, null)
  assert.equal(togglePour(run,'II'),run)
  run = advanceDavy(togglePour(drawJug(run),'II'), 2)
  assert.equal(togglePour(run, 'II'), run)
  run = advanceDavy(togglePour(run, 'I'), 0.8)
  assert.equal(chargedCount(run), 2)
  assert.equal(reserve(run, 'wood'), 2)
  assert.equal(reserve(fullBoxes(), 'wood'), 0)
  assert.equal(empty.levels.I, 0)
})
test('the procedure follows the missing equipment and permits either fastening order', () => {
  const empty = newExperiment()
  assert.equal(procedureStep(empty), 0)
  assert.equal(seatSpecimen(empty), empty)
  assert.equal(turnClamp(empty, 'Left'), empty)
  const filled = fullBoxes()
  assert.equal(procedureStep(filled), 1)
  for (const missing of LINKS) {
    const incomplete = LINKS.filter((id) => id !== missing).reduce(toggleLink, filled)
    assert.equal(batteryReady(incomplete), false)
    const mounted = fasten(incomplete, 'platinum')
    assert.equal(closeOrOpen(mounted), mounted)
  }
  const bank = connectedBank()
  assert.equal(procedureStep(bank), 2)
  assert.equal(nextStation(bank), 'tray')
  const selected = chooseSpecimen(bank, 'platinum')
  assert.equal(procedureStep(selected), 3)
  assert.equal(nextStation(selected), 'stage')
  assert.equal(turnClamp(selected, 'Right'), selected)
  assert.equal(closeOrOpen(selected), selected)
  const seated = seatSpecimen(selected)
  assert.equal(seatSpecimen(seated), seated)
  assert.equal(procedureStep(seated), 4)
  for (const first of CLAMPS) {
    const partial = turnClamp(seated, first)
    assert.equal(closeOrOpen(partial), partial)
    const secured = turnClamp(partial, first === 'Left' ? 'Right' : 'Left')
    assert.equal(procedureStep(secured), 5)
    assert.ok(currentAmps(closeOrOpen(secured)) > 0)
    const noCharge = { ...secured, levels: { ...secured.levels, IV: 0.99 } }
    assert.equal(closeOrOpen(noCharge), noCharge)
  }
})
test('opening the lever, lifting a link or loosening a live clamp interrupts heating', () => {
  const warm = advanceDavy(closeOrOpen(fasten(connectedBank(), 'platinum')), 0.45)
  assert.ok(luminousFlux(warm)! > 0)
  for (const open of [closeOrOpen(warm), toggleLink(warm, 'II–III'), turnClamp(warm, 'Left')]) {
    assert.equal(currentAmps(open), 0)
    const cooling = advanceDavy(open, 0.4)
    assert.ok(cooling.temperature < warm.temperature)
    assert.equal(cooling.peakTemperature, warm.peakTemperature)
    let repaired = cooling
    if (!batteryReady(open)) repaired = toggleLink(repaired, 'II–III')
    if (open.clamps.length < 2) repaired = turnClamp(repaired, 'Left')
    assert.equal(repaired.closed, false)
    assert.ok(advanceDavy(closeOrOpen(repaired), 7).spent)
  }
})
test('fusion and cooling are reproducible across HUD tick sizes and observation speeds', () => {
  const start = closeOrOpen(fasten(connectedBank(), 'platinum'))
  let stepped = start
  for (let i = 0; i < 180; i++) stepped = advanceDavy(stepped, 0.05)
  const fused = advanceDavy(start, 9)
  assert.equal(fused.spent, true)
  assert.equal(fused.closed, false)
  assert.equal(procedureStep(fused), 6)
  assert.equal(trialResult(fused), 'Platinum fused')
  assert.ok(stepped.peakTemperature >= 2041.4)
  assert.ok(Math.abs(stepped.temperature - fused.temperature) < 0.1)
  assert.deepEqual(advanceDavy(start, 4, 0.25), advanceDavy(start, 1))
  assert.equal(closeOrOpen(fused), fused)
  const fresh = chooseSpecimen(fused, 'platinum')
  assert.equal(batteryReady(fresh), true)
  assert.deepEqual(fresh, chooseSpecimen(connectedBank(), 'platinum'))
  assert.equal(trialResult(fresh), 'Specimen on the tongs')
})
test('charcoal sparks once and cools, while steel and copper produce their distinct observations', () => {
  const ready = connectedBank()
  const spark = closeOrOpen(fasten(ready, 'charcoal'))
  assert.equal(spark.spent, true)
  assert.equal(spark.closed, false)
  assert.equal(luminousFlux(spark), null)
  assert.equal(closeOrOpen(spark), spark)
  const ember = advanceDavy(spark, 1)
  assert.equal(ember.contactAge, 1)
  assert.ok(ember.temperature < spark.temperature)
  assert.equal(trialResult(ember), 'Contact spark · cooling red embers')
  assert.equal(trialResult(advanceDavy(ember, 15)), 'Contact spark recorded')
  for (const [id, result] of [['steel', 'Steel burned white at the contact'], ['copper', 'Copper leaf burned green at its edges']] as const) {
    const burned = advanceDavy(closeOrOpen(fasten(ready, id)), 12)
    assert.equal(burned.spent, true)
    assert.equal(burned.integrity, 0)
    assert.equal(trialResult(burned), result)
  }
})
test('bookend prologue persistence and epilogue triggers handle explorers and tech-tree sprinters cleanly', () => {
  const store = new Map<string, string>()
  const storage = { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => { store.set(k, v) } }
  const { prologue, epilogue } = DAVY_BOOKENDS['davy-1802']
  assert.equal(prologueSeen(prologue.storageKey, storage), false)
  markPrologueSeen(prologue.storageKey, storage)
  assert.equal(prologueSeen(prologue.storageKey, storage), true)

  assert.equal(shouldPromptEpilogueOnBack(false, false), false)
  assert.equal(shouldPromptEpilogueOnBack(true, false), true)
  assert.equal(shouldPromptEpilogueOnBack(true, true), false)

  assert.equal(shouldOpenEpilogueOnExit(false, false, false), false)
  assert.equal(shouldOpenEpilogueOnExit(false, true, false), true)
  assert.equal(shouldOpenEpilogueOnExit(false, true, true), false)
  assert.equal(shouldOpenEpilogueOnExit(true, true, false), false)

  const rows = evaluateObservations(epilogue, { 'davy-platinum-fusion': 1 }, { 'davy-steel-contact': 1 })
  assert.equal(rows.find((r) => r.id === 'davy-platinum-fusion')?.recorded, true)
  assert.equal(rows.find((r) => r.id === 'davy-steel-contact')?.recorded, true)
  assert.equal(rows.find((r) => r.id === 'charcoal-spark-observed')?.recorded, false)
})
