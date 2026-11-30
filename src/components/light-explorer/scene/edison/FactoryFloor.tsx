'use client'

import { useLayoutEffect, useMemo, useRef, type RefObject } from 'react'
import { OrbitControls } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { Group, MathUtils, PerspectiveCamera, Shape, Vector3 } from 'three'
import { useExplorer } from '@/lib/explorer-store'
import { leAudio } from '@/lib/explorer-audio'
import type { CampusScenario } from './campus-scenarios'
import { PeriodApparatus, PeriodPiece } from './PeriodEquipment'
import { FluorescentApparatus, FluorescentPiece } from './FluorescentEquipment'
import CampusScene from './CampusScene'
import { FactoryBench, FactoryPiece, FactoryProcess, FactorySign, PumpLine, SWITCH_CONTACT } from './FactoryProps'
import type { LampComponentId } from '@/data/types'
import { getComponentWorldPos } from '../lamp/EdisonLamp'
import { LampBench, MaterialApparatus, TrialApparatus, VacuumApparatus } from '../Laboratory'
import MenloScene from '../menlo/MenloScene'
import { TEST_BENCH, VACUUM_BENCH, TOUR_ROOMS, menloFrame } from '../menlo/menlo-camera'
import { UPPER, WORKSTATIONS, floorHeight, menloWorkSpot, placeAt, routeMenlo, sameLevel, segmentWalk, stationOrigin, stationRoom, stepOnCampus, workStand, type MenloFocus, type MenloRoom } from '../menlo/menlo-layout'
import FactoryWorker from './FactoryWorker'
import { START, areaAt, canWalk, floorAt, routeBetween, type Building, type CampusArea, type CampusPoint } from './campus-layout'
import { demoFor, sampleSlot, standAt, workSpot, type TongsLocation } from './campus-work'
import { SLOTS, type Action, type Portable, type Shift, type StationId } from './factory-work'

export type WalkTarget = CampusPoint & { action?: Action; freeLab?: boolean; focus?: MenloFocus }
export type FactoryControls = {
  keys: Set<string>
  target: WalkTarget | null
  position: CampusPoint
  busy: boolean
}

const CARRY_SCALE = 0.82
const WALK_SPEED = 5.5
const GUIDE_ARROW = new Shape()
  .moveTo(0, 0.29).lineTo(-0.2, -0.02).lineTo(-0.08, -0.02).lineTo(-0.08, -0.24)
  .lineTo(0.08, -0.24).lineTo(0.08, -0.02).lineTo(0.2, -0.02).closePath()

function WorkMarker({ scenario, action, onClick, menlo }: { scenario: CampusScenario; action: Action; onClick: () => void; menlo: boolean }) {
  const slot = SLOTS[action.slot]
  const [x, y, z] = slot.point
  const approach = menlo ? workStand(slot.station, z) : standAt(slot.station, z, scenario.stations)
  const [ox, , oz] = menlo ? stationOrigin(slot.station) : [scenario.buildings[scenario.stations[slot.station].building].x, 0, scenario.buildings[scenario.stations[slot.station].building].z]
  const markerY = y + (action.slot === 'testHanging' ? 0.26 : scenario.era !== 'fluorescent' && (action.part === 'lamp' || action.part === 'globe') ? 1.16 : 0.35)
  return (
    <group onClick={(event) => { event.stopPropagation(); onClick() }}>
      <mesh position={[approach.x - ox, 0.012, approach.z - oz]} rotation-x={-Math.PI / 2}>
        <ringGeometry args={[0.44, 0.5, 36]} />
        <meshBasicMaterial color="#ffdd91" transparent opacity={0.88} />
      </mesh>
      <mesh position={[x, markerY, z]} rotation-z={Math.PI}>
        <coneGeometry args={[0.105, 0.19, 4]} />
        <meshBasicMaterial color="#ffd07a" />
      </mesh>
      <mesh position={[x, y + 0.09, z]}>
        <sphereGeometry args={[0.24, 9, 6]} />
        <meshBasicMaterial visible={false} />
      </mesh>
    </group>
  )
}

function WorkAnimation({ scenario, action, grip, fraction, sealed, bound, reducedMotion, onFinish }: {
  scenario: CampusScenario; action: Action; grip: RefObject<Group | null>; fraction: RefObject<number>; sealed: boolean; bound: boolean; reducedMotion: boolean
  onFinish: (action: Action) => void
}) {
  const transfer = useRef<Group>(null)
  const finished = useRef(false)
  const cuePlayed = useRef(false)
  const hand = useMemo(() => new Vector3(), [])
  const bench = useMemo(() => new Vector3(...SLOTS[action.slot].point), [action.slot])
  const duration = reducedMotion ? 0.2 : action.effect ? { blow: 2.6, pump: 2.8, bake: 2.35, cut: 1.65, heat: 1.8, seal: 2, light: 1.9, fit: 1.35, solder: 1.7, mix: 2.2, press: 2.45, sinter: 2.75, wind: 2.7, rewind: 2.7, mount: 2.05, dry: 3.3, fill: 2.65, coat: 2.6, preheat: 1.5, mercury: 1.45 }[action.effect] : 0.73

  useFrame((_, rawDelta) => {
    fraction.current = Math.min(1, fraction.current + Math.min(0.11, rawDelta) / duration)
  }, -1.5)

  useFrame(() => {
    if (finished.current) return
    const t = fraction.current
    if (!cuePlayed.current) {
      if ((action.effect === 'light' || action.effect === 'preheat') && t >= SWITCH_CONTACT) {
        leAudio.switchClick(action.effect === 'preheat' || scenario.era !== 'fluorescent')
        cuePlayed.current = true
      } else if (action.effect === 'fill' && t >= 0.19) {
        leAudio.gasValveHiss()
        cuePlayed.current = true
      } else if (action.effect === 'press' && t >= 0.48) {
        leAudio.buildTick()
        cuePlayed.current = true
      }
    }
    if (transfer.current && grip.current) {
      grip.current.getWorldPosition(hand)
      transfer.current.parent?.worldToLocal(hand)
      const goingToHand = action.verb === 'take'
      const eased = MathUtils.smoothstep(t, goingToHand ? 0.23 : 0.07, goingToHand ? 0.98 : 0.8)
      transfer.current.position.lerpVectors(goingToHand ? bench : hand, goingToHand ? hand : bench, eased)
      if (action.slot === 'testHanging') {
        transfer.current.rotation.set(0, reducedMotion ? 0 : eased * Math.PI * 2,
          (goingToHand ? 1 - eased : eased) * Math.PI, 'ZXY')
      } else if (!reducedMotion && scenario.era !== 'edison-1879' && scenario.era !== 'fluorescent' && action.verb === 'place' && action.slot === 'testHolder') {
        transfer.current.rotation.y = eased * Math.PI * 2
      }
      if (!reducedMotion) transfer.current.position.y += Math.sin(Math.PI * eased) * (action.part === 'globe' ? 0.42 : 0.18)
      transfer.current.scale.setScalar(goingToHand ? MathUtils.lerp(1, CARRY_SCALE, eased) : MathUtils.lerp(CARRY_SCALE, 1, eased))
    }
    if (t >= 1) {
      finished.current = true
      onFinish(action)
    }
  })

  return action.effect ? (scenario.era === 'edison-1879' || action.effect === 'heat' || action.effect === 'seal' || action.effect === 'solder'
    ? <FactoryProcess effect={action.effect} slot={action.slot} fraction={fraction} reducedMotion={reducedMotion} /> : null) : (
    <group ref={transfer} position={SLOTS[action.slot].point}>
      {action.part && <CampusPiece scenario={scenario} part={action.part} slot={action.verb === 'place' ? action.slot : undefined} sealed={sealed} bound={bound} lit={false} mercury={sealed} />}
    </group>
  )
}

function CampusPiece({ scenario, preheat = false, mercury = false, coating, ...props }: Parameters<typeof FactoryPiece>[0] & {
  scenario: CampusScenario; preheat?: boolean; mercury?: boolean; coating?: RefObject<number>
}) {
  if (scenario.era === 'edison-1879' || props.part === 'tongs') return <FactoryPiece {...props} />
  if (scenario.era === 'fluorescent') return <FluorescentPiece {...props} preheat={preheat} mercury={mercury} bound={Boolean(props.bound)} coating={coating} />
  return <PeriodPiece {...props} gas={scenario.era !== 'tungsten'} doubleCoil={scenario.era === 'incandescent-era'} />
}

export default function FactoryFloor({ scenario, shift, action, animation, sample, tongs, area, controls, reducedMotion, atBench, onRequest, onBench, onTongs, onOperate, onFinish, onDoor, onArea, onRequestFreeLab, onEnterFreeLab, menlo }: {
  scenario: CampusScenario; shift: Shift; action?: Action; animation: Action | null; sample: Action | null; tongs: TongsLocation
  area: CampusArea; controls: RefObject<FactoryControls>; reducedMotion: boolean; atBench: boolean
  onRequest: () => void; onBench: (station: StationId) => void; onTongs: () => void
  onOperate: (action: Action) => void; onFinish: (action: Action) => void
  onDoor: (building: Building) => void; onArea: (area: CampusArea) => void
  onRequestFreeLab: () => void; onEnterFreeLab: () => void
  menlo?: { room: MenloRoom; onRoom: (room: MenloRoom) => void; onVisit: (id: MenloFocus) => void; onArrive: (id: MenloFocus) => void; walk: (p: CampusPoint) => void; blocked: boolean }
}) {
  const { buildings, stations, upstairs, orders, practices, toolTrial } = scenario
  const period = scenario.era !== 'edison-1879'
  const fluorescent = scenario.era === 'fluorescent'
  const actor = useRef<Group>(null)
  const grip = useRef<Group>(null)
  const fraction = useRef(0)
  const gesture = useRef<Action | null>(null)
  const guide = useRef<Group>(null)
  const pose = useRef({ stride: 0, moving: false })
  const livePosition = useRef<CampusPoint>({ ...START })
  const currentRoom = useRef<MenloRoom>('yard')
  const focus = useExplorer((s) => s.menloFocus)
  const tour = useExplorer((s) => menlo ? s.tourStep : -1)
  const photo = useExplorer((s) => Boolean(menlo && s.photoMode))
  const demoLight = useExplorer((s) => Boolean(menlo && (s.demonstration || s.tourStep === 0 || s.tourStep === 4)))
  const room = TOUR_ROOMS[tour] ?? menlo?.room
  const component = useMemo(() => new Vector3(), [])
  const desired = useMemo(() => new Vector3(), [])
  const aim = useMemo(() => new Vector3(), [])
  const resetCamera = useRef(false)
  const currentArea = useRef<CampusArea>('yard')
  const route = useRef<{ target: WalkTarget | null; points: CampusPoint[] }>({ target: null, points: [] })
  const cameraAim = useMemo(() => new Vector3(), [])
  const followReady = useRef(false)
  const arrivalTime = useRef(0)
  const done = shift.index === orders.length
  const lit = done || (animation?.index !== -1 && animation?.effect === 'light')
  const afterEffect = (effect: Action['effect']) => orders.some((order, index) => index < shift.index && order.kind === 'work' && order.effect === effect)
  const sealed = afterEffect('seal')
  const preheated = !lit && (afterEffect('preheat') || (animation?.index !== -1 && animation?.effect === 'preheat'))
  const charged = afterEffect('mercury') || (animation?.index !== -1 && animation?.effect === 'mercury')
  const atExhaust = shift.inventory.lamp === 'pumpCradle'
  const bound = period ? afterEffect('solder') : shift.inventory.cord === 'testCord'
  const night = useExplorer((s) => s.nightMode || s.demonstration)
  const active = animation ?? action
  const station = active ? SLOTS[active.slot].station : done ? 'test' : null
  const held: Portable | null = shift.held ?? (tongs === 'hand' ? 'tongs' : null)
  const demo = demoFor(animation ?? sample, practices, toolTrial)
  const activeDemo = demoFor(animation, practices, toolTrial)

  useLayoutEffect(() => {
    const reset = () => { resetCamera.current = true }
    if (menlo) window.addEventListener('le:reset-camera', reset)
    return () => window.removeEventListener('le:reset-camera', reset)
  }, [menlo])

  useLayoutEffect(() => {
    const current = controls.current.position
    actor.current?.position.set(current.x, period ? floorAt(current, upstairs) : floorHeight(current), current.z)
  }, [atBench, controls, period, upstairs])

  useFrame(({ camera, size }, rawDelta) => {
    if (atBench || !actor.current) {
      followReady.current = false
      return
    }
    const { position, rotation } = actor.current
    const input = controls.current
    const dt = MathUtils.clamp(rawDelta, 0, 0.11)
    const st = useExplorer.getState()
    const frozen = Boolean(menlo && (st.menloFocus || st.photoMode || st.tourStep >= 0 || menlo.blocked || st.panel || st.achievementsOpen))
    const { keys, target } = input
    pose.current.moving = false
    if (gesture.current !== animation) {
      gesture.current = animation
      fraction.current = 0
    }

    if (route.current.target !== target) route.current = { target, points: target ? (menlo ? routeMenlo(input.position, target) : routeBetween(position, target, upstairs)) : [] }
    if (target && !route.current.points.length && menlo) input.target = null
    const waypoint = route.current.points[0]
    let facing = rotation.y

    if (animation) {
      const slot = SLOTS[animation.slot]
      const building = buildings[stations[slot.station].building]
      const [x, , z] = menlo ? stationOrigin(slot.station) : [building.x, 0, building.z]
      facing = Math.atan2(position.x - x - slot.point[0], position.z - z - slot.point[2])
    } else if (!input.busy && !frozen) {
      const dx = waypoint ? waypoint.x - position.x : Number(keys.has('d') || keys.has('arrowright')) - Number(keys.has('a') || keys.has('arrowleft'))
      const dz = waypoint ? waypoint.z - position.z : Number(keys.has('s') || keys.has('arrowdown')) - Number(keys.has('w') || keys.has('arrowup'))
      const distance = Math.hypot(dx, dz)

      if (distance > 0.001) {
        const scale = Math.min(waypoint ? distance : Infinity, (menlo ? 7.5 : WALK_SPEED) * dt) / distance
        let next: CampusPoint = { x: position.x + dx * scale, z: position.z + dz * scale }
        if (menlo) {
          const from = input.position
          const seek = (p: CampusPoint) => {
            const goal = stepOnCampus(from, p)
            return segmentWalk(from, goal) ? goal : null
          }
          next = seek(next) ?? seek({ x: next.x, z: from.z }) ?? seek({ x: from.x, z: next.z }) ?? from
        } else if (!canWalk(next, upstairs)) {
          next.x = canWalk({ x: next.x, z: position.z }, upstairs) ? next.x : position.x
          if (!canWalk(next, upstairs)) next.z = position.z
        }
        const moved = Math.hypot(next.x - position.x, next.z - position.z)
        if (moved > 0.0005) {
          facing = Math.atan2(position.x - next.x, position.z - next.z)
          pose.current.moving = true
          pose.current.stride += moved * 8.5
          position.set(next.x, menlo ? floorHeight(next) : floorAt(next, upstairs), next.z)
          Object.assign(input.position, next)
          Object.assign(livePosition.current, next)
          if (menlo) {
            const room = placeAt(next)
            if (room !== currentRoom.current) {
              currentRoom.current = room
              menlo.onRoom(room)
            }
          }
          const location = menlo ? (['lab', 'upperLab', 'trials'].includes(currentRoom.current) ? 'lab'
            : currentRoom.current === 'shop' || currentRoom.current === 'glass' ? currentRoom.current : 'yard') : areaAt(next)
          if (location !== currentArea.current) {
            currentArea.current = location
            onArea(location)
          }
        }
      }

      if (waypoint && sameLevel(waypoint, input.position) && Math.hypot(waypoint.x - position.x, waypoint.z - position.z) < 0.009) {
        route.current.points.shift()
        if (!route.current.points.length && target) {
          input.target = null
          if (target.freeLab) onEnterFreeLab()
          else if (target.action) onOperate(target.action)
          else if (target.focus) menlo?.onArrive(target.focus)
        }
      }
    }

    const turn = facing - rotation.y
    rotation.y += Math.atan2(Math.sin(turn), Math.cos(turn)) * (reducedMotion ? 1 : 1 - Math.exp(-dt * 20))

    if (!menlo && guide.current && action) {
      const goal = routeBetween(position, workSpot(action, stations), upstairs).find((point) => Math.hypot(point.x - position.x, point.z - position.z) > 0.45)
      if (goal) {
        const dx = goal.x - position.x
        const dz = goal.z - position.z
        const step = 1.3 / Math.hypot(dx, dz)
        const arrowX = dz > 0 && Math.abs(dx * step) < 0.55 ? (position.x > 0 ? -0.8 : 0.8) : dx * step
        const arrow = { x: position.x + arrowX, z: position.z + Math.min(-0.15, dz * step) }
        guide.current.visible = !input.busy && canWalk(arrow, upstairs)
        guide.current.position.set(arrow.x, floorAt(arrow, upstairs) + 0.029, arrow.z)
        guide.current.rotation.y = Math.atan2(-dx, -dz)
      } else guide.current.visible = false
    }

    if (menlo) {
      if (st.photoMode) return
      const frame = menloFrame(st.menloFocus, st.tourStep, st.buildStep, st.mode === 'exploded')
      const outside = currentRoom.current === 'yard'
      const aspect = size.width / size.height
      const portrait = MathUtils.clamp((1 - aspect) * 1.45, 0, 1)
      if (frame) {
        desired.set(frame[0], frame[1], frame[2])
        aim.set(frame[3], frame[4], frame[5])
        if (st.menloFocus === 'test' && st.focusId && st.tourStep < 0 && !st.buildActive && !resetCamera.current) {
          getComponentWorldPos(st.focusId as LampComponentId, component).add(aim.set(...TEST_BENCH))
          aim.copy(component)
          desired.set(component.x - 0.23, component.y + 0.18, component.z + 0.9)
        }
        desired.z += portrait * (st.tourStep === 0 ? 4 : st.menloFocus === 'trials' ? 6.1 : 0.85)
        if (st.tourStep < 0) {
          aim.y -= portrait * (st.menloFocus === 'trials' ? 0.7 : 0.48)
          if (st.menloFocus === 'trials') desired.x = MathUtils.lerp(desired.x, aim.x, portrait)
        }
      } else {
        desired.set(position.x + (outside ? 0.65 : 0), position.y + (outside ? 5.5 : 3.55), position.z + (outside ? 9.6 : 4.45) + portrait * 2.1)
        aim.set(position.x, position.y + (outside ? 0.9 : 0.63), position.z - (outside ? 2.9 : 0.69))
      }
      const blend = !followReady.current || reducedMotion ? 1 : 1 - Math.exp(-dt * 7)
      camera.position.lerp(desired, blend)
      cameraAim.lerp(aim, blend)
      camera.lookAt(cameraAim)
      if (camera instanceof PerspectiveCamera) {
        const fov = MathUtils.lerp(camera.fov, frame ? 39 : outside ? 52 : 48, blend)
        if (Math.abs(camera.fov - fov) > 0.02) {
          camera.fov = fov
          camera.updateProjectionMatrix()
        }
      }
      followReady.current = true
      if (resetCamera.current && st.focusId) st.setFocus(null)
      resetCamera.current = false
      return
    }

    const location = currentArea.current
    const outside = location === 'yard'
    const portrait = MathUtils.clamp((1 - size.width / size.height) / 0.62, 0, 1)
    arrivalTime.current += dt
    const arrival = outside && !reducedMotion ? 1 - MathUtils.smoothstep(arrivalTime.current, 0.07, 2.7) : 0
    const focused = station && stations[station].building === location ? stations[station] : null
    const spot = station ? (active ? workSpot(active, stations) : standAt(station, undefined, stations)) : null
    const focus = focused && spot ? 1 - MathUtils.smoothstep(Math.hypot(spot.x - position.x, spot.z - position.z), 0.85, 3 + portrait * 0.65) : 0
    const localX = outside ? 0 : position.x - buildings[location].x
    const shoulder = MathUtils.clamp(0.48 - 0.45 * localX, -0.68, 0.68)
    const follow = followReady.current && !reducedMotion ? 1 - Math.exp(-dt * 8) : 1
    const center = focused ? buildings[focused.building].x + (active ? SLOTS[active.slot].point[0] : focused.x) : position.x
    camera.position.set(
      MathUtils.lerp(camera.position.x, position.x + shoulder * (1 - arrival), follow),
      MathUtils.lerp(camera.position.y, position.y + (outside ? 5.35 + 5.1 * arrival : 3.68) + portrait * 0.6, follow),
      MathUtils.lerp(camera.position.z, position.z + (outside ? 10.9 + 15.2 * arrival : (5.22 - (period ? focus * 0.86 : 0))) + portrait * 2.55, follow),
    )
    cameraAim.set(
      MathUtils.lerp(cameraAim.x, position.x + MathUtils.clamp(center - position.x, -1.85, 1.85) * focus * 0.6, follow),
      MathUtils.lerp(cameraAim.y, position.y + (outside ? 0.96 + arrival * 1.18 : 0.75 + focus * 0.15), follow),
      MathUtils.lerp(cameraAim.z, position.z - (outside ? 2.5 + 4.1 * arrival : 0.9 - focus * 0.51 - portrait * 0.25), follow),
    )
    camera.lookAt(cameraAim)
    if (camera instanceof PerspectiveCamera) {
      const fov = MathUtils.lerp(camera.fov, outside ? 50 + portrait * 10 + arrival * 3 : 43 - (period ? focus * 3 : 0), follow)
      if (Math.abs(camera.fov - fov) > 0.02) {
        camera.fov = fov
        camera.updateProjectionMatrix()
      }
    }
    followReady.current = true
  }, -2)

  if (atBench) return null
  const walk = (point: WalkTarget) => {
    if (menlo) menlo.walk(point)
    else if (!controls.current.busy && !useExplorer.getState().transitioning) controls.current.target = point
  }
  const demoHere = demo && (menlo ? stationRoom(SLOTS[demo.action.slot].station) === room : stations[SLOTS[demo.action.slot].station].building === area)
  const samplePart = demoHere ? (activeDemo ? demo.input : demo.output) : undefined
  const showLamp = !demoHere || demo.action.slot !== 'testSwitch' || !samplePart
  const gas = scenario.era === 'langmuir' || scenario.era === 'incandescent-era'
  const hangingSample = gas && demo?.action.slot === 'testSwitch'
  const samplePoint = demoHere ? SLOTS[hangingSample ? 'testHanging' : sampleSlot(demo.action.slot)].point : null
  const jobVacuum = shift.inventory.lamp === 'pumpCradle' || Boolean(animation && SLOTS[animation.slot].station === 'vacuum') || Boolean(demoHere && demo?.action.slot === 'pumpCradle')
  const filled = (atExhaust && afterEffect('fill')) || sample?.effect === 'fill'
  const evacuating = (atExhaust && (afterEffect('dry') || afterEffect('pump'))) || sample?.effect === 'dry' || sample?.effect === 'pump'

  const stationContents = (id?: StationId) => {
    const here = (station: StationId) => menlo ? id === station : stations[station].building === area
    return <>
        {(Object.keys(stations) as StationId[]).filter((id) => here(id) && (!menlo || id !== 'test')).map((id) => (
          <FactoryBench key={id} station={id} layout={stations[id]} lit={done || (id === 'test' && sample?.effect === 'light' && !animation)}
            effect={id === station ? animation?.effect : undefined} fraction={fraction} onVisit={() => onBench(id)}
            apparatus={fluorescent ? <FluorescentApparatus station={id} effect={id === station ? animation?.effect : undefined}
              fraction={fraction} reducedMotion={reducedMotion} filled={id === 'vacuum' && filled} evacuating={id === 'vacuum' && evacuating} />
              : period ? <PeriodApparatus station={id} gas={gas} doubleCoil={scenario.era === 'incandescent-era'}
              effect={id === station ? animation?.effect : undefined} fraction={fraction} reducedMotion={reducedMotion}
              lit={id === 'test' && (done || sample?.effect === 'light')}
              filled={id === 'vacuum' && filled}
              evacuating={id === 'vacuum' && evacuating} /> : menlo && id === 'vacuum' && !jobVacuum ? <></> : undefined} />
        ))}
        {Object.entries(shift.inventory).map(([part, slot]) => {
          if (!here(SLOTS[slot].station) || part === animation?.part ||
            (part === 'gather' && animation?.index !== -1 && animation?.effect === 'blow') ||
            (menlo && focus === 'test' && part === 'lamp' && slot === 'contactRest') ||
            (bound && (part === 'plateA' || part === 'plateB' || part === 'cord')) ||
            (part === 'lamp' && (slot === 'testHolder' || slot === 'testHanging') && (!showLamp || Boolean(menlo && (done || focus === 'test')))) ||
            (period && demoHere && samplePart && slot === demo.action.slot) ||
            (part === 'coil' && slot === 'die' && animation?.effect === 'rewind')) return null
          return (
            <group key={part} position={SLOTS[slot].point} rotation-z={slot === 'testHanging' ? Math.PI : 0} onClick={(event) => {
              event.stopPropagation()
              if (action?.verb === 'take' && action.part === part) onRequest()
              else onBench(SLOTS[slot].station)
            }}>
              <CampusPiece scenario={scenario} part={part as Portable} slot={slot} sealed={sealed} bound={bound} lit={lit}
                preheat={preheated} mercury={charged} coating={animation?.index !== -1 && animation?.effect === 'coat' ? fraction : undefined}
                ramp={animation?.index !== -1 && (animation?.effect === 'light' || (part === 'coil' && animation?.effect === 'mount')) ? fraction : undefined} />
            </group>
          )
        })}
        {tongs !== 'hand' && here(SLOTS[tongs].station) && animation?.part !== 'tongs' && (
          <group position={SLOTS[tongs].point} onClick={(event) => { event.stopPropagation(); onTongs() }}>
            <FactoryPiece part="tongs" sealed={false} lit={false} />
          </group>
        )}
        {demoHere && demo && !(menlo && focus === 'test' && demo.action.slot === 'testSwitch') && here(SLOTS[demo.action.slot].station) && samplePart && samplePoint && (
          <group rotation-z={hangingSample ? Math.PI : 0} position={samplePoint.map((value, axis) => axis === 2 && !period && demo.action.slot !== 'testSwitch' ? value + 0.16 : value) as [number, number, number]}>
            <CampusPiece scenario={scenario} part={samplePart} sealed={(demo.action.effect === 'seal' && !activeDemo) || demo.action.slot === 'testSwitch'}
              bound={period && (demo.action.slot === 'testSwitch' || demo.action.effect === 'solder' && !activeDemo)} lit={demo.action.effect === 'light'}
              preheat={demo.action.effect === 'preheat'} mercury={demo.action.effect === 'mercury' || demo.action.slot === 'testSwitch'}
              coating={activeDemo?.action.effect === 'coat' ? fraction : undefined}
              ramp={activeDemo?.action.effect === 'light' || (period && activeDemo?.action.effect === 'mount') ? fraction : undefined} />
          </group>
        )}
        {!menlo && area === 'lab' && (
          <group onClick={(event) => { event.stopPropagation(); onRequestFreeLab() }}>
            <FactorySign name="Free Lab" color="#b3cfba" at={[4.8, 1.48, -4.25]} size={[1.22, 0.38]} />
          </group>
        )}
        {!period && here('vacuum') && ((shift.inventory.lamp === 'pumpCradle' && !sealed) || activeDemo?.action.effect === 'pump') && <PumpLine />}
        {action && !animation && here(SLOTS[action.slot].station) && <WorkMarker scenario={scenario} action={action} onClick={onRequest} menlo={Boolean(menlo)} />}
        {animation && here(SLOTS[animation.slot].station) && (
          <WorkAnimation key={`${animation.index}:${animation.verb}:${animation.label}`} scenario={scenario} action={animation} grip={grip} fraction={fraction}
            sealed={sealed} bound={bound} reducedMotion={reducedMotion} onFinish={onFinish} />
        )}
    </>
  }

  return (
    <>
      {menlo && room ? <>
        <MenloScene room={room} night={night || demoLight} demo={demoLight} walk={walk} focus={menlo.onVisit}>
          {(Object.keys(stations) as StationId[]).filter((id) => stationRoom(id) === room).map((id) =>
            <group key={id} position={stationOrigin(id)}>{stationContents(id)}</group>)}
          {room === 'upperLab' && <>
            <group position={TEST_BENCH}>
              <LampBench benchZ={TEST_BENCH[2]} showLamp={focus === 'test' || done || (!['testHolder', 'contactRest'].includes(shift.inventory.lamp ?? '') && !(animation?.part === 'lamp' && SLOTS[animation.slot].station === 'test') && !(demoHere && demo?.action.slot === 'testSwitch'))} visit={() => onBench('test')} jobSwitch={animation?.effect === 'light' ? fraction : undefined} />
            </group>
            {(!jobVacuum || focus === 'vacuum' || tour === 2) &&
              <group position={VACUUM_BENCH}><VacuumApparatus visit={() => onBench('vacuum')} /></group>}
            <group position={[WORKSTATIONS.filament.x, UPPER + 0.04, WORKSTATIONS.filament.z]} rotation-y={Math.PI / 2}>
              <MaterialApparatus />
            </group>
          </>}
          {room === 'trials' && <TrialApparatus />}
        </MenloScene>
        {photo && <OrbitControls target={cameraAim.toArray()} enableDamping enablePan={false} minDistance={0.55} maxDistance={18} maxPolarAngle={1.54} />}
      </> : <CampusScene scenario={scenario} area={area} position={livePosition} night={night} reducedMotion={reducedMotion} onDoor={onDoor} walk={walk}>
        {stationContents()}
      </CampusScene>}
      {action && !menlo && (
        <group ref={guide} visible={false}>
          <mesh rotation-x={-Math.PI / 2}><shapeGeometry args={[GUIDE_ARROW]} /><meshBasicMaterial color="#ffdd91" /></mesh>
        </group>
      )}
      <group ref={actor} visible={!menlo || (tour < 0 && !focus)} name="Campus worker" position={[START.x, 0, START.z]}>
        <FactoryWorker era={scenario.era} pose={pose} action={animation} progress={fraction} grip={grip} held={held} reducedMotion={reducedMotion}>
          {held && animation?.part !== held && (
            <group scale={CARRY_SCALE}><CampusPiece scenario={scenario} part={held} sealed={sealed} bound={bound} lit={false} mercury={charged}
              toolMotion={!reducedMotion && animation === toolTrial.action ? fraction : undefined} /></group>
          )}
        </FactoryWorker>
      </group>
    </>
  )
}
