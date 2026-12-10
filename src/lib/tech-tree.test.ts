import assert from 'node:assert/strict'
import { describe, test } from 'node:test'
import { GEISSLER_EVIDENCE, GEISSLER_SOURCES } from '@/data/geissler-era'
import { SOURCE_MAP } from '@/data/sources'
import { TECH_EDGES, TECH_GAP_MARKERS, TECH_NODES, TECH_NODE_MAP } from '@/data/tech-tree'
import {
  countBuiltNodes,
  countResearchedNodes,
  isEraAccessible,
  migrateOriginAccess,
  resolveTechTreeStatuses,
  unlockedResearchPreview,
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
    assert.equal(statuses['arc-1809'], 'locked')
    assert.equal(isEraAccessible('davy-1808', statuses, false), false)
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
    assert.equal(earned['arc-1809'], 'available')
    assert.equal(isEraAccessible('davy-1808', earned, false), true)
    for (const researched of [
      resolveTechTreeStatuses({ 'davy-carbon-arc-1808': 1 }, [], false),
      resolveTechTreeStatuses({}, [], false, { 'davy-carbon-arc': 1 }),
    ]) assert.equal(researched['arc-1809'], 'researched')
    assert.equal(earned['tungsten-1904'], 'locked')
  })

  test('Davy opens the Dundee study and Menlo independently; an 18-inch reading opens the 1840 comparison', () => {
    const fresh = resolveTechTreeStatuses({}, [], false)
    const legacy = resolveTechTreeStatuses({}, [], false, {}, true)
    assert.equal(isEraAccessible('lindsay-1835', fresh, false), false)
    assert.equal(legacy['lindsay-1835'], 'locked')
    const davy = resolveTechTreeStatuses({}, [], false, { 'davy-platinum-fusion': 1 })
    assert.equal(isEraAccessible('lindsay-1835', davy, false), true)
    assert.equal(isEraAccessible('edison-1879', davy, false), true)
    const next = TECH_NODE_MAP['delarue-1840']
    assert.equal(next.optionalResearch, true)
    assert.equal(davy['delarue-1840'], 'locked')
    assert.equal(resolveTechTreeStatuses({}, [], false, { 'delarue-steady-glow': 1 })['delarue-1840'], 'researched')
    assert.deepEqual(next.prerequisites, ['lindsay-1835'])
    assert.equal(TECH_EDGES.find((e) => e.from === next.id && e.to === 'demoleyns-1841')?.label, 'Conceptual lineage')
    assert.equal(unlockedResearchPreview(next, davy, false), undefined)
    for (const complete of [
      resolveTechTreeStatuses({ 'lindsay-reading-1835': 1 }, [], false),
      resolveTechTreeStatuses({}, [], false, { 'lindsay-reading-test': 1 }),
    ]) {
      assert.equal(complete['lindsay-1835'], 'researched')
      assert.ok(unlockedResearchPreview(next, complete, false))
      assert.equal(complete['delarue-1840'], 'available')
      assert.equal(complete['demoleyns-1841'], 'locked')
    }
  })

  test('the 1841 patent opens after the London trial or in Free Roam, independently of Menlo Park', () => {
    const id = 'demoleyns-1841'
    assert.deepEqual(TECH_NODE_MAP[id].prerequisites, ['delarue-1840'])
    assert.equal(TECH_NODE_MAP[id].optionalResearch, true)
    assert.equal(TECH_NODE_MAP[id].eraId, id)
    for (const statuses of [resolveTechTreeStatuses({}, [], true), resolveTechTreeStatuses({ 'delarue-steady-glow': 1 }, [], false)]) {
      assert.equal(statuses[id], 'available')
      assert.equal(isEraAccessible(id, statuses, false), true)
    }
    for (const statuses of [resolveTechTreeStatuses({ 'demoleyns-patent-glow': 1 }, [], false),
      resolveTechTreeStatuses({}, [], false, { 'demoleyns-patent-glow': 1 })]) assert.equal(statuses[id], 'researched')
    const davy = resolveTechTreeStatuses({ 'davy-platinum-fusion': 1 }, [], false)
    assert.equal(davy[id], 'locked')
    assert.equal(davy['edison-1879'], 'available')
  })

  test('Bonn follows the carbon arc and stays optional for the fluorescent branch', () => {
    const id = 'geissler-1850s', target = TECH_NODE_MAP[id]
    assert.deepEqual(target.prerequisites, ['arc-1809'])
    assert.equal(target.optionalResearch, true)
    assert.equal(target.eraId, id)
    for (const ref of new Set([...GEISSLER_EVIDENCE.flatMap(e => e.sources), ...GEISSLER_SOURCES.map(s => s.id)])) {
      assert.ok(SOURCE_MAP[ref], ref)
      assert.ok(target.sourceRefs.includes(ref), ref)
    }
    assert.equal(isEraAccessible(id, resolveTechTreeStatuses({ 'davy-platinum-fusion': 1 }, [], false), false), false)
    for (const statuses of [resolveTechTreeStatuses({ 'davy-carbon-arc-1808': 1 }, [], false),
      resolveTechTreeStatuses({}, [], false, { 'davy-carbon-arc': 1 }), resolveTechTreeStatuses({}, [], true)]) {
      assert.equal(statuses[id], 'available')
      assert.ok(isEraAccessible(id, statuses, false))
    }
    const main = resolveTechTreeStatuses({ 'gas-recipe-win': 1, 'davy-platinum-fusion': 1, 'shift-1879': 1 }, [], false, { 'inside-frost-1925': 1 })
    assert.equal(main[id], 'locked')
    assert.equal(main['fluorescent-1938'], 'available')
    for (const statuses of [resolveTechTreeStatuses({ 'geissler-discharge-1858': 1 }, [], false),
      resolveTechTreeStatuses({}, [], false, { 'geissler-discharge-1858': 1 })]) assert.equal(statuses[id], 'researched')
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
    assert.equal(old['arc-1809'], 'locked')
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
