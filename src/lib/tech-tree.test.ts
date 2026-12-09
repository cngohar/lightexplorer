import assert from 'node:assert/strict'
import { describe, test } from 'node:test'
import { SOURCE_MAP } from '@/data/sources'
import { TECH_EDGES, TECH_GAP_MARKERS, TECH_NODES, TECH_NODE_MAP } from '@/data/tech-tree'
import {
  countBuiltNodes,
  countResearchedNodes,
  isEraAccessible,
  migrateOriginAccess,
  resolveTechTreeStatuses,
} from './tech-tree'

describe('grand tech-tree graph and progression', () => {
  test('every edge flows forward, every source ref exists, and gap markers are present', () => {
    for (const edge of TECH_EDGES) {
      assert.ok(TECH_NODE_MAP[edge.from], `missing source node ${edge.from}`)
      assert.ok(TECH_NODE_MAP[edge.to], `missing target node ${edge.to}`)
      assert.ok(
        TECH_NODE_MAP[edge.from].col <= TECH_NODE_MAP[edge.to].col,
        `expected ${edge.from} -> ${edge.to} to flow forward in time`,
      )
    }
    for (const node of TECH_NODES) {
      assert.ok(node.sourceRefs.length > 0, `${node.id} should cite at least one source`)
      for (const ref of node.sourceRefs) {
        assert.ok(SOURCE_MAP[ref], `missing registered source ${ref} on ${node.id}`)
      }
    }
    assert.ok(TECH_GAP_MARKERS.length >= 10)
    assert.ok(countBuiltNodes() > 15)
  })

  test('the new campaign begins at Davy and requires the platinum trial before Menlo Park', () => {
    const statuses = resolveTechTreeStatuses({}, [], false, {})
    assert.equal(statuses['davy-1802'], 'available')
    assert.equal(statuses['swan-1878'], 'not-built')
    assert.equal(statuses['copper-leads-1879'], 'locked')
    assert.equal(statuses['edison-1879'], 'locked')
    assert.equal(statuses['tungsten-1904'], 'locked')
    assert.equal(statuses['hid-1962'], 'locked')
    assert.equal(statuses['led-1962'], 'locked')
    assert.equal(isEraAccessible('edison-1879', statuses, false), false)
    assert.equal(isEraAccessible('led', statuses, false), false)
    assert.equal(countResearchedNodes(statuses), 0)
    const earned = resolveTechTreeStatuses({ 'davy-platinum-fusion': 10 }, [], false)
    assert.equal(earned['davy-1802'], 'researched')
    assert.equal(earned['edison-1879'], 'available')
    assert.equal(earned['tungsten-1904'], 'locked')
  })

  test('legacy entitlement is stable across reloads and Free Roam visits', () => {
    const data = new Map<string, string>()
    const storage = { getItem: (key: string) => data.get(key) ?? null,
      setItem: (key: string, value: string) => { data.set(key, value) } }
    assert.equal(migrateOriginAccess(storage), false)
    storage.setItem('le-achievements:visit-1879', '123')
    assert.equal(migrateOriginAccess(storage), false)
    data.clear()
    storage.setItem('le-menlo-campaign', '{"completed":[1]}')
    assert.equal(migrateOriginAccess(storage), true)
    const old = resolveTechTreeStatuses({}, [], false, {}, true)
    assert.equal(old['edison-1879'], 'available')
    assert.equal(old['davy-1802'], 'available')
    assert.equal(countResearchedNodes(old), 0)
    const returning = resolveTechTreeStatuses({ 'shift-1879': 1, 'sinter-won': 2, 'gas-recipe-win': 3, 'shift-1938': 4 }, [], false, {}, true)
    assert.equal(returning['hid-1962'], 'available')
    assert.equal(resolveTechTreeStatuses({}, [], true)['edison-1879'], 'available')
  })

  test('granular lab milestones mark sub-step nodes researched on the board', () => {
    const statuses = resolveTechTreeStatuses({}, [], false, {
      'copper-leads-1879': 100,
      'cotton-thread-1879': 200,
    }, true)
    assert.equal(statuses['copper-leads-1879'], 'researched')
    assert.equal(statuses['cotton-thread-1879'], 'researched')
    assert.equal(statuses['edison-1879'], 'available')
    assert.equal(countResearchedNodes(statuses), 2)
  })

  test('completing 1938 fluorescent unlocks 1962 HID, 1980 CFL, and 1962 red LED in parallel', () => {
    const statuses = resolveTechTreeStatuses(
      {
        'davy-platinum-fusion': 1,
        'shift-1879': 1,
        'sinter-won': 2,
        'gas-recipe-win': 3,
        'shift-1938': 4,
      },
      [],
      false,
      {},
    )
    assert.equal(statuses['fluorescent-1938'], 'researched')
    assert.equal(statuses['alumina-1958'], 'available')
    assert.equal(statuses['hid-1962'], 'available')
    assert.equal(statuses['cfl-paths-1976'], 'available')
    assert.equal(statuses['cfl-1980'], 'available')
    assert.equal(statuses['led-1962'], 'available')
    assert.equal(statuses['led-1993'], 'locked')
  })

  test('LED chapters 1-3 unlock and research solid-state milestones sequentially', () => {
    const statuses = resolveTechTreeStatuses(
      {
        'davy-platinum-fusion': 1,
        'shift-1879': 1,
        'sinter-won': 2,
        'gas-recipe-win': 3,
        'shift-1938': 4,
      },
      [1, 2],
      false,
      {},
    )
    assert.equal(statuses['led-1962'], 'researched')
    assert.equal(statuses['led-1993'], 'researched')
    assert.equal(statuses['led-1996'], 'available')
    assert.equal(statuses['led-2000'], 'locked')
  })

  test('freeRoam unlocks built eras while preserving not-built status', () => {
    const statuses = resolveTechTreeStatuses({ 'shift-1879': 1 }, [], true, {})
    assert.equal(statuses['edison-1879'], 'researched')
    assert.equal(statuses['davy-1802'], 'available')
    assert.equal(statuses['halogen-1959'], 'available')
    assert.equal(statuses['led-2000'], 'available')
    assert.equal(isEraAccessible('led', statuses, true), true)
  })
})
