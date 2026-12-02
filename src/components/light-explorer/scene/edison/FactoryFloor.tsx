'use client'

import { Fragment, useCallback, useMemo, useRef, type RefObject } from 'react'
import { useFrame } from '@react-three/fiber'
import { Group, MathUtils, PerspectiveCamera, Shape, Vector3 } from 'three'
import { useExplorer } from '@/lib/explorer-store'
import { CampusWorker, getWorkState, StationWork, type PieceProps } from '../campus/CampusWork'
import type { CampusControls, WalkTarget } from '../campus/useCampusControls'
import type { CampusJob } from '../campus/useCampusJob'
import { useCampusWalker } from '../campus/useCampusWalker'
import type { CampusScenario } from './campus-scenarios'
import { PeriodApparatus, PeriodPiece } from './PeriodEquipment'
import { FluorescentApparatus, FluorescentPiece } from './FluorescentEquipment'
import { HalogenApparatus, HalogenPiece } from './HalogenEquipment'
import CampusScene from './CampusScene'
import { FactoryBench, FactoryPiece, FactorySign } from './FactoryProps'
import { ArchiveCorner } from '../schenectady/SchenectadyScene'
import { START, areaAt, canWalk, floorAt, routeBetween, type Building, type CampusArea, type CampusPoint } from './campus-layout'
import { sampleSlot, standAt, workSpot } from './campus-work'
import { SLOTS, type Action, type StationId } from './factory-work'

export type FactoryTarget = WalkTarget & { freeLab?: boolean; archive?: boolean }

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

export default function FactoryFloor({ scenario, job, area, controls, reducedMotion, atBench, onBench, onDoor, onArea, onRequestFreeLab, onEnterFreeLab, onRequestArchive, onOpenArchive }: {
  scenario: CampusScenario
  job: CampusJob
  area: CampusArea
  controls: RefObject<CampusControls<FactoryTarget>>
  reducedMotion: boolean
  atBench: boolean
  onBench: (station: StationId) => void
  onDoor: (building: Building) => void
  onArea: (area: CampusArea) => void
  onRequestFreeLab: () => void
  onEnterFreeLab: () => void
  /** 1913 Archive Corner: walk up to the exhibit wall, then open the records (archive section). */
  onRequestArchive: () => void
  onOpenArchive: () => void
}) {
  const { buildings, stations, upstairs, era } = scenario
  const { shift, action, animation, sample, done } = job
  const work = getWorkState(scenario, job)
  const { active, station, afterEffect, demo, activeDemo, samplePart } = work
  const fluorescent = era === 'fluorescent'
  const halogen = era === 'halogen'
  const gas = era === 'langmuir' || era === 'incandescent-era'
  const doubleCoil = era === 'incandescent-era'
  const night = useExplorer((s) => s.nightMode || s.demonstration)
  const guide = useRef<Group>(null)
  const livePosition = useRef<CampusPoint>({ ...START })
  const currentArea = useRef<CampusArea>('yard')
  const cameraAim = useMemo(() => new Vector3(), [])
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
      if (target.freeLab) onEnterFreeLab()
      else if (target.archive) onOpenArchive()
      else if (target.action) job.operate(target.action)
    },
  })
  const { fraction } = walker

  useFrame(({ camera, size }, rawDelta) => {
    const dt = MathUtils.clamp(rawDelta, 0, 0.11)
    const position = walker.advance(dt)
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
      MathUtils.lerp(camera.position.y, position.y + (outside ? 5.35 + 5.1 * arrival : 3.68) + portrait * 0.6, follow),
      MathUtils.lerp(camera.position.z, position.z + (outside ? 10.9 + 15.2 * arrival : 5.22 - focus * 0.86) + portrait * 2.55, follow),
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

  if (atBench) return null
  const walk = (point: CampusPoint) => {
    if (!controls.current.busy && !useExplorer.getState().transitioning) controls.current.target = point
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
      <CampusScene scenario={scenario} area={area} position={livePosition} night={night} reducedMotion={reducedMotion} onDoor={onDoor} walk={walk}>
        {(Object.keys(stations) as StationId[]).filter((id) => stations[id].building === area).map((id) => {
          const effect = id === station ? animation?.effect : undefined
          const apparatus = { station: id, effect, fraction, reducedMotion, filled: id === 'vacuum' && filled, evacuating: id === 'vacuum' && evacuating }
          return (
            <Fragment key={id}>
              <FactoryBench station={id} layout={stations[id]} lit={done || (id === 'test' && sample?.effect === 'light' && !animation)}
                effect={effect} fraction={fraction} onVisit={() => onBench(id)}
                apparatus={fluorescent ? <FluorescentApparatus {...apparatus} />
                  : halogen ? <HalogenApparatus {...apparatus} />
                  : <PeriodApparatus {...apparatus} gas={gas} doubleCoil={doubleCoil}
                    lit={id === 'test' && (done || sample?.effect === 'light')} />} />
              <StationWork station={id} job={job} work={work} visuals={visuals} walker={walker} origin={origin(id)} spotFor={spotFor}
                reducedMotion={reducedMotion} onBench={onBench} onTongs={() => job.handleTongs(area)}
                hidePart={(part, slot) => Boolean(samplePiece && (slot === demoSlot ||
                  (demoSlot === 'testSwitch' && part === 'lamp' && (slot === 'testHolder' || slot === 'testHanging'))))}
                sample={samplePiece && demoSlot && SLOTS[demoSlot].station === id ? samplePiece : undefined} />
            </Fragment>
          )
        })}
        {area === 'lab' && (
          <group onClick={(event) => { event.stopPropagation(); onRequestFreeLab() }}>
            <FactorySign name="Free Lab" color="#b3cfba" at={[4.8, 1.48, -4.25]} size={[1.22, 0.38]} />
          </group>
        )}
        {area === 'lab' && era === 'langmuir' && <ArchiveCorner onOpen={onRequestArchive} />}
      </CampusScene>
      {action && (
        <group ref={guide} visible={false}>
          <mesh rotation-x={-Math.PI / 2}><shapeGeometry args={[GUIDE_ARROW]} /><meshBasicMaterial color="#ffdd91" /></mesh>
        </group>
      )}
      <CampusWorker scenario={scenario} job={job} work={work} visuals={visuals} walker={walker} reducedMotion={reducedMotion} />
    </>
  )
}
