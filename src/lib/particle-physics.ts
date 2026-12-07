import {
  DodecahedronGeometry,
  LatheGeometry,
  OctahedronGeometry,
  Vector2,
  type BufferGeometry,
} from 'three'
import type { QualityRank } from './explorer-quality'

/** Module-level interactive air/bulb stir impulse (read in useFrame, zero React renders). */
export const liveAirStir = {
  x: 0,
  y: 0,
  z: 0,
  strength: 0,
  at: -Infinity,
}

export function triggerAirStir(x = 0, y = 0, z = 0, strength = 1) {
  liveAirStir.x = x
  liveAirStir.y = y
  liveAirStir.z = z
  liveAirStir.strength = strength
  liveAirStir.at = performance.now() * 0.001
}

let moteGeoMed: BufferGeometry | null = null
let moteGeoHigh: BufferGeometry | null = null
let shardGeo: BufferGeometry | null = null
let dumbbellGeoMed: BufferGeometry | null = null
let dumbbellGeoHigh: BufferGeometry | null = null

/** Faceted 3D mote geometry scaled by quality (octahedron on Medium, dodecahedron on High). */
export function getMoteGeometry(quality: QualityRank): BufferGeometry {
  if (quality >= 2) {
    return (moteGeoHigh ??= new DodecahedronGeometry(1, 0))
  }
  return (moteGeoMed ??= new OctahedronGeometry(1, 0))
}

/** Elongated 3D spark/splinter shard for burnout embers and brittle tungsten fracture. */
export function getSparkShardGeometry(): BufferGeometry {
  if (!shardGeo) {
    shardGeo = new OctahedronGeometry(1, 0)
    shardGeo.scale(0.55, 1.65, 0.55)
  }
  return shardGeo
}

/** 3D diatomic dumbbell molecule geometry (N2 / I2) via lathe waist profile. */
export function getDiatomicGeometry(quality: QualityRank): BufferGeometry {
  const radial = quality >= 2 ? 12 : 7
  const build = () => {
    const profile = [
      new Vector2(0, -1.05),
      new Vector2(0.42, -0.96),
      new Vector2(0.64, -0.64),
      new Vector2(0.56, -0.28),
      new Vector2(0.24, 0),
      new Vector2(0.56, 0.28),
      new Vector2(0.64, 0.64),
      new Vector2(0.42, 0.96),
      new Vector2(0, 1.05),
    ]
    return new LatheGeometry(profile, radial)
  }
  if (quality >= 2) return (dumbbellGeoHigh ??= build())
  return (dumbbellGeoMed ??= build())
}

export interface BallisticBody {
  x: number
  y: number
  z: number
  vx: number
  vy: number
  vz: number
  bounces: number
}

/**
 * Semi-implicit Euler integration for 3D spark embers and fracture splinters
 * under gravity, air drag, and optional floor + spherical wall bounce.
 */
export function stepBallisticBody(
  body: BallisticBody,
  dt: number,
  opts: {
    gravity?: number
    drag?: number
    floorY?: number
    wallRadius?: number
    wallCenterY?: number
    restitution?: number
    maxBounces?: number
  } = {},
) {
  const gravity = opts.gravity ?? 3.8
  const drag = opts.drag ?? 1.4
  const restitution = opts.restitution ?? 0.38
  const maxBounces = opts.maxBounces ?? 2

  const damp = Math.exp(-drag * dt)
  body.vx *= damp
  body.vy = body.vy * damp - gravity * dt
  body.vz *= damp

  body.x += body.vx * dt
  body.y += body.vy * dt
  body.z += body.vz * dt

  if (opts.floorY !== undefined && body.y <= opts.floorY) {
    body.y = opts.floorY
    if (body.bounces < maxBounces && Math.abs(body.vy) > 0.08) {
      body.vy = -body.vy * restitution
      body.vx *= 0.72
      body.vz *= 0.72
      body.bounces += 1
    } else {
      body.vy = 0
      body.vx *= 0.85
      body.vz *= 0.85
    }
  }

  if (opts.wallRadius !== undefined) {
    const cy = opts.wallCenterY ?? 0.38
    const dy = body.y - cy
    const dist = Math.hypot(body.x, dy, body.z)
    if (dist > opts.wallRadius && dist > 1e-5) {
      const nx = body.x / dist
      const ny = dy / dist
      const nz = body.z / dist
      body.x = nx * opts.wallRadius
      body.y = cy + ny * opts.wallRadius
      body.z = nz * opts.wallRadius
      const vn = body.vx * nx + body.vy * ny + body.vz * nz
      if (vn > 0) {
        body.vx -= (1 + restitution) * vn * nx
        body.vy -= (1 + restitution) * vn * ny
        body.vz -= (1 + restitution) * vn * nz
      }
    }
  }
}

export interface SpringState {
  value: number
  velocity: number
}

/**
 * Semi-implicit damped harmonic oscillator step for physical balance beams,
 * mercury manometer columns, and spring levers.
 */
export function stepDampedSpring(
  state: SpringState,
  target: number,
  stiffness: number,
  damping: number,
  dt: number,
): number {
  const accel = stiffness * (target - state.value) - damping * state.velocity
  state.velocity += accel * dt
  state.value += state.velocity * dt
  return state.value
}

export interface GasBody {
  x: number
  y: number
  z: number
  vx: number
  vy: number
  vz: number
}

/**
 * Integrates one 3D gas/dust particle under thermal convection, curl drift,
 * air drag, optional 3D pointer vortex impulse, and cylindrical boundary containment.
 */
export function stepConvectionBody(
  body: GasBody,
  dt: number,
  t: number,
  seed: number,
  opts: {
    heat: number
    minY: number
    maxY: number
    maxRadius: number
    buoyancy?: number
    drag?: number
    swirl?: number
    pointerX?: number
    pointerY?: number
    pointerZ?: number
    pointerStrength?: number
  },
) {
  const buoyancy = opts.buoyancy ?? 0.45
  const drag = opts.drag ?? 3.6
  const swirl = opts.swirl ?? 0.32
  const r = Math.hypot(body.x, body.z)
  const rNorm = Math.min(1, r / Math.max(0.01, opts.maxRadius))

  // Rayleigh-Bénard cell: hot core rises, cooler outer rim descends
  const thermalDrive = opts.heat * buoyancy * (1 - 2.1 * rNorm * rNorm)
  // Soft radial circulation (inward at bottom, outward near top)
  const yNorm = (body.y - opts.minY) / Math.max(0.01, opts.maxY - opts.minY)
  const radialPush = opts.heat * 0.24 * (yNorm - 0.5)
  const invR = r > 1e-4 ? 1 / r : 0
  const rx = body.x * invR
  const rz = body.z * invR

  // Tangential swirl + subtle 3D curl turbulence
  const curlX = Math.sin(t * 1.7 + seed * 6.283 + body.y * 9) * 0.08
  const curlZ = Math.cos(t * 1.5 + seed * 5.13 + body.x * 9) * 0.08
  const tx = -rz * swirl * (0.35 + opts.heat)
  const tz = rx * swirl * (0.35 + opts.heat)

  body.vx += (rx * radialPush + tx + curlX) * dt
  body.vy += (thermalDrive + Math.sin(t * 2.1 + seed * 11) * 0.04) * dt
  body.vz += (rz * radialPush + tz + curlZ) * dt

  // Pointer/gust 3D vortex repulsion
  if (opts.pointerStrength && opts.pointerStrength > 0.001) {
    const dx = body.x - (opts.pointerX ?? 0)
    const dy = body.y - (opts.pointerY ?? 0)
    const dz = body.z - (opts.pointerZ ?? 0)
    const d2 = dx * dx + dy * dy + dz * dz
    const reach = opts.maxRadius * 0.85
    if (d2 < reach * reach && d2 > 1e-6) {
      const falloff = 1 - Math.sqrt(d2) / reach
      const push = opts.pointerStrength * falloff * dt
      body.vx += (dx - dz * 0.8) * push
      body.vy += dy * push * 0.8
      body.vz += (dz + dx * 0.8) * push
    }
  }

  const damp = Math.exp(-drag * dt)
  body.vx *= damp
  body.vy *= damp
  body.vz *= damp

  body.x += body.vx * dt
  body.y += body.vy * dt
  body.z += body.vz * dt

  // Soft elastic wall containment
  if (body.y < opts.minY) {
    body.y = opts.minY
    if (body.vy < 0) body.vy = -body.vy * 0.55
  } else if (body.y > opts.maxY) {
    body.y = opts.maxY
    if (body.vy > 0) body.vy = -body.vy * 0.55
  }
  const newR = Math.hypot(body.x, body.z)
  if (newR > opts.maxRadius && newR > 1e-5) {
    const nx = body.x / newR
    const nz = body.z / newR
    body.x = nx * opts.maxRadius
    body.z = nz * opts.maxRadius
    const vn = body.vx * nx + body.vz * nz
    if (vn > 0) {
      body.vx -= 1.55 * vn * nx
      body.vz -= 1.55 * vn * nz
    }
  }
}
