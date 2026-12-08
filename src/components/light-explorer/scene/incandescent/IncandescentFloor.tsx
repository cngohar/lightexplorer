import { useEffect, useLayoutEffect, useMemo, useRef, type RefObject } from 'react'
import { OrbitControls } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { MathUtils, Vector3 } from 'three'
import type { IncandescentPart } from '@/data/incandescent-era'
import { useExplorer } from '@/lib/explorer-store'
import { CampusWorker, getWorkState, StationWork } from '../campus/CampusWork'
import type { CampusPoint } from '../campus/campus-position'
import type { CampusControls, WalkTarget } from '../campus/useCampusControls'
import type { CampusJob } from '../campus/useCampusJob'
import { useCampusWalker } from '../campus/useCampusWalker'
import { FactorySign } from '../edison/FactoryProps'
import type { CampusJobScenario } from '../edison/campus-scenarios'
import { SLOTS } from '../edison/factory-work'
import { IncandescentJobPiece } from './IncandescentBulb'
import {
  AcidEtchHoodRig,
  createArchiveBoardTexture,
  IndustrialBench,
  PhotometryTestRig,
  PipkinFrostRig,
  SealexLineRig,
  StemPressRig,
  WinderAndFurnaceRig,
} from './IncandescentInstruments'
import { IncandescentSite } from './IncandescentSite'
import {
  INC_BENCH_IDS,
  INC_BENCHES,
  INC_FOCUSES,
  incRoomAt,
  incStationOrigin,
  incWorkSpot,
  routeInc,
  stepInc,
  type IncBench,
  type IncFocus,
  type IncRoom,
} from './incandescent-layout'
import type { IncRun } from './incandescent-simulation'

export type IncTarget = WalkTarget & { focus?: IncFocus }

const groundHeight = () => 0
const [tx, , tz] = incStationOrigin('test')
const [hx, hy, hz] = SLOTS.incTestHolder.point
const TEST_LAMP = { x: tx + hx, y: hy, z: tz + hz }

const stationToFocus: Partial<Record<IncBench, IncFocus>> = {
  filament: 'winding',
  stores: 'acid',
  glass: 'frosting',
  stem: 'stem',
  assembly: 'assembly',
  test: 'test',
}

export default function IncandescentFloor({
  controls,
  scenario,
  job,
  room,
  focus,
  framing,
  blocked,
  reducedMotion,
  run,
  selected,
  cutaway,
  walk,
  visit,
  onBench,
  onRoom,
  onArrive,
  selectPart,
  onPower,
}: {
  controls: RefObject<CampusControls<IncTarget>>
  scenario: CampusJobScenario
  job: CampusJob
  room: IncRoom
  focus: IncFocus | null
  framing: IncFocus | null
  blocked: boolean
  reducedMotion: boolean
  run: IncRun
  selected?: IncandescentPart
  cutaway: boolean
  walk: (point: CampusPoint) => void
  visit: (id: IncFocus) => void
  onBench: (station: IncBench) => void
  onRoom: (room: IncRoom) => void
  onArrive: (target: IncTarget) => void
  selectPart: (part: IncandescentPart) => void
  onPower: () => void
}) {
  const photo = useExplorer((s) => s.photoMode)
  const orbit = useRef<React.ComponentRef<typeof OrbitControls>>(null)
  const cameraAim = useMemo(() => new Vector3(), [])
  const desired = useMemo(() => new Vector3(), [])
  const target = useMemo(() => new Vector3(), [])
  const cameraReady = useRef(false)
  const lastFrame = useRef('')
  const nextFrame = useRef('')
  const reset = useRef(false)
  const currentRoom = useRef<IncRoom>(room)
  useEffect(() => {
    currentRoom.current = room
  }, [room])

  const archiveTex = useMemo(() => createArchiveBoardTexture(), [])
  useEffect(() => () => archiveTex.dispose(), [archiveTex])

  const walker = useCampusWalker<IncTarget>({
    controls,
    animation: job.animation,
    reducedMotion,
    speed: 14.5,
    floor: groundHeight,
    route: routeInc,
    step: stepInc,
    origin: incStationOrigin,
    onMove: (point) => {
      const next = incRoomAt(point)
      if (next !== currentRoom.current) onRoom(next)
    },
    onArrive,
  })

  const work = useMemo(() => getWorkState(scenario, job), [job, scenario])
  const visuals = useMemo(
    () => ({
      renderPiece: (props: Parameters<typeof IncandescentJobPiece>[0]) => <IncandescentJobPiece {...props} />,
      bound: false,
      twirlTestLamp: true,
      showProcess: true,
    }),
    [],
  )

  useLayoutEffect(() => {
    const resetCamera = () => {
      reset.current = true
    }
    window.addEventListener('le:reset-camera', resetCamera)
    return () => window.removeEventListener('le:reset-camera', resetCamera)
  }, [])

  const inspection = Boolean(framing)
  const frame = framing ? INC_FOCUSES[framing] : null

  useFrame(({ camera, size }, delta) => {
    const dt = Math.min(delta, 0.22)
    const st = useExplorer.getState()
    const position = walker.advance(dt, Boolean(framing || photo || blocked || st.transitioning || st.panel || st.achievementsOpen))
    if (!position) return

    if (photo) {
      if (lastFrame.current !== 'photo') orbit.current?.target.copy(cameraAim)
      lastFrame.current = 'photo'
      return
    }

    const portrait = MathUtils.clamp(1 - size.width / size.height, 0, 0.85)
    const frameKey = inspection ? `${focus}:${selected ?? ''}:${size.width}:${size.height}` : ''
    if (inspection && lastFrame.current === frameKey && !reset.current) return
    nextFrame.current = frameKey
    lastFrame.current = ''

    if (framing === 'test') {
      target.set(TEST_LAMP.x, 1.54 - portrait * 0.45, TEST_LAMP.z + 0.05)
      desired.set(TEST_LAMP.x + 1.55, 2.08 + portrait * 0.2, TEST_LAMP.z + 1.9 + portrait * 0.9)
    } else if (framing === 'winding' || framing === 'acid') {
      const f = INC_FOCUSES[framing]
      target.set(f.x - 0.1, 1.25 - portrait * 0.35, f.z)
      desired.set(f.x - 2.45, 2.25 + portrait * 0.35, f.z + 1.45 + portrait * 1.1)
    } else if (framing === 'frosting' || framing === 'stem') {
      const f = INC_FOCUSES[framing]
      target.set(f.x + 0.1, 1.25 - portrait * 0.35, f.z)
      desired.set(f.x + 2.45, 2.25 + portrait * 0.35, f.z + 1.45 + portrait * 1.1)
    } else if (frame) {
      target.set(frame.x, 1.28 - portrait * 0.3, frame.z)
      desired.set(frame.x + (framing === 'archive' ? -2.2 : 1.7), 2.35, frame.z + 2.35 + portrait * 1.2)
    } else if (job.animation?.effect && !reducedMotion) {
      const { station, point } = SLOTS[job.animation.slot]
      const [ox, , oz] = incStationOrigin(station)
      target.set(ox + point[0], point[1] + 0.15, oz + point[2])
      desired.set(target.x + 1.2, target.y + 1.25, target.z + 2.2 + portrait)
    } else {
      const outdoors = currentRoom.current === 'yard'
      desired.set(
        position.x + (outdoors ? 6.8 : 2.1),
        outdoors ? 22.5 + portrait * 3.5 : 7.6,
        position.z + (outdoors ? 19.5 : 6.2) + portrait * 5.2,
      )
      target.set(position.x, outdoors ? 1.1 : 0.9, position.z - (outdoors ? 5.5 : 1.3))
    }

    const blend = !cameraReady.current || reducedMotion || reset.current ? 1 : 1 - Math.exp(-dt * (inspection ? 13 : 6.8))
    camera.position.lerp(desired, blend)
    cameraAim.lerp(target, blend)
    if (inspection && camera.position.distanceToSquared(desired) < 0.0004 && cameraAim.distanceToSquared(target) < 0.0004) {
      camera.position.copy(desired)
      cameraAim.copy(target)
      lastFrame.current = frameKey
    }
    camera.lookAt(cameraAim)
    if (inspection && orbit.current) {
      orbit.current.target.copy(cameraAim)
      orbit.current.update()
    }
    cameraReady.current = true
    reset.current = false
  }, -2)

  const canInspectTest = !blocked && !photo && (framing === 'test' || focus === 'test')
  const puttingLampIn = job.animation?.slot === 'incTestHolder' && job.animation.verb === 'place'

  return (
    <>
      <IncandescentSite room={room} onWalk={walk} />

      {/* Archive & Cleveland Ecosystem Desk inside Lab Hall */}
      <group
        position={[INC_FOCUSES.archive.x, 0, INC_FOCUSES.archive.z]}
        onClick={(e) => {
          e.stopPropagation()
          visit('archive')
        }}
      >
        <IndustrialBench width={1.55} depth={2.3} />
        <FactorySign name="1936 ARCHIVE & CLEVELAND MAP" color="#ffd48d" at={[0, 0.86, 1.17]} size={[1.65, 0.26]} />
        <mesh position={[0.45, 1.48, 0]} rotation-y={-Math.PI / 2}>
          <planeGeometry args={[1.6, 1.0]} />
          <meshStandardMaterial map={archiveTex} roughness={0.65} />
        </mesh>
      </group>

      {INC_BENCH_IDS.map((station) => {
        const { x, z } = INC_BENCHES[station]
        const focusTarget = stationToFocus[station]
        return (
          <group key={station}>
            <group
              position={[x, 0, z]}
              onClick={(e) => {
                e.stopPropagation()
                onBench(station)
              }}
            >
              <IndustrialBench width={1.55} depth={2.3} />
              <FactorySign name={scenario.stations[station].name} color="#ffd48d" at={[0, 0.86, 1.17]} size={[1.72, 0.26]} />
              {station === 'filament' && (
                <WinderAndFurnaceRig
                  onSelect={() => focusTarget && !job.guided && visit(focusTarget)}
                  winding={job.animation?.slot === 'incWinderJig' && (job.animation.effect === 'wind' || job.animation.effect === 'rewind')}
                  annealing={job.animation?.slot === 'incFurnaceJig' && job.animation.effect === 'sinter'}
                />
              )}
              {station === 'stores' && <AcidEtchHoodRig onSelect={() => focusTarget && !job.guided && visit(focusTarget)} />}
              {station === 'glass' && <PipkinFrostRig onSelect={() => focusTarget && !job.guided && visit(focusTarget)} />}
              {station === 'stem' && <StemPressRig onSelect={() => focusTarget && !job.guided && visit(focusTarget)} />}
              {station === 'assembly' && <SealexLineRig onSelect={() => focusTarget && !job.guided && visit(focusTarget)} />}
              {station === 'test' && !puttingLampIn && (
                <PhotometryTestRig
                  run={run}
                  selected={selected}
                  cutaway={cutaway}
                  onSelectPart={selectPart}
                  onTogglePower={canInspectTest ? onPower : () => onBench('test')}
                  onSelectBench={() => (canInspectTest ? undefined : onBench('test'))}
                />
              )}
            </group>
            <group position={incStationOrigin(station)}>
              <StationWork
                station={station}
                job={job}
                work={work}
                visuals={visuals}
                walker={walker}
                origin={incStationOrigin(station)}
                spotFor={incWorkSpot}
                reducedMotion={reducedMotion}
                onBench={() => onBench(station)}
                hidePart={(part, slot) => part === 'lamp' && slot === 'incTestHolder'}
              />
            </group>
          </group>
        )
      })}

      <CampusWorker
        scenario={scenario}
        job={job}
        work={work}
        visuals={visuals}
        walker={walker}
        reducedMotion={reducedMotion}
        visible={!framing}
      />

      {(photo || inspection) && (
        <OrbitControls
          ref={orbit}
          makeDefault
          target={cameraAim}
          enablePan={photo}
          enableDamping={photo}
          minDistance={0.58}
          onStart={() => {
            if (inspection && !photo) lastFrame.current = nextFrame.current
          }}
          maxDistance={photo ? 140 : 6.4}
          maxPolarAngle={photo ? 1.55 : 1.5}
        />
      )}
    </>
  )
}
