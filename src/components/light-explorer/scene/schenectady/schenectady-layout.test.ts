import assert from 'node:assert/strict'
import { describe, test } from 'node:test'
import { SOURCE_MAP } from '../../../../data/sources'
import { LIGHT_ERAS } from '../../../../data/eras'
import { LANGMUIR_COMPONENTS, LANGMUIR_TIMELINE } from '../../../../data/langmuir-era'
import { ARCHIVE_CORNER, MAZDA_C_DEMO, SCHENECTADY_CHRONOLOGY, SCHENECTADY_EVIDENCE } from '../../../../data/schenectady-site'
import { CAMPUS_SCENARIOS } from '../edison/campus-scenarios'
import { AISLE, BUILDINGS, BUILDING_IDS, LIMIT, START, canWalk, indoorPoint, routeBetween, type CampusPoint } from '../edison/campus-layout'
import {
  APPARATUS_BENCH,
  ARCHIVE_SPOT,
  ARCHIVE_WALL,
  COURTYARD,
  FACADES,
  GATEHOUSE,
  MAZDA_C_STANDARDS,
  MAZDA_RACK,
  PERIMETER_FENCE,
  RAIL_SPUR,
  chronologyIsAnachronismFree,
  entryYear,
  facadeHeight,
  facadeNote,
  facadeWindows,
  outsideEveryBuilding,
  yardStructuresAreOffPath,
} from './schenectady-layout'

const scenario = CAMPUS_SCENARIOS.langmuir
const downstairs = scenario.upstairs === false

function walkableRoute(from: CampusPoint, to: CampusPoint) {
  let previous = from
  for (const waypoint of routeBetween(from, to, scenario.upstairs)) {
    for (let i = 0; i <= 48; i++) {
      const t = i / 48
      const point = { x: previous.x + (waypoint.x - previous.x) * t, z: previous.z + (waypoint.z - previous.z) * t }
      if (!canWalk(point, scenario.upstairs)) assert.fail(JSON.stringify({ from, to, previous, waypoint, point }))
    }
    previous = waypoint
  }
  assert.deepEqual(previous, to)
}

describe('1913 Schenectady · evidence ledger', () => {
  test('every cited source id resolves in the source registry', () => {
    const era = LIGHT_ERAS.find((entry) => entry.id === 'langmuir-era')
    assert.ok(era, 'langmuir era card exists')
    const ids = new Set<string>()
    for (const id of era.sourceRefs) ids.add(id)
    for (const component of LANGMUIR_COMPONENTS) for (const id of component.sources) ids.add(id)
    for (const entry of LANGMUIR_TIMELINE) for (const id of entry.sourceRefs) ids.add(id)
    for (const entry of SCHENECTADY_CHRONOLOGY) for (const id of entry.sourceRefs) ids.add(id)
    for (const claim of SCHENECTADY_EVIDENCE) for (const id of claim.sourceRefs) ids.add(id)
    for (const card of ARCHIVE_CORNER) for (const id of card.sourceRefs) ids.add(id)
    const missing = [...ids].filter((id) => !SOURCE_MAP[id])
    assert.deepEqual(missing, [])
    assert.ok(ids.size >= 10)
  })

  test('the langmuir era card keeps its 1913 anchor and cites both patents', () => {
    const era = LIGHT_ERAS.find((entry) => entry.id === 'langmuir-era')!
    assert.equal(era.year, 1913)
    for (const id of ['patent-us1180159a', 'patent-us1082933a', 'langmuir-orange-1913', 'nrhp-ge-research-lab']) {
      assert.ok(era.sourceRefs.includes(id), id)
    }
  })

  test('the outdoor Mazda C standard shows only the documented late-1913 ratings', () => {
    assert.deepEqual([...MAZDA_C_DEMO.watts], [750, 1000])
    assert.equal(MAZDA_C_DEMO.fill, 'nitrogen')
    assert.deepEqual(MAZDA_C_STANDARDS.map((s) => s.watts), [750, 1000])
  })
})

describe('1913 Schenectady · anachronism guardrails (§10)', () => {
  test('nothing dated 1922 or later is modeled in the walkable 1913 snapshot', () => {
    assert.equal(chronologyIsAnachronismFree(), true)
    for (const entry of SCHENECTADY_CHRONOLOGY) {
      const year = entryYear(entry)
      assert.ok(year !== null, entry.year)
      if (entry.presence !== 'archive-only') assert.ok(year < 1922, entry.year)
      if (/Building 37|monogram|Niskayuna|coiled-coil/i.test(entry.event)) assert.equal(entry.presence, 'archive-only', entry.year)
    }
  })

  test('every archive card is labeled with its era span and evidence class', () => {
    assert.deepEqual(ARCHIVE_CORNER.map((card) => card.id), ['origin', 'wire', 'commercial', 'later'])
    for (const card of ARCHIVE_CORNER) {
      assert.match(card.era, /\d{4}/)
      assert.ok(['documented', 'approximate', 'reconstructed'].includes(card.evidence))
      assert.ok(card.sourceRefs.length > 0)
    }
    assert.match(ARCHIVE_CORNER.find((card) => card.id === 'later')!.body, /Building 37/)
    assert.match(ARCHIVE_CORNER.find((card) => card.id === 'later')!.body, /Niskayuna/)
  })

  test('the langmuir campus stays a single-level research lab, not a lamp factory', () => {
    assert.equal(downstairs, true)
    assert.match(scenario.notebook, /1913/)
    assert.ok(scenario.evidence && scenario.chronology && scenario.archive, 'campus records carry the Schenectady ledger')
  })
})

describe('1913 Schenectady · photo-proportioned facades', () => {
  test('the research block follows the NRHP Building 5 photograph form', () => {
    assert.equal(FACADES.lab.bays, 6)
    assert.equal(FACADES.lab.windowsPerBay, 2)
    assert.equal(facadeWindows('lab'), 12)
    assert.equal(facadeHeight('lab'), FACADES.lab.stories * FACADES.lab.storyHeight)
    assert.ok(facadeHeight('lab') > 5.6, 'taller than the former single box')
    assert.ok(FACADES.lab.stories < 7, 'story count deliberately reduced from Building 5’s seven')
    for (const id of BUILDING_IDS) {
      assert.equal(FACADES[id].evidence, 'reconstructed')
      assert.match(facadeNote(id), /photo-proportioned, not measured/)
    }
  })
})

describe('1913 Schenectady · yard structures and walk-up stations', () => {
  test('rail spur, fence, gatehouse and Mazda C standards stay off the walkable yard', () => {
    assert.equal(yardStructuresAreOffPath(), true)
    assert.ok(RAIL_SPUR.z > LIMIT.z)
    assert.ok(PERIMETER_FENCE.z > RAIL_SPUR.z)
    assert.ok(Math.abs(GATEHOUSE.x) - GATEHOUSE.w / 2 > LIMIT.x)
    for (const standard of MAZDA_C_STANDARDS) {
      assert.ok(outsideEveryBuilding(standard.x, standard.z), JSON.stringify(standard))
      assert.equal(canWalk({ x: standard.x, z: standard.z }, false), false)
      assert.equal(canWalk({ x: standard.x, z: standard.z }, true), false)
      assert.ok(Math.abs(standard.x) < LIMIT.x + 1.5, 'flanking the courtyard, not far away')
      assert.ok(standard.z < COURTYARD.z + COURTYARD.depth / 2 + 4)
    }
  })

  test('the Archive Corner wall sits on the lab’s back wall between the windows, and the visitor can walk up to it', () => {
    const backWall = -5.91 + 0.11
    assert.ok(ARCHIVE_WALL.z > backWall && ARCHIVE_WALL.z < backWall + 0.1, `wall z ${ARCHIVE_WALL.z}`)
    assert.ok(Math.abs(ARCHIVE_WALL.x) + ARCHIVE_WALL.w / 2 < 3.95 - 0.72, 'clear of the back-wall windows')
    assert.ok(ARCHIVE_WALL.y - ARCHIVE_WALL.h / 2 > 0.9 && ARCHIVE_WALL.y + ARCHIVE_WALL.h / 2 < 3.2)
    // indoorPoint takes campus coordinates and clamps them into the aisle
    const spot = indoorPoint('lab', BUILDINGS.lab.x + ARCHIVE_SPOT.x, BUILDINGS.lab.z + ARCHIVE_SPOT.z, scenario.upstairs)
    assert.equal(spot.x, BUILDINGS.lab.x + ARCHIVE_SPOT.x)
    assert.equal(spot.z, BUILDINGS.lab.z + ARCHIVE_SPOT.z)
    assert.equal(canWalk(spot, scenario.upstairs), true)
    assert.ok(ARCHIVE_SPOT.z <= AISLE.far + 0.7 && ARCHIVE_SPOT.z >= AISLE.far - 0.01, 'stand just inside the aisle end')
    walkableRoute(START, spot)
    walkableRoute(spot, START)
  })

  test('the apparatus benches occupy the stations the 1913 lab vacated and never block the aisle', () => {
    const labStations = Object.values(scenario.stations).filter((station) => station.building === 'lab')
    assert.ok(labStations.length > 0)
    for (const station of labStations) assert.ok(station.x > 0, `${station.name} moved out of the west side`)
    for (const [bench, width] of [[APPARATUS_BENCH, APPARATUS_BENCH.w], [MAZDA_RACK, 0.9]] as const) {
      assert.ok(bench.x < 0)
      assert.ok(Math.abs(bench.x) - width / 2 > AISLE.halfWidth - 0.3, 'beside the aisle, not in it')
      assert.equal(canWalk({ x: BUILDINGS.lab.x + bench.x, z: BUILDINGS.lab.z + bench.z }, scenario.upstairs), false)
    }
    assert.ok(Math.abs(APPARATUS_BENCH.z - MAZDA_RACK.z) > 1.5, 'two separate tables')
  })
})
