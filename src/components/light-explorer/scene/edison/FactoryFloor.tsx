'use client'

import { Fragment, useCallback, useLayoutEffect, useMemo, useRef, type RefObject } from 'react'
import { useFrame } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib'
import { Group, MathUtils, PerspectiveCamera, Shape, Vector3 } from 'three'
import { useExplorer } from '@/lib/explorer-store'
import { CampusWorker, getWorkState, StationWork, type PieceProps } from '../campus/CampusWork'
import type { CampusControls, WalkTarget } from '../campus/useCampusControls'
import type { CampusJob } from '../campus/useCampusJob'
import { useCampusWalker } from '../campus/useCampusWalker'
import TungstenWorkshop from '../tungsten/Workshop'
import { TUNGSTEN_BENCHES, type TungstenBench } from '../tungsten/tungsten-campus'
import type { CampusScenario } from './campus-scenarios'
import { PeriodApparatus, PeriodPiece } from './PeriodEquipment'
import { FluorescentApparatus, FluorescentPiece } from './FluorescentEquipment'
import { HalogenApparatus, HalogenPiece } from './HalogenEquipment'
import CampusScene from './CampusScene'
import { FactoryBench, FactoryPiece, FactorySign } from './FactoryProps'
import { START, areaAt, canWalk, floorAt, routeBetween, type Building, type CampusArea, type CampusPoint } from './campus-layout'
import { sampleSlot, standAt, workSpot } from './campus-work'
import { SLOTS, type Action, type StationId } from './factory-work'
import LangmuirCampusEquipment from '../langmuir/LangmuirCampusEquipment'
import { getLangmuirComponentWorldPos } from '../langmuir/GasLamp'
import { LANGMUIR_COMPONENT_MAP, type LangmuirComponentId } from '@/data/langmuir-era'
import { LANGMUIR_INSPECTIONS, type LangmuirInspection } from '../langmuir/langmuir-campus'

export type FactoryTarget = WalkTarget & { freeLab?: true | TungstenBench; langmuir?: LangmuirInspection; onBenchArrival?: () => void }

const GUIDE_ARROW = new Shape()
  .moveTo(0, 0.29).lineTo(-0.2, -0.02).lineTo(-0.08, -0.02).lineTo(-0.08, -0.24)
  .lineTo(0.08, -0.24).lineTo(0.08, -0.02).lineTo(0.2, -0.02).closePath()

function walkStep(from: CampusPoint, next: CampusPoint, upstairs: boolean) {
  if (!canWalk(next, upstairs)) {
    next.x = canWalk({ x: next.x, z: from.z }, upstairs) ? next.x : from.x
    if (!canWalk(next, upstairs)) next.z = from.z
  }
  return next
}

export default function FactoryFloor({ scenario, job, area, controls, reducedMotion, atBench, inspection, depositionStage, langmuirFocus, onLangmuirArrival, onLangmuirVisit, onLangmuirPower, onBench, onDoor, onArea, onRecords, onRequestFreeLab, onEnterFreeLab }: {
  scenario: CampusScenario
  job: CampusJob
  area: CampusArea
  controls: RefObject<CampusControls<FactoryTarget>>
  reducedMotion: boolean
  atBench: boolean
  inspection?: TungstenBench
  depositionStage: number
  langmuirFocus?: LangmuirInspection
  onLangmuirArrival: (id: LangmuirInspection, onArrival?: () => void) => void
  onLangmuirVisit: (id: LangmuirInspection) => void
  onLangmuirPower: () => void
  onBench: (station: StationId) => void
  onDoor: (building: Building) => void
  onArea: (area: CampusArea) => void
  onRecords: () => void
  onRequestFreeLab: (bench?: TungstenBench) => void
  onEnterFreeLab: (bench: true | TungstenBench, onBenchArrival?: () => void) => void
}) {
  const { buildings, stations, upstairs, era } = scenario
  const tungsten = era === 'tungsten'
  const langmuir = era === 'langmuir'
  const sceneArea = langmuirFocus ? LANGMUIR_INSPECTIONS[langmuirFocus].room : inspection === undefined ? area : TUNGSTEN_BENCHES[inspection].room
  const { shift, action, animation, sample, done } = job
  const work = getWorkState(scenario, job)
  const { active, station, afterEffect, demo, activeDemo, samplePart } = work
  const fluorescent = era === 'fluorescent'
  const halogen = era === 'halogen'
  const gas = era === 'langmuir' || era === 'incandescent-era'
  const doubleCoil = era === 'incandescent-era'
  const night = useExplorer((s) => s.nightMode || s.demonstration)
  const photo = useExplorer((s) => langmuir && s.photoMode)
  const guide = useRef<Group>(null)
  const livePosition = useRef<CampusPoint>({ ...START })
  const currentArea = useRef<CampusArea>('yard')
  const cameraAim = useMemo(() => new Vector3(), [])
  const inspectionAim = useMemo(() => new Vector3(), [])
  const inspectionCamera = useMemo(() => new Vector3(), [])
  const orbit = useRef<OrbitControlsImpl>(null)
  const inspectionFrame = useRef('')
  const followReady = useRef(false)
  const arrivalTime = useRef(0)
  const floor = useCallback((point: CampusPoint) => floorAt(point, upstairs), [upstairs])
  const origin = (id: StationId): [number, number, number] => {
    const building = buildings[stations[id].building]
    return [building.x, 0, building.z]
  }
  const spotFor = (jobAction: Action) => workSpot(jobAction, stations)
  const walker = useCampusWalker({
    controls, animation, reducedMotion, active: !atBench, speed: 5.5, floor, origin,
    route: (from, to) => routeBetween(from, to, upstairs),
    step: (from, to) => walkStep(from, to, upstairs),
    onMove: (next) => {
      Object.assign(livePosition.current, next)
      const location = areaAt(next)
      if (location !== currentArea.current) {
        currentArea.current = location
        onArea(location)
      }
    },
    onArrive: (target) => {
      if (target.langmuir) onLangmuirArrival(target.langmuir, target.onBenchArrival)
      else if (target.freeLab !== undefined) onEnterFreeLab(target.freeLab, target.onBenchArrival)
      else if (target.action) job.operate(target.action)
    },
  })
  const { fraction } = walker
  useLayoutEffect(() => {
    if (atBench) return
    const position = controls.current.position
    Object.assign(livePosition.current, position)
    currentArea.current = areaAt(position)
  }, [atBench, controls])

  useLayoutEffect(() => {
    if (!langmuirFocus) return
    const reset = () => { inspectionFrame.current = '' }
    window.addEventListener('le:reset-camera', reset)
    return () => window.removeEventListener('le:reset-camera', reset)
  }, [langmuirFocus])

  useFrame(({ camera, size }, rawDelta) => {
    const dt = MathUtils.clamp(rawDelta, 0, 0.11)
    if (photo) return
    if (langmuirFocus && orbit.current) {
      const { focusId, mode, buildActive, buildStep, activeTool, tourStep } = useExplorer.getState()
      const key = [langmuirFocus, focusId, mode, buildStep, tourStep, activeTool, size.width, size.height].join(':')
      if (inspectionFrame.current !== key) {
        inspectionFrame.current = key
        const { room, anchor, aim } = LANGMUIR_INSPECTIONS[langmuirFocus]
        const origin = room === 'yard' ? { x: 0, z: 0 } : buildings[room]
        const x = origin.x + anchor[0]
        const z = origin.z + anchor[2]
        const narrow = size.width < 640
        const exploded = langmuirFocus === 'test' && mode === 'exploded'
        inspectionAim.set(x, aim + (exploded ? 0.73 : 0), z + (langmuirFocus === 'test' ? 0.35 : 0))
        const detail = langmuirFocus === 'test' && focusId && focusId in LANGMUIR_COMPONENT_MAP
        if (detail) getLangmuirComponentWorldPos(focusId as LangmuirComponentId, inspectionAim).add(inspectionCamera.set(x, 0, z + 0.35))
        const horizontal = langmuirFocus === 'archive' ? 1.68 : langmuirFocus === 'test' ? 0.58 : 0.46
        const distance = langmuirFocus === 'mazda' ? 4.1 : langmuirFocus === 'test' && !exploded && activeTool !== 'power' ? 1.68 : 2.75
        inspectionCamera.set(horizontal, exploded ? 0.62 : 0.55, narrow ? distance * 1.22 : distance)
        if (detail) inspectionCamera.set(0.22, 0.19, narrow ? 0.9 : 0.65)
        if (narrow && (buildActive || tourStep >= 0 || activeTool !== 'none')) inspectionAim.y -= 0.29
        camera.position.copy(inspectionAim).add(inspectionCamera)
        orbit.current.target.copy(inspectionAim)
        orbit.current.update()
        if (camera instanceof PerspectiveCamera) {
          camera.fov = 44
          camera.updateProjectionMatrix()
        }
      }
      followReady.current = false
      return
    }
    inspectionFrame.current = ''
    const state = useExplorer.getState()
    const position = walker.advance(dt, langmuir && Boolean(state.panel || state.achievementsOpen || state.cleanUI))
    if (!position) {
      followReady.current = false
      return
    }

    if (guide.current && action) {
      const goal = routeBetween(position, spotFor(action), upstairs).find((point) => Math.hypot(point.x - position.x, point.z - position.z) > 0.45)
      if (goal) {
        const dx = goal.x - position.x
        const dz = goal.z - position.z
        const step = 1.3 / Math.hypot(dx, dz)
        const arrowX = dz > 0 && Math.abs(dx * step) < 0.55 ? (position.x > 0 ? -0.8 : 0.8) : dx * step
        const arrow = { x: position.x + arrowX, z: position.z + Math.min(-0.15, dz * step) }
        guide.current.visible = !controls.current.busy && canWalk(arrow, upstairs)
        guide.current.position.set(arrow.x, floor(arrow) + 0.029, arrow.z)
        guide.current.rotation.y = Math.atan2(-dx, -dz)
      } else guide.current.visible = false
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
      MathUtils.lerp(camera.position.y, position.y + (outside ? (tungsten ? 6.5 : 5.35) + 5.1 * arrival : 3.68) + portrait * 0.6, follow),
      MathUtils.lerp(camera.position.z, position.z + (outside ? (tungsten ? 15.1 : 10.9) + 15.2 * arrival : 5.22 - focus * 0.86) + portrait * 2.55, follow),
    )
    cameraAim.set(
      MathUtils.lerp(cameraAim.x, position.x + MathUtils.clamp(center - position.x, -1.85, 1.85) * focus * 0.6, follow),
      MathUtils.lerp(cameraAim.y, position.y + (outside ? 0.96 + arrival * 1.18 : 0.75 + focus * 0.15), follow),
      MathUtils.lerp(cameraAim.z, position.z - (outside ? 2.5 + 4.1 * arrival : 0.9 - focus * 0.51 - portrait * 0.25), follow),
    )
    camera.lookAt(cameraAim)
    if (camera instanceof PerspectiveCamera) {
      const fov = MathUtils.lerp(camera.fov, outside ? 50 + portrait * 10 + arrival * 3 : 43 - focus * 3, follow)
      if (Math.abs(camera.fov - fov) > 0.02) {
        camera.fov = fov
        camera.updateProjectionMatrix()
      }
    }
    followReady.current = true
  }, -2)

  if (atBench && !tungsten && !langmuir) return null
  const walk = (point: CampusPoint) => {
    if (!atBench && !controls.current.busy && !useExplorer.getState().transitioning) controls.current.target = point
  }

  const atExhaust = shift.inventory.lamp === 'pumpCradle'
  const filled = (atExhaust && afterEffect('fill')) || sample?.effect === 'fill'
  const evacuating = (atExhaust && (afterEffect('dry') || afterEffect('pump'))) || sample?.effect === 'dry' || sample?.effect === 'pump'
  const bound = afterEffect('solder')
  const visuals = {
    bound, fluorescent, twirlTestLamp: !fluorescent && !halogen,
    showProcess: animation?.effect === 'heat' || animation?.effect === 'seal' || animation?.effect === 'solder',
    renderPiece: ({ preheat = false, mercury = false, coating, ...props }: PieceProps) => {
      if (props.part === 'tongs') return <FactoryPiece {...props} />
      if (fluorescent) return <FluorescentPiece {...props} preheat={preheat} mercury={mercury} bound={Boolean(props.bound)} coating={coating} />
      if (halogen) {
        if (props.part === 'wire' || props.part === 'coil' || props.part === 'leads') return <PeriodPiece {...props} gas doubleCoil={false} />
        return <HalogenPiece {...props} bound={Boolean(props.bound)} />
      }
      return <PeriodPiece {...props} gas={gas} doubleCoil={doubleCoil} />
    },
  }
  const demoSlot = demo?.action.slot
  const hangingSample = gas && demoSlot === 'testSwitch'
  const samplePiece = demo && samplePart && {
    part: samplePart,
    point: SLOTS[hangingSample ? 'testHanging' : sampleSlot(demo.action.slot)].point,
    upsideDown: hangingSample,
    sealed: (demo.action.effect === 'seal' && !activeDemo) || demoSlot === 'testSwitch',
    bound: demoSlot === 'testSwitch' || (demo.action.effect === 'solder' && !activeDemo),
    lit: demo.action.effect === 'light',
    preheat: demo.action.effect === 'preheat',
    mercury: demo.action.effect === 'mercury' || demoSlot === 'testSwitch',
    coating: activeDemo?.action.effect === 'coat' ? fraction : undefined,
    ramp: activeDemo?.action.effect === 'light' || activeDemo?.action.effect === 'mount' ? fraction : undefined,
  }

  return (
    <>
      <CampusScene scenario={scenario} area={sceneArea} position={livePosition} night={night} reducedMotion={reducedMotion} onDoor={atBench ? () => {} : onDoor} onRecords={onRecords} walk={walk}
        yard={langmuir && <LangmuirCampusEquipment room="yard" night={night} onVisit={onLangmuirVisit} onPower={onLangmuirPower} />}>
        {(Object.keys(stations) as StationId[]).filter((id) => stations[id].building === sceneArea).map((id) => {
          const effect = id === station ? animation?.effect : undefined
          const apparatus = { station: id, effect, fraction, reducedMotion, filled: id === 'vacuum' && filled, evacuating: id === 'vacuum' && evacuating }
          return (
            <Fragment key={id}>
              <FactoryBench station={id} layout={stations[id]} lit={done || (id === 'test' && sample?.effect === 'light' && !animation)}
                effect={effect} fraction={fraction} onVisit={() => { if (!atBench) onBench(id) }}
                apparatus={fluorescent ? <FluorescentApparatus {...apparatus} />
                  : halogen ? <HalogenApparatus {...apparatus} />
                  : <PeriodApparatus {...apparatus} gas={gas} doubleCoil={doubleCoil}
                    lit={id === 'test' && (done || sample?.effect === 'light')} />} />
              <StationWork station={id} job={job} work={work} visuals={visuals} walker={walker} origin={origin(id)} spotFor={spotFor}
                reducedMotion={reducedMotion} onBench={(station) => { if (!atBench) onBench(station) }} onTongs={() => { if (!atBench) job.handleTongs(area) }}
                hidePart={(part, slot) => Boolean(samplePiece && (slot === demoSlot ||
                  (demoSlot === 'testSwitch' && part === 'lamp' && (slot === 'testHolder' || slot === 'testHanging'))))}
                sample={samplePiece && demoSlot && SLOTS[demoSlot].station === id ? samplePiece : undefined} />
            </Fragment>
          )
        })}
        {tungsten && sceneArea !== 'yard' && <TungstenWorkshop room={sceneArea} inspection={atBench} depositionStage={depositionStage} />}
        {tungsten && !atBench && sceneArea !== 'yard' && (
          <group onClick={(event) => { event.stopPropagation(); onRequestFreeLab(sceneArea === 'shop' ? 5 : sceneArea === 'glass' ? 4 : 0) }}>
            <FactorySign name={sceneArea === 'shop' ? '1904 patent bench' : 'Inspect bench'} color="#b3cfba"
              at={[0, 1.9, sceneArea === 'shop' ? -0.83 : -2.2]} size={[1.43, 0.24]} />
          </group>
        )}
        {langmuir && sceneArea !== 'yard' && <LangmuirCampusEquipment room={sceneArea} night={night} onVisit={onLangmuirVisit} onPower={onLangmuirPower} />}
        {!tungsten && !langmuir && area === 'lab' && (
          <group onClick={(event) => { event.stopPropagation(); onRequestFreeLab() }}>
            <FactorySign name="Free Lab" color="#b3cfba" at={[4.8, 1.48, -4.25]} size={[1.22, 0.38]} />
          </group>
        )}
      </CampusScene>
      {!atBench && action && (
        <group ref={guide} visible={false}>
          <mesh rotation-x={-Math.PI / 2}><shapeGeometry args={[GUIDE_ARROW]} /><meshBasicMaterial color="#ffdd91" /></mesh>
        </group>
      )}
      {!atBench && <CampusWorker scenario={scenario} job={job} work={work} visuals={visuals} walker={walker} reducedMotion={reducedMotion} />}
      {(langmuirFocus || photo) && <OrbitControls ref={orbit} target={langmuirFocus ? undefined : cameraAim.toArray()} enableDamping
        enablePan={photo} minDistance={0.5} maxDistance={photo ? 18 : 5.5} maxPolarAngle={1.59} />}
    </>
  )
}
