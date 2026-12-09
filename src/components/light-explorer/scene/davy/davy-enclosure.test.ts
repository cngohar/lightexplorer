import assert from 'node:assert/strict'
import { test } from 'node:test'
import { DoubleSide, Mesh, MeshBasicMaterial, Raycaster, Vector3 } from 'three'
import { buildHouse } from './DavyBuilding'
import { GALLERY_Y, R, RISE, STAIR, STAIRCASES, STREET_COACH, STREET_FRONT, STREET_LAMPS, STREET_PLAN, elevation, walkSurface } from './davy-layout'
import { clearWalk, walkingRoute, WALK_TARGETS } from './davy-route'

test('the stair landings, soffits and theatre thresholds enclose the player at every level', () => {
  const material = new MeshBasicMaterial({ side: DoubleSide })
  const meshes = buildHouse().map(({ geometry }) => new Mesh(geometry, material))
  const ray = new Raycaster()
  function hits(x: number, y: number, z: number, dx: number, dy: number, dz: number, distance: number) {
    ray.set(new Vector3(x, y, z), new Vector3(dx, dy, dz).normalize())
    ray.far = distance
    return ray.intersectObjects(meshes, false).length > 0
  }
  try {
    for (const st of STAIRCASES) for (const shaft of st.storeys) {
      const y = elevation(shaft.level), z = STAIR.landing + 0.5
      assert.ok(hits(shaft.x1 - 0.48, y + 1.62, z, 0, 0, -1, 0.6), st.name + ' landing end wall')
      const outerWall = st.left < 0 ? shaft.x0 + 0.48 : shaft.x1 - 0.48
      assert.ok(hits(outerWall, y + 1.62, z, st.left < 0 ? -1 : 1, 0, 0, 0.6), st.name + ' landing side wall')
      assert.ok(hits(shaft.x0 + 0.48, y + 1.62, z, 0, -1, 0, 1.7), st.name + ' landing floor')
      if (shaft.level === st.top) {
        assert.ok(hits(shaft.x0 + 0.48, y + 1.62, z, 0, 1, 0, RISE - 1.5), st.name + ' top ceiling')
      } else {
        const rise = elevation(shaft.level + 1) - y
        assert.ok(hits(shaft.x1 - 0.45, y + rise / 2 + 1.62, STAIR.turn - 0.48, 0, 0, 1, 0.6), st.name + ' turning')
        for (const [x, fraction] of [[shaft.x0 + 0.54, 0.25], [shaft.x1 - 0.54, 0.75]]) {
          const mid = (STAIR.start + STAIR.end) / 2
          assert.ok(hits(x, y + rise * fraction - 0.64, mid, 0, 1, 0, 0.8), st.name + ' flight underside')
        }
      }
      for (const d of shaft.doors) {
        const side = d.side[0] === 'x', inward = d.side.endsWith('0') ? 1 : -1
        const start = shaft[d.side] + inward * 0.31
        assert.equal(hits(side ? start : d.at, y + 1.62, side ? d.at : start, side ? -inward : 0, 0, side ? 0 : -inward, 0.62), false,
          st.name + ' open passage on level ' + shaft.level)
      }
    }
    for (const y of [0, GALLERY_Y]) {
      const z = 1.07, x = (R + Math.sqrt(R * R - z * z)) / 2
      assert.ok(hits(x, y + 0.2, z, 0, -1, 0, 0.23), 'floor between the curved wall and the passage')
    }
  } finally {
    meshes.forEach(mesh => mesh.geometry.dispose())
    material.dispose()
  }
})

test('walkers on both pavements can reach the main door around the railings, oil lamps and coach', () => {
  for (const lamp of STREET_LAMPS.filter(p => Math.abs(p.x) < STREET_PLAN.walkEnd))
    assert.equal(walkSurface(lamp.x, lamp.z, -RISE), null)
  assert.equal(walkSurface(STREET_COACH.x, STREET_COACH.z, -RISE), null)
  assert.equal(walkSurface(-5, STREET_FRONT - STREET_PLAN.area, -RISE), null)
  for (const x of [-39, 0, 39]) for (const z of [STREET_FRONT - 2.3, STREET_PLAN.opposite + 2.3]) {
    let from = { x, y: -RISE, z }
    const route = walkingRoute(from, 'entrance')
    assert.equal(route.at(-1), WALK_TARGETS.entrance)
    for (const next of route) {
      assert.ok(clearWalk(from, next), 'clear approach from ' + [x, z])
      from = next
    }
  }
})
