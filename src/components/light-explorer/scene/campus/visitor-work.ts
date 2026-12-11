import { MathUtils, Vector3 } from 'three'
import type { CampusPoint } from './campus-position'

export type WorkSpot = { hand: Vector3; yaw: number }
export type WorkRoute = {
  floorHeight?: (point: CampusPoint) => number
  canStand: (point: CampusPoint) => boolean
  moveVisitor: (from: CampusPoint, dx: number, dz: number) => CampusPoint
  walkingRoute: (from: CampusPoint, to: CampusPoint) => CampusPoint[]
}
export function workSpot(x: number, y: number, z: number, yaw = 0): WorkSpot {
  return { hand: new Vector3(x, y, z), yaw }
}

export const JUG_TILT = -1.15
export const JUG_HANDLE = new Vector3(-0.094, 0.104, 0)
export const JUG_LIP = new Vector3(0.133, 0.174, 0)
const up = new Vector3(0, 1, 0)
const roll = new Vector3(0, 0, 1)

export function jugOnBench(x: number, y: number, z: number, yaw: number): WorkSpot {
  const spot = workSpot(x, y, z, yaw)
  spot.hand.add(JUG_HANDLE.clone().applyAxisAngle(up, yaw + Math.PI / 2))
  return spot
}
export function jugOverCell(x: number, lipY: number, z: number, yaw: number): WorkSpot {
  const spot = workSpot(x, lipY, z, yaw)
  const offset = JUG_LIP.clone().sub(JUG_HANDLE).applyAxisAngle(roll, JUG_TILT).applyAxisAngle(up, yaw + Math.PI / 2)
  spot.hand.sub(offset)
  return spot
}

type Pour = {
  home: WorkSpot
  target: WorkSpot
  start?: () => void
  finished?: () => boolean
  seconds?: number
  transfer?: (fraction: number) => void
  sweep?: Vector3
  stop?: () => void
}
type Step =
  | { kind: 'walk'; spot: WorkSpot }
  | { kind: 'move'; spot?: WorkSpot; carry?: boolean; tilt?: number; seconds: number; then?: () => void }
  | { kind: 'flow'; pour: Pour }

// The same frame clock drives the player's feet, wrist and held prop. Simulation
// callbacks fire at contact, and only while the station is still active.
export class VisitorWork {
  readonly hand = new Vector3()
  reach = 0
  yaw = 0
  viewYaw = 0
  tilt = 0
  held = false
  part: string | null = null
  flowing = false
  private steps: Step[] = []
  private elapsed = 0
  private path: CampusPoint[] | null = null
  private fromHand = new Vector3()
  private fromTilt = 0
  private fromReach = 0
  private home?: WorkSpot
  private stopFlow?: () => void
  private listeners = new Set<() => void>()
  label = ''
  get active() { return this.steps.length > 0 }
  subscribe = (listener: () => void) => {
    this.listeners.add(listener)
    return () => { this.listeners.delete(listener) }
  }
  snapshot = () => this.label
  private announce(label: string) {
    if (label === this.label) return
    this.label = label
    this.listeners.forEach(listener => listener())
  }

  handle(spot: WorkSpot, apply: () => void, follow?: WorkSpot) {
    if (this.active) return
    this.steps = [
      { kind: 'walk', spot },
      { kind: 'move', spot, seconds: 0.36, then: apply },
      ...(follow ? [{ kind: 'move' as const, spot: follow, seconds: 0.38 }] : []),
      { kind: 'move', seconds: 0.26 },
    ]
    this.announce('Handling the apparatus')
  }

  fitPart(part: string, from: WorkSpot, to: WorkSpot, place: () => void) {
    if (this.active) return
    this.steps = [
      { kind: 'walk', spot: from },
      { kind: 'move', spot: from, seconds: 0.34, then: () => { this.part = part } },
      { kind: 'move', spot: to, seconds: 0.48, then: () => { this.part = null; place() } },
      { kind: 'move', seconds: 0.26 },
    ]
    this.announce('Fitting the wire')
  }

  pour(pour: Pour) {
    if (this.active) return
    const { home, target, sweep } = pour
    const end = sweep ? { ...target, hand: target.hand.clone().add(sweep) } : target
    this.home = home
    this.stopFlow = pour.stop
    this.steps = [
      { kind: 'walk', spot: home },
      { kind: 'move', spot: home, seconds: 0.32, then: () => { this.held = true } },
      { kind: 'move', carry: true, seconds: 0.38 },
      { kind: 'walk', spot: target },
      { kind: 'move', spot: target, tilt: JUG_TILT, seconds: 0.52, then: () => {
        this.flowing = true
        this.announce('Pouring electrolyte')
        pour.start?.()
      } },
      { kind: 'flow', pour },
      { kind: 'move', spot: end, seconds: 0.27 },
      { kind: 'move', carry: true, seconds: 0.24 },
      { kind: 'walk', spot: home },
      { kind: 'move', spot: home, seconds: 0.38, then: () => { this.held = false } },
      { kind: 'move', seconds: 0.22 },
    ]
    this.announce('Picking up the jug')
  }

  cancel = () => {
    if (this.flowing) this.stopFlow?.()
    this.steps = []
    this.elapsed = 0
    this.path = null
    this.reach = this.tilt = 0
    this.held = this.flowing = false
    this.part = null
    this.home = undefined
    this.stopFlow = undefined
    this.announce('')
  }

  putDown = () => {
    if (this.label === 'Returning the jug' || !this.held || !this.home) { this.cancel(); return }
    if (this.flowing) this.stopFlow?.()
    this.flowing = false
    this.steps = [
      { kind: 'move', carry: true, seconds: 0.36 },
      { kind: 'walk', spot: this.home },
      { kind: 'move', spot: this.home, seconds: 0.38, then: () => { this.held = false } },
      { kind: 'move', seconds: 0.22 },
    ]
    this.beginStep()
    this.announce('Returning the jug')
  }

  private beginStep() {
    this.elapsed = 0
    this.path = null
    this.fromHand.copy(this.hand)
    this.fromReach = this.reach
    this.fromTilt = this.tilt
  }

  private routeTo(position: CampusPoint, spot: WorkSpot, routes: WorkRoute) {
    // Set the right shoulder in line with the handle. Allow for the different
    // table depths, then use the venue's real aisles to get around the bench.
    const sin = Math.sin(spot.yaw), cos = Math.cos(spot.yaw)
    for (let back = 0.4; back <= 1.3; back += 0.06) {
      const stand = { level: position.level, x: spot.hand.x - 0.27 * cos + back * sin, z: spot.hand.z + 0.27 * sin + back * cos }
      if (routes.canStand(stand)) {
        const path = routes.walkingRoute(position, stand)
        if (path.length) return path
      }
    }
    return []
  }

  advance(position: CampusPoint, floor: number, routes: WorkRoute, seconds: number, reduced: boolean) {
    const step = this.steps[0]
    if (!step) return
    const dt = Math.min(seconds, 0.15)
    const turnTo = (yaw: number) => {
      const angle = yaw - this.yaw
      const turn = Math.atan2(Math.sin(angle), Math.cos(angle))
      this.yaw += turn * (reduced ? 1 : 1 - Math.exp(-14 * dt))
      return reduced || Math.abs(turn) < 0.035
    }
    const carryHand = () => this.hand.set(0.27, 1.12, -0.31).applyAxisAngle(up, this.yaw)
      .add(new Vector3(position.x, floor, position.z))
    if (step.kind === 'walk') {
      this.viewYaw = step.spot.yaw
      if (!this.path) {
        this.path = this.routeTo(position, step.spot, routes)
        if (!this.path.length) { this.cancel(); return }
      }
      let budget = reduced ? Infinity : dt * 2.65
      while (this.path.length && budget > 0) {
        const next = this.path[0], dx = next.x - position.x, dz = next.z - position.z
        const distance = Math.hypot(dx, dz)
        if (distance > 0.001) {
          const stride = Math.min(distance, budget)
          const to = routes.moveVisitor(position, dx * stride / distance, dz * stride / distance)
          position.x = to.x
          position.z = to.z
          budget -= stride
          if (Math.hypot(next.x - to.x, next.z - to.z) > 0.001) {
            turnTo(Math.atan2(-dx, -dz))
            if (this.held) carryHand()
            return
          }
        }
        this.path.shift()
      }
      const aligned = turnTo(step.spot.yaw)
      if (this.held) carryHand()
      else this.hand.set(0.27, 0.73, -0.05).applyAxisAngle(up, this.yaw).add(new Vector3(position.x, floor, position.z))
      if (!aligned) return
    } else if (step.kind === 'move') {
      this.elapsed += dt
      const t = reduced ? 1 : MathUtils.smoothstep(this.elapsed, 0, step.seconds)
      if (step.spot) this.hand.copy(this.fromHand).lerp(step.spot.hand, t)
      else if (step.carry) carryHand().lerp(this.fromHand, 1 - t)
      this.reach = MathUtils.lerp(this.fromReach, step.spot || step.carry ? 1 : 0, t)
      this.tilt = MathUtils.lerp(this.fromTilt, step.tilt ?? 0, t)
      if (t < 1) return
      step.then?.()
    } else {
      const { pour } = step
      const duration = pour.seconds ?? 1.6
      const previous = Math.min(1, this.elapsed / duration)
      this.elapsed += dt
      const fraction = Math.min(1, this.elapsed / duration)
      if (pour.sweep) {
        this.hand.copy(pour.target.hand).addScaledVector(pour.sweep, fraction)
        const travel = fraction - previous
        Object.assign(position, routes.moveVisitor(position, pour.sweep.x * travel, pour.sweep.z * travel))
      }
      pour.transfer?.(fraction)
      if (pour.finished ? !pour.finished() : fraction < 1) return
      this.flowing = false
      this.announce('Returning the jug')
    }
    this.steps.shift()
    this.beginStep()
    if (!this.active) this.cancel()
  }
}
