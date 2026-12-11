import assert from 'node:assert/strict'
import { test } from 'node:test'
import { SWAN_REFS } from '@/data/swan-era'
import { SOURCE_MAP } from '@/data/sources'
import { TECH_NODE_MAP } from '@/data/tech-tree'
import { resolveTechTreeStatuses } from '@/lib/tech-tree'
import { VENUES } from './swan-layout'
import { complete, HOLD_SECONDS, newTrial, SWAN_MILESTONE, trialReducer, type LampBurner, type Trial } from './swan-simulation'

function deliver(run: Trial, burner: LampBurner, heated: boolean) {
  if (burner === 'thread') run = trialReducer(run, { type: 'treat', burner })
  for (const type of ['prepare', 'post', 'mount'] as const) run = trialReducer(run, { type, burner })
  for (let i = 0; i < 3; i++) run = trialReducer(run, { type: 'pump', burner, heated })
  run = trialReducer(run, { type: 'seal', burner })
  return trialReducer(run, { type: 'return', burner })
}
test('Swan’s two dated demonstrations require their own posted and outgassed specimens', () => {
  let run = newTrial()
  assert.equal(trialReducer(run, { type: 'prepare', burner: 'thread' }), run)
  assert.equal(trialReducer(run, { type: 'return', burner: 'rod' }), run)
  assert.equal(trialReducer(run, { type: 'seal', burner: 'rod' }), run)
  run = trialReducer(run, { type: 'prepare', burner: 'paper' })
  assert.equal(trialReducer(run, { type: 'post', burner: 'paper' }), run)
  run = deliver(run, 'rod', false)
  assert.equal(trialReducer(run, { type: 'lecture', feed: 'limited' }).lecture, 'blackened')
  run = deliver(trialReducer(run, { type: 'replace', burner: 'rod' }), 'rod', true)
  assert.equal(trialReducer(run, { type: 'lecture', feed: 'excess' }).lecture, 'burnout')
  run = trialReducer(run, { type: 'lecture', feed: 'limited' })
  run = trialReducer(run, { type: 'tick', seconds: HOLD_SECONDS / 2 })
  assert.equal(run.study.rodProved, false)
  run = trialReducer(run, { type: 'stop-lecture' })
  assert.equal(trialReducer(run, { type: 'tick', seconds: HOLD_SECONDS }), run)
  run = trialReducer(trialReducer(run, { type: 'lecture', feed: 'limited' }), { type: 'tick', seconds: HOLD_SECONDS })
  assert.equal(run.study.rodProved, true)
  assert.equal(complete(run.study), false)
  run = trialReducer(run, { type: 'gas' })
  assert.equal(trialReducer(run, { type: 'feeder' }), run)
  run = deliver(run, 'thread', false)
  assert.equal(trialReducer(run, { type: 'feeder' }).hall, 'blackened')
  run = deliver(trialReducer(run, { type: 'replace', burner: 'thread' }), 'thread', true)
  assert.equal(trialReducer(run, { type: 'feeder' }), run)
  run = trialReducer(trialReducer(run, { type: 'gas' }), { type: 'feeder' })
  assert.equal(run.hall, 'lit')
  assert.equal(complete(run.study), true)
  assert.equal(trialReducer(run, { type: 'gas' }), run)
})
test('all three Swan venues have clear routes between every pair of stops', () => {
  for (const venue of Object.values(VENUES)) for (const from of venue.stops) for (const to of venue.stops) {
    const route = venue.routes.walkingRoute(from.eye, to.eye)
    assert.ok(route.length, venue.id + ': ' + from.name + ' to ' + to.name)
    let previous = from.eye
    for (const point of route) {
      assert.ok(venue.routes.clearWalk(previous, point))
      previous = point
    }
  }
  assert.equal(VENUES['rock-ferry'].routes.canStand({ x: 0, z: 1 }), false)
})
test('the Swan side study follows De Moleyns and preserves Davy-to-Menlo campaign access', () => {
  const id = 'swan-1878', node = TECH_NODE_MAP[id]
  assert.equal(node.eraId, id)
  assert.equal(node.optionalResearch, true)
  assert.deepEqual(node.prerequisites, ['demoleyns-1841'])
  for (const ref of SWAN_REFS) assert.ok(SOURCE_MAP[ref], ref)
  const davy = resolveTechTreeStatuses({ 'davy-platinum-fusion': 1 }, [], false)
  assert.equal(davy[id], 'locked')
  assert.equal(davy['edison-1879'], 'available')
  assert.equal(resolveTechTreeStatuses({}, [], true)[id], 'available')
  assert.equal(resolveTechTreeStatuses({}, [], false, { 'demoleyns-patent-glow': 1 })[id], 'available')
  assert.equal(resolveTechTreeStatuses({}, [], false, { [SWAN_MILESTONE]: 1 })[id], 'researched')
  assert.equal(resolveTechTreeStatuses({ [SWAN_MILESTONE]: 1 }, [], false)[id], 'researched')
})
