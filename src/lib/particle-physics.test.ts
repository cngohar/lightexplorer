import assert from 'node:assert/strict'
import { describe, test } from 'node:test'
import {
  getDiatomicGeometry,
  getMoteGeometry,
  getSparkShardGeometry,
  liveAirStir,
  stepBallisticBody,
  stepConvectionBody,
  stepDampedSpring,
  triggerAirStir,
  type BallisticBody,
  type GasBody,
  type SpringState,
} from './particle-physics'

describe('particle-physics', () => {
  test('stepBallisticBody applies gravity, drag, floor bounce, and wall containment', () => {
    const body: BallisticBody = { x: 0, y: 0.2, z: 0, vx: 0.4, vy: 0.2, vz: 0, bounces: 0 }
    for (let i = 0; i < 60; i++) {
      stepBallisticBody(body, 0.02, {
        gravity: 3.8,
        drag: 1.2,
        floorY: 0.1,
        wallRadius: 0.15,
        wallCenterY: 0.25,
        restitution: 0.45,
        maxBounces: 2,
      })
    }
    assert.ok(body.y >= 0.1)
    assert.ok(body.bounces > 0)
    assert.ok(Math.hypot(body.x, body.y - 0.25, body.z) <= 0.1501)
  })

  test('stepConvectionBody drives upward hot-core convection and bounds particles inside radius', () => {
    const body: GasBody = { x: 0.005, y: 0.2, z: 0.005, vx: 0, vy: 0, vz: 0 }
    const startY = body.y
    for (let i = 0; i < 20; i++) {
      stepConvectionBody(body, 0.03, i * 0.03, 0.25, {
        heat: 1,
        minY: 0.14,
        maxY: 0.54,
        maxRadius: 0.12,
        buoyancy: 0.6,
        drag: 2.5,
      })
    }
    assert.ok(body.y > startY)
    assert.ok(Math.hypot(body.x, body.z) <= 0.1201)
  })

  test('stepConvectionBody responds to pointer vortex impulse and triggerAirStir updates signal', () => {
    triggerAirStir(0, 0.3, 0, 1.5)
    assert.equal(liveAirStir.y, 0.3)
    assert.equal(liveAirStir.strength, 1.5)

    const body: GasBody = { x: 0.02, y: 0.3, z: 0, vx: 0, vy: 0, vz: 0 }
    stepConvectionBody(body, 0.05, 0.1, 0.5, {
      heat: 0,
      minY: 0.1,
      maxY: 0.6,
      maxRadius: 0.2,
      pointerX: 0,
      pointerY: 0.3,
      pointerZ: 0,
      pointerStrength: 5,
    })
    assert.ok(Math.hypot(body.vx, body.vz) > 0)
  })

  test('3D particle geometries differ cleanly across quality tiers', () => {
    const moteMed = getMoteGeometry(1)
    const moteHigh = getMoteGeometry(2)
    assert.ok(moteHigh.attributes.position.count > moteMed.attributes.position.count)

    const diatomicMed = getDiatomicGeometry(1)
    const diatomicHigh = getDiatomicGeometry(2)
    assert.ok(diatomicHigh.attributes.position.count > diatomicMed.attributes.position.count)

    const shard = getSparkShardGeometry()
    assert.ok(shard.attributes.position.count > 0)
  })

  test('stepDampedSpring oscillates and settles toward target', () => {
    const spring: SpringState = { value: 0.25, velocity: 0 }
    let crossedZero = false
    for (let i = 0; i < 160; i++) {
      const v = stepDampedSpring(spring, 0, 48, 3.2, 0.02)
      if (v < 0) crossedZero = true
    }
    assert.ok(crossedZero)
    assert.ok(Math.abs(spring.value) < 0.02)
  })
})
