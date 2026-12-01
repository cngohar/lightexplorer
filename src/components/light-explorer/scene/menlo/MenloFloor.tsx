'use client'

import { useLayoutEffect, useMemo, useRef, type RefObject } from 'react'
import { OrbitControls } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { MathUtils, PerspectiveCamera, Vector3 } from 'three'
import { useExplorer } from '@/lib/explorer-store'
import type { LampComponentId } from '@/data/types'
import { CampusWorker, getWorkState, StationWork, type PieceProps } from '../campus/CampusWork'
import type { CampusPoint } from '../campus/campus-position'
import type { CampusControls, WalkTarget } from '../campus/useCampusControls'
import type { CampusJob } from '../campus/useCampusJob'
import { useCampusWalker } from '../campus/useCampusWalker'
import { FactoryBench, FactoryPiece, PumpLine } from '../edison/FactoryProps'
import { sampleSlot } from '../edison/campus-work'
import { SLOTS, type StationId } from '../edison/factory-work'
import { LampBench, MaterialApparatus, TrialApparatus, VacuumApparatus } from '../Laboratory'
import { getComponentWorldPos } from '../lamp/EdisonLamp'
import MenloScene from './MenloScene'
import { TEST_BENCH, VACUUM_BENCH, TOUR_ROOMS, menloFrame } from './menlo-camera'
import { UPPER, WORKSTATIONS, floorHeight, menloWorkSpot, placeAt, routeMenlo, segmentWalk, stationOrigin, stationRoom, stepOnCampus, type MenloFocus, type MenloRoom } from './menlo-layout'
import { MENLO_SCENARIO } from './menlo-scenario'

export type MenloTarget = WalkTarget & { focus?: MenloFocus }

function walkStep(from: CampusPoint, next: CampusPoint) {
  const seek = (point: CampusPoint) => {
    const goal = stepOnCampus(from, point)
    return segmentWalk(from, goal) ? goal : null
  }
  return seek(next) ?? seek({ x: next.x, z: from.z }) ?? seek({ x: from.x, z: next.z }) ?? from
}

const renderPiece = (props: PieceProps) => <FactoryPiece {...props} />

export default function MenloFloor({ job, controls, reducedMotion, room, blocked, walk, onRoom, onVisit, onArrive, onBench, onTongs }: {
  job: CampusJob
  controls: RefObject<CampusControls<MenloTarget>>
  reducedMotion: boolean
  room: MenloRoom
  blocked: boolean
  walk: (point: CampusPoint) => void
  onRoom: (room: MenloRoom) => void
  onVisit: (focus: MenloFocus) => void
  onArrive: (focus: MenloFocus) => void
  onBench: (station: StationId) => void
  onTongs: () => void
}) {
  const { stations } = MENLO_SCENARIO
  const { shift, animation, sample, done } = job
  const work = getWorkState(MENLO_SCENARIO, job)
  const { station, sealed, demo, activeDemo, samplePart } = work
  const [cameraAim, desired, aim, component] = useMemo(() => [new Vector3(), new Vector3(), new Vector3(), new Vector3()], [])
  const resetCamera = useRef(false)
  const followReady = useRef(false)
  const currentRoom = useRef<MenloRoom>('yard')
  const focus = useExplorer((s) => s.menloFocus)
  const tour = useExplorer((s) => s.tourStep)
  const photo = useExplorer((s) => s.photoMode)
  const night = useExplorer((s) => s.nightMode || s.demonstration)
  const demoLight = useExplorer((s) => s.demonstration || s.tourStep === 0 || s.tourStep === 4)
  const visibleRoom = TOUR_ROOMS[tour] ?? room
  const walker = useCampusWalker({
    controls, animation, reducedMotion, speed: 7.5, floor: floorHeight, origin: stationOrigin,
    route: routeMenlo, step: walkStep,
    onMove: (next) => {
      const location = placeAt(next)
      if (location !== currentRoom.current) {
        currentRoom.current = location
        onRoom(location)
      }
    },
    onArrive: (target) => {
      if (target.action) job.operate(target.action)
      else if (target.focus) onArrive(target.focus)
    },
  })
  const { fraction } = walker

  useLayoutEffect(() => {
    const reset = () => { resetCamera.current = true }
    window.addEventListener('le:reset-camera', reset)
    return () => window.removeEventListener('le:reset-camera', reset)
  }, [])

  useFrame(({ camera, size }, rawDelta) => {
    const dt = MathUtils.clamp(rawDelta, 0, 0.11)
    const st = useExplorer.getState()
    const frozen = Boolean(st.menloFocus || st.photoMode || st.tourStep >= 0 || blocked || st.panel || st.achievementsOpen)
    const position = walker.advance(dt, frozen)
    if (!position || st.photoMode) return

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
  }, -2)

  const visuals = { bound: shift.inventory.cord === 'testCord', showProcess: true, renderPiece }
  const demoSlot = demo?.action.slot
  const demoHere = demoSlot && stationRoom(SLOTS[demoSlot].station) === visibleRoom
  const atExhaust = shift.inventory.lamp === 'pumpCradle'
  const jobVacuum = atExhaust || (animation && SLOTS[animation.slot].station === 'vacuum') || (demoHere && demoSlot === 'pumpCradle')
  const samplePiece = demo && demoHere && samplePart && !(focus === 'test' && demoSlot === 'testSwitch') && (() => {
    const [x, y, z] = SLOTS[sampleSlot(demo.action.slot)].point
    return {
      part: samplePart,
      point: [x, y, demoSlot === 'testSwitch' ? z : z + 0.16] as [number, number, number],
      sealed: (demo.action.effect === 'seal' && !activeDemo) || demoSlot === 'testSwitch',
      lit: demo.action.effect === 'light',
      ramp: activeDemo?.action.effect === 'light' ? fraction : undefined,
    }
  })()
  const lampSlot = shift.inventory.lamp
  const showLamp = focus === 'test' || done || (lampSlot !== 'testHolder' && lampSlot !== 'contactRest' &&
    !(animation?.part === 'lamp' && SLOTS[animation.slot].station === 'test') && !(demoHere && demoSlot === 'testSwitch'))

  return (
    <>
      <MenloScene room={visibleRoom} night={night || demoLight} demo={demoLight} walk={walk} focus={onVisit}>
        {(Object.keys(stations) as StationId[]).filter((id) => stationRoom(id) === visibleRoom).map((id) => (
          <group key={id} position={stationOrigin(id)}>
            {id !== 'test' && <FactoryBench station={id} layout={stations[id]} lit={done}
              effect={id === station ? animation?.effect : undefined} fraction={fraction} onVisit={() => onBench(id)}
              apparatus={id === 'vacuum' && !jobVacuum ? <></> : undefined} />}
            <StationWork station={id} job={job} work={work} visuals={visuals} walker={walker} origin={stationOrigin(id)} spotFor={menloWorkSpot}
              reducedMotion={reducedMotion} onBench={onBench} onTongs={onTongs}
              hidePart={(part, slot) => part === 'lamp' && ((slot === 'contactRest' && focus === 'test') ||
                (slot === 'testHolder' && (done || focus === 'test' || Boolean(demoHere && demoSlot === 'testSwitch' && samplePart))))}
              sample={samplePiece && demoSlot && SLOTS[demoSlot].station === id ? samplePiece : undefined} />
            {id === 'vacuum' && ((atExhaust && !sealed) || activeDemo?.action.effect === 'pump') && <PumpLine />}
          </group>
        ))}
        {visibleRoom === 'upperLab' && <>
          <group position={TEST_BENCH}>
            <LampBench benchZ={TEST_BENCH[2]} showLamp={showLamp} visit={() => onBench('test')} jobSwitch={animation?.effect === 'light' ? fraction : undefined} />
          </group>
          {(!jobVacuum || focus === 'vacuum' || tour === 2) &&
            <group position={VACUUM_BENCH}><VacuumApparatus visit={() => onBench('vacuum')} /></group>}
          <group position={[WORKSTATIONS.filament.x, UPPER + 0.04, WORKSTATIONS.filament.z]} rotation-y={Math.PI / 2}>
            <MaterialApparatus />
          </group>
        </>}
        {visibleRoom === 'trials' && <TrialApparatus />}
      </MenloScene>
      {photo && <OrbitControls target={cameraAim.toArray()} enableDamping enablePan={false} minDistance={0.55} maxDistance={18} maxPolarAngle={1.54} />}
      <CampusWorker scenario={MENLO_SCENARIO} job={job} work={work} visuals={visuals} walker={walker} reducedMotion={reducedMotion} visible={tour < 0 && !focus} />
    </>
  )
}
