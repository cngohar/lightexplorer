import assert from 'node:assert/strict'
import { test } from 'node:test'
import { BANK_IDS } from '@/data/davy-arc-era'
import { DAVY_JUG, troughPourSpot } from '../davy/DavyBattery'
import { walkSurface } from '../davy/davy-layout'
import { ARC_JUG, bankPourSpot } from '../davy-arc/DavyArcBattery'
import { LAB_Y, RACKS } from '../davy-arc/davy-arc-layout'
import { lindsayReducer, newLindsayRun } from '../lindsay/lindsay-simulation'
import type { CampusPoint } from './campus-position'
import { JUG_TILT, VisitorWork, workSpot } from './visitor-work'
import { walkingGrid } from './walking-grid'

test('the visitor can take one jug to every Davy bank and return it along walkable floor', () => {
  for (const arc of [false, true]) {
    const floor = arc ? LAB_Y : 0
    const home = arc ? ARC_JUG : DAVY_JUG
    const position = { x: 0, z: arc ? -0.62 : -6.48 }
    const canStand = (p: CampusPoint) => !!walkSurface(p.x, p.z, floor, arc ? RACKS : undefined)
    const routes = { canStand, ...walkingGrid(canStand) }
    const work = new VisitorWork()
    for (const bank of BANK_IDS) {
      const target = arc ? bankPourSpot(bank) : troughPourSpot(bank)
      let pickups = 0, starts = 0, flowFrames = 0
      work.pour({ home, target, start: () => {
        assert.ok(work.held && work.hand.distanceTo(target.hand) < 1e-6)
        assert.equal(work.tilt, JUG_TILT)
        starts++
      }, finished: () => ++flowFrames >= 12 })
      for (let i = 0; work.active && i < 1800; i++) {
        const held = work.held
        work.advance(position, floor, routes, 1 / 60, false)
        assert.ok(canStand(position), (arc ? 'Arc ' : 'Davy ') + bank + ' at ' + JSON.stringify(position))
        if (work.held !== held) {
          assert.ok(work.hand.distanceTo(home.hand) < 1e-6, 'pick up and release at the handle')
          if (work.held) pickups++
        }
      }
      assert.equal(starts, 1, 'one pour into bank ' + bank)
      assert.equal(pickups, 1)
      assert.equal(work.active, false)
      assert.equal(work.held, false)
      assert.equal(work.flowing, false)
    }
  }
})

test('stopping an action before contact prevents its effect and a paused Lindsay pour keeps its liquid', () => {
  const work = new VisitorWork(), position = { x: 0, z: 1 }
  const canStand = () => true
  const routes = { canStand, ...walkingGrid(canStand) }
  const home = workSpot(0, 1, 0), target = workSpot(0.4, 1.2, 0)
  let run = newLindsayRun()
  work.handle(home, () => { run = lindsayReducer(run, { type: 'plates' }) })
  work.advance(position, 0, routes, 0.05, false)
  work.cancel()
  work.advance(position, 0, routes, 2, false)
  assert.equal(run.plates, false)
  run = lindsayReducer(run, { type: 'plates' })
  const pour = () => {
    const initial = run.fill
    work.pour({ home, target, seconds: 1 - initial, transfer: t => {
      assert.ok(work.held && work.flowing)
      run = lindsayReducer(run, { type: 'charge', fraction: initial + (1 - initial) * t })
    } })
  }
  pour()
  for (let i = 0; i < 40 && run.fill < 0.4; i++) work.advance(position, 0, routes, 0.05, true)
  const partial = run.fill
  assert.ok(partial >= 0.4 && partial < 1)
  work.putDown()
  for (let i = 0; i < 20; i++) work.advance(position, 0, routes, 0.1, true)
  assert.equal(run.fill, partial)
  assert.equal(run.charged, false)
  assert.equal(work.held, false)
  pour()
  for (let i = 0; work.active && i < 80; i++) work.advance(position, 0, routes, 0.05, true)
  assert.equal(run.charged, true)
  assert.equal(run.fill, 1)
  assert.equal(work.active, false)
})

test('a loose De la Rue wire follows the hand and is installed only when it reaches the posts', () => {
  const work = new VisitorWork(), position = { x: 0, z: 1 }
  const canStand = () => true, routes = { canStand, ...walkingGrid(canStand) }
  const tray = workSpot(0, 0.92, 0.24), posts = workSpot(0, 1.12, 0)
  let installed = 0
  const fit = () => work.fitPart('helix', tray, posts, () => {
    assert.ok(work.hand.distanceTo(posts.hand) < 1e-6)
    installed++
  })
  fit()
  for (let i = 0; i < 20 && !work.part; i++) work.advance(position, 0, routes, 0.1, true)
  assert.equal(work.part, 'helix')
  assert.ok(work.hand.distanceTo(tray.hand) < 1e-6)
  work.cancel()
  assert.equal(work.part, null)
  assert.equal(installed, 0)
  fit()
  for (let i = 0; work.active && i < 120; i++) work.advance(position, 0, routes, 1 / 60, false)
  assert.equal(installed, 1)
  assert.equal(work.part, null)
})
