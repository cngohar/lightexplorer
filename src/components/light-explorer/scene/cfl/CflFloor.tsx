import { useEffect, useLayoutEffect, useMemo, useRef, type RefObject } from 'react'
import { OrbitControls, RoundedBox } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { Color, MathUtils, Vector3 } from 'three'
import { CFL_DESIGN_PATHS, type CflDesignPathId, type CflPart } from '@/data/cfl-era'
import { leAudio } from '@/lib/explorer-audio'
import { useExplorer } from '@/lib/explorer-store'
import { CampusWorker, getWorkState, StationWork, type PieceProps } from '../campus/CampusWork'
import type { CampusPoint } from '../campus/campus-position'
import type { CampusControls, WalkTarget } from '../campus/useCampusControls'
import type { CampusJob } from '../campus/useCampusJob'
import { useCampusWalker } from '../campus/useCampusWalker'
import { FactorySign } from '../edison/FactoryProps'
import type { CampusJobScenario } from '../edison/campus-scenarios'
import { SLOTS } from '../edison/factory-work'
import { makeSoftDiscTexture } from '@/lib/scene-textures'
import { steelTexture } from '../tungsten/period-textures'
import { benchLaminateTexture, cartonTexture } from './cfl-textures'
import { Block } from '../WorkshopAvatar'
import {
  CflAssemblyTools,
  CflFitRig,
  CflSwitchgear,
  createAdoptionBoardTexture,
  createEngineeringBlueprintTexture,
} from './CflInstruments'
import { CflDesignPathModel, CflJobPiece, CflLampModel, GlsReferenceBulb } from './CflLamp'
import { CflSite } from './CflSite'
import {
  CFL_BENCH_IDS,
  CFL_BENCHES,
  CFL_FOCUSES,
  cflRoomAt,
  cflStationOrigin,
  cflWorkSpot,
  routeCfl,
  stepCfl,
  type CflBench,
  type CflFocus,
  type CflRoom,
} from './cfl-layout'
import { cflOutput, type CflHolderId, type CflRun } from './cfl-simulation'

export type CflTarget = WalkTarget & { focus?: CflFocus }

const groundHeight = () => 0
const [ox, , oz] = cflStationOrigin('test')
const [sx, sy, sz] = SLOTS.cflTestHolder.point
const TEST_LAMP = { x: ox + sx, y: sy, z: oz + sz }

function Worktable({ width, depth }: { width: number; depth: number }) {
  const softShadow = useMemo(() => makeSoftDiscTexture(), [])
  const laminate = useMemo(() => benchLaminateTexture(), [])
  const steel = useMemo(() => steelTexture(), [])
  return (
    <>
      <mesh position={[0, 0.005, 0]} rotation-x={-Math.PI / 2} raycast={() => null}>
        <planeGeometry args={[width + 0.55, depth + 0.55]} />
        <meshBasicMaterial color="#1a2024" map={softShadow} transparent opacity={0.32} depthWrite={false} />
      </mesh>
      <RoundedBox args={[width, 0.1, depth]} position-y={0.99} radius={0.012} smoothness={2} receiveShadow castShadow>
        <meshStandardMaterial
          color="#e2dfd3"
          map={laminate}
          bumpMap={laminate}
          bumpScale={0.009}
          roughness={0.58}
        />
      </RoundedBox>
      <Block at={[0, 0.945, 0]} size={[width + 0.004, 0.025, depth + 0.004]} color="#536878" />
      <Block at={[0, 0.86, 0]} size={[width - 0.14, 0.13, depth - 0.14]} color="#4c5e69" />
      {[-width * 0.23, width * 0.23].map((dx) => (
        <group key={dx} position={[dx, 0.82, depth / 2 - 0.04]}>
          <RoundedBox args={[width * 0.36, 0.12, 0.05]} radius={0.008} smoothness={2}>
            <meshStandardMaterial color="#5c6f7c" map={steel} bumpMap={steel} bumpScale={0.004} metalness={0.28} roughness={0.48} />
          </RoundedBox>
          <Block at={[0, 0, 0.032]} size={[0.14, 0.018, 0.016]} color="#b8bec0" />
        </group>
      ))}
      {[-1, 1].map((side) => (
        <group key={side} position-x={side * (width / 2 - 0.14)}>
          <Block at={[0, 0.45, 0]} size={[0.08, 0.88, depth - 0.12]} color="#586875" />
          <Block at={[0, 0.22, 0]} size={[0.14, 0.07, depth - 0.04]} color="#3e4b56" />
          {/* Rubber leveling feet */}
          {[-1, 1].map((fz) => (
            <mesh key={fz} position={[0, 0.015, fz * (depth / 2 - 0.12)]}>
              <cylinderGeometry args={[0.045, 0.052, 0.03, 12]} />
              <meshStandardMaterial color="#25282a" roughness={0.85} />
            </mesh>
          ))}
        </group>
      ))}
    </>
  )
}

function FocusStations({
  activePath,
  holderId,
  reducedMotion,
  canFit,
  onSelectPath,
  onSelectHolder,
  visit,
}: {
  activePath: CflDesignPathId
  holderId: CflHolderId
  reducedMotion: boolean
  canFit: boolean
  onSelectPath: (id: CflDesignPathId) => void
  onSelectHolder: (id: CflHolderId) => void
  visit: (id: CflFocus) => void
}) {
  const blueprintTex = useMemo(() => createEngineeringBlueprintTexture(), [])
  const adoptionTex = useMemo(() => createAdoptionBoardTexture(), [])
  const carton = useMemo(() => cartonTexture('PHILIPS SL 18W'), [])
  useEffect(() => () => blueprintTex.dispose(), [blueprintTex])
  useEffect(() => () => adoptionTex.dispose(), [adoptionTex])

  return (
    <>
      {/* 1. Compact lamp design paths desk */}
      <group
        position={[CFL_FOCUSES.paths.x, 0, CFL_FOCUSES.paths.z]}
        onClick={(e) => {
          e.stopPropagation()
          visit('paths')
        }}
      >
        <Worktable width={2.5} depth={1.15} />
        <FactorySign name="DESIGN PATHS (1976–1981)" color="#dde8ee" at={[0, 0.87, 0.59]} size={[2.35, 0.25]} />
        {CFL_DESIGN_PATHS.map((item, idx) => (
          <group
            key={item.id}
            position={[-0.75 + idx * 0.75, 1.05, 0.03]}
            onClick={(e) => {
              e.stopPropagation()
              onSelectPath(item.id)
              visit('paths')
            }}
          >
            <mesh position-y={0.015}>
              <cylinderGeometry args={[0.15, 0.16, 0.03, 20]} />
              <meshStandardMaterial color={activePath === item.id ? '#b88d4f' : '#5f686e'} roughness={0.5} />
            </mesh>
            <group position-y={0.03}>
              <CflDesignPathModel path={item.id} highlighted={activePath === item.id} reducedMotion={reducedMotion} />
            </group>
          </group>
        ))}
      </group>

      {/* 2. PL-line engineering station (1986 TU/e thesis) */}
      <group
        position={[CFL_FOCUSES.engineering.x, 0, CFL_FOCUSES.engineering.z]}
        onClick={(e) => {
          e.stopPropagation()
          visit('engineering')
        }}
      >
        <Worktable width={2.5} depth={1.15} />
        <FactorySign name="PL-LINE THESIS (NOT SL-18 PLAN)" color="#e9d8b2" at={[0, 0.87, 0.59]} size={[2.38, 0.25]} />
        {/* Tilted blueprint board with 1986 PL-line schematic canvas */}
        <group position={[-0.26, 1.15, 0.02]} rotation-x={-0.36}>
          <RoundedBox args={[1.18, 0.04, 0.82]} radius={0.01} smoothness={2}>
            <meshStandardMaterial color="#e5dfd0" roughness={0.6} />
          </RoundedBox>
          <mesh position-y={0.022} rotation-x={-Math.PI / 2}>
            <planeGeometry args={[1.1, 0.76]} />
            <meshBasicMaterial map={blueprintTex} />
          </mesh>
        </group>
        {/* Rolled schematic tube & drafting calipers */}
        <mesh position={[0.68, 1.08, 0.06]} rotation-z={Math.PI / 2}>
          <cylinderGeometry args={[0.04, 0.04, 0.56, 14]} />
          <meshStandardMaterial color="#d9d1bc" roughness={0.55} />
        </mesh>
        <FactorySign name="1986 TU/e PL MACHINE PLAN" color="#dde8ee" at={[0, 1.62, -0.36]} size={[2.18, 0.52]} />
      </group>

      {/* 3. Household holder fit station */}
      <group
        position={[CFL_FOCUSES.fit.x, 0, CFL_FOCUSES.fit.z]}
        onClick={(e) => {
          e.stopPropagation()
          visit('fit')
        }}
      >
        <Worktable width={2.5} depth={1.15} />
        <FactorySign name="HOUSEHOLD HOLDER FIT · 520 g" color="#dde8ee" at={[0, 0.87, 0.59]} size={[2.38, 0.25]} />
        <CflFitRig
          holderId={holderId}
          reducedMotion={reducedMotion}
          onSelectHolder={canFit ? onSelectHolder : undefined}
        />
      </group>

      {/* 4. 1985 Warehouse & adoption desk */}
      <group
        position={[CFL_FOCUSES.dispatch.x, 0, CFL_FOCUSES.dispatch.z]}
        onClick={(e) => {
          e.stopPropagation()
          visit('dispatch')
        }}
      >
        <Worktable width={2.5} depth={1.15} />
        <FactorySign name="1985 WAREHOUSE & ADOPTION" color="#dde8ee" at={[0, 0.87, 0.59]} size={[2.35, 0.25]} />
        {/* Stacked Philips SL-18 shipping cartons with corrugated stencil texture */}
        <mesh position={[-0.74, 1.24, -0.06]} castShadow>
          <boxGeometry args={[0.52, 0.4, 0.44]} />
          <meshStandardMaterial map={carton} bumpMap={carton} bumpScale={0.006} roughness={0.85} />
        </mesh>
        <mesh position={[-0.72, 1.56, -0.06]} rotation-y={0.14} castShadow>
          <boxGeometry args={[0.42, 0.24, 0.36]} />
          <meshStandardMaterial map={carton} bumpMap={carton} bumpScale={0.006} roughness={0.85} />
        </mesh>
        {/* Adoption data display board */}
        <group position={[0.38, 1.44, -0.14]}>
          <RoundedBox args={[1.18, 0.8, 0.04]} radius={0.01} smoothness={2}>
            <meshStandardMaterial color="#4a5861" roughness={0.55} />
          </RoundedBox>
          <mesh position-z={0.022}>
            <planeGeometry args={[1.1, 0.73]} />
            <meshBasicMaterial map={adoptionTex} />
          </mesh>
        </group>
      </group>
    </>
  )
}

export default function CflFloor({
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
  activePath,
  holderId,
  workLampOn,
  workLampAim,
  walk,
  visit,
  onBench,
  onRoom,
  onArrive,
  selectPart,
  onPower,
  onSelectPath,
  onSelectHolder,
  onToggleWorkLamp,
}: {
  controls: RefObject<CampusControls<CflTarget>>
  scenario: CampusJobScenario
  job: CampusJob
  room: CflRoom
  focus: CflFocus | null
  framing: CflFocus | null
  blocked: boolean
  reducedMotion: boolean
  run: CflRun
  selected: CflPart | undefined
  cutaway: boolean
  activePath: CflDesignPathId
  holderId: CflHolderId
  workLampOn: boolean
  workLampAim: number
  walk: (point: CampusPoint) => void
  visit: (focus: CflFocus) => void
  onBench: (bench: CflBench) => void
  onRoom: (room: CflRoom) => void
  onArrive: (target: CflTarget) => void
  selectPart: (part: CflPart) => void
  onPower: () => void
  onSelectPath: (id: CflDesignPathId) => void
  onSelectHolder: (id: CflHolderId) => void
  onToggleWorkLamp: () => void
}) {
  const photo = useExplorer((s) => s.photoMode)
  const night = useExplorer((s) => s.nightMode)
  const orbit = useRef<React.ComponentRef<typeof OrbitControls>>(null)
  const cameraReady = useRef(false)
  const lastFrame = useRef('')
  const nextFrame = useRef('')
  const reset = useRef(false)
  const currentRoom = useRef<CflRoom>('yard')
  const nextHum = useRef(0)
  const [cameraAim, target, desired] = useMemo(() => [new Vector3(), new Vector3(), new Vector3()], [])

  const inspection = focus === framing && !blocked && focus !== null
  const active = (id: CflFocus) => inspection && focus === id && !photo && !job.disabled
  const frame = framing && CFL_FOCUSES[framing]
  const interior = frame ? frame.room : room
  const output = cflOutput(run)
  const glsColor = useMemo(() => new Color('#ffcf84'), [])
  const cflColor = useMemo(() => new Color('#fff3df'), [])

  const work = getWorkState(scenario, job)
  const walker = useCampusWalker({
    controls,
    animation: job.animation,
    reducedMotion,
    speed: 14,
    floor: groundHeight,
    origin: cflStationOrigin,
    route: routeCfl,
    step: stepCfl,
    onArrive,
    onMove: (point) => {
      const location = cflRoomAt(point)
      if (location === currentRoom.current) return
      currentRoom.current = location
      onRoom(location)
    },
  })

  const visuals = {
    bound: false,
    showProcess: false,
    twirlTestLamp: true,
    renderPiece: (props: PieceProps) => (
      <CflJobPiece
        {...props}
        coated={work.afterEffect('coat')}
        wired={work.afterEffect('fit')}
        based={work.afterEffect('solder')}
        action={job.animation}
        fraction={walker.fraction}
        reducedMotion={reducedMotion}
      />
    ),
  }

  useLayoutEffect(() => {
    const resetCamera = () => {
      reset.current = true
    }
    window.addEventListener('le:reset-camera', resetCamera)
    return () => {
      window.removeEventListener('le:reset-camera', resetCamera)
      leAudio.ballastHum(0)
    }
  }, [])

  useFrame(({ camera, clock, size }, delta) => {
    const dt = Math.min(delta, 0.22)
    const st = useExplorer.getState()
    const position = walker.advance(
      dt,
      Boolean(framing || photo || blocked || st.transitioning || st.panel || st.achievementsOpen),
    )
    if (!position) return

    if (clock.elapsedTime >= nextHum.current) {
      nextHum.current = clock.elapsedTime + 0.14
      const magnetic = run.power && run.variant !== 'us-1985-electronic'
      if (magnetic && !st.transitioning) {
        const dx = TEST_LAMP.x - position.x
        const dz = TEST_LAMP.z - position.z
        const range = Math.hypot(dx, dz)
        const proximity = Math.max(0, 1 - range / 7) ** 2
        const pan = (dx * camera.matrixWorld.elements[0] + dz * camera.matrixWorld.elements[2]) / Math.max(0.8, range)
        leAudio.ballastHum(proximity * (room === 'testbay' ? 0.62 : 0.15), pan * 0.55)
      } else {
        leAudio.ballastHum(0)
      }
    }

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
      target.set(TEST_LAMP.x - 0.16, 1.54 - portrait * 0.7, TEST_LAMP.z + 0.2)
      desired.set(TEST_LAMP.x + 1.85, 2.38 + portrait * 0.2, TEST_LAMP.z + 2.48 + portrait * 1.1)
    } else if (framing === 'assembly') {
      const { x, z } = CFL_FOCUSES.assembly
      target.set(x - 0.1, 1.24 - portrait * 0.45, z - 0.15)
      desired.set(x - 2.15, 2.28 + portrait * 0.4, z + 1.85 + portrait * 2.2)
    } else if (frame) {
      target.set(frame.x, 1.24 - portrait * 0.3, frame.z)
      desired.set(frame.x + 1.35, 2.55, frame.z + 3.25 + portrait * 1.5)
    } else if (job.animation?.effect && !reducedMotion) {
      const { station, point } = SLOTS[job.animation.slot]
      const [x, , z] = cflStationOrigin(station)
      target.set(x + point[0], point[1] + 0.13, z + point[2])
      desired.set(target.x + 1.2, target.y + 1.32, target.z + 2.35 + portrait)
    } else {
      const outdoors = currentRoom.current === 'yard'
      desired.set(
        position.x + (outdoors ? 4.2 : 1.5),
        outdoors ? 17.5 + portrait * 2.8 : 6.2,
        position.z + (outdoors ? 13.5 : 5.4) + portrait * 4.5,
      )
      target.set(position.x + (outdoors ? 0.6 : 0), outdoors ? 0.8 : 0.85, position.z - (outdoors ? 6.5 : 1.2))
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

  const canInspect = active('test')
  const canAssemble = active('assembly')
  const puttingLampIn = job.animation?.slot === 'cflTestHolder' && job.animation.verb === 'place'
  const closingSwitch = job.animation?.slot === 'cflTestSwitch' && job.animation.effect === 'light'

  return (
    <>
      <CflSite interior={interior} night={night} testOutput={output} reducedMotion={reducedMotion} walk={walk} />
      <FocusStations
        activePath={activePath}
        holderId={holderId}
        reducedMotion={reducedMotion}
        canFit={active('fit')}
        onSelectPath={onSelectPath}
        onSelectHolder={onSelectHolder}
        visit={visit}
      />

      {CFL_BENCH_IDS.map((station) => {
        const { x, z } = CFL_BENCHES[station]
        return (
          <group key={station}>
            <group
              position={[x, 0, z]}
              onClick={(e) => {
                e.stopPropagation()
                onBench(station)
              }}
            >
              <Worktable width={1.55} depth={2.3} />
              <FactorySign name={scenario.stations[station].name} color="#dde8ee" at={[0, 0.86, 1.16]} size={[1.66, 0.26]} />
              {station === 'assembly' && (
                <group position-y={1.045}>
                  <CflAssemblyTools
                    action={job.animation}
                    workLampOn={workLampOn}
                    workLampAim={workLampAim}
                    reducedMotion={reducedMotion}
                    onToggleLamp={canAssemble ? onToggleWorkLamp : undefined}
                  />
                </group>
              )}
              {station === 'stores' &&
                [-0.7, 0, 0.64].map((tz) => (
                  <Block key={tz} at={[0, 1.055, tz]} size={[1.35, 0.025, 0.5]} color="#687b88" />
                ))}
            </group>
            <group position={cflStationOrigin(station)}>
              <StationWork
                station={station}
                job={job}
                work={work}
                visuals={visuals}
                walker={walker}
                origin={cflStationOrigin(station)}
                spotFor={cflWorkSpot}
                reducedMotion={reducedMotion}
                onBench={() => onBench(station)}
                hidePart={(part, slot) => part === 'lamp' && slot === 'cflTestHolder'}
              />
            </group>
          </group>
        )
      })}

      {/* SL-18 Test Station & 75 W GLS Comparator */}
      <group
        position={[TEST_LAMP.x, 1.04, TEST_LAMP.z]}
        onClick={!blocked && !photo && !focus ? (e) => { e.stopPropagation(); onBench('test') } : undefined}
      >
        <RoundedBox args={[0.56, 0.068, 0.4]} position={[-0.14, 0.034, 0]} radius={0.015} smoothness={2}>
          <meshStandardMaterial color="#485963" metalness={0.32} roughness={0.48} />
        </RoundedBox>
        {/* SL-18 holder & interactive lamp */}
        <mesh position-y={0.074}>
          <cylinderGeometry args={[0.135, 0.145, 0.036, 28]} />
          <meshStandardMaterial color="#d4cec0" roughness={0.5} />
        </mesh>
        {!puttingLampIn && (
          <group position-y={TEST_LAMP.y - 1.04}>
            <CflLampModel
              run={run}
              cutaway={cutaway}
              selected={selected}
              pick={canInspect ? selectPart : undefined}
              reducedMotion={reducedMotion}
            />
          </group>
        )}
        <pointLight position={[0, 0.72, 0]} intensity={output * 2.9} distance={4.5} color={cflColor} />

        {/* 75 W GLS incandescent reference comparator on the test bench */}
        <group position={[-0.36, 0.065, -0.02]}>
          <mesh position-y={0.018}>
            <cylinderGeometry args={[0.095, 0.105, 0.036, 24]} />
            <meshStandardMaterial color="#d4cec0" roughness={0.5} />
          </mesh>
          <GlsReferenceBulb lit={run.power} reducedMotion={reducedMotion} />
          {run.power && <pointLight position={[0, 0.35, 0]} intensity={2.1} distance={3.4} color={glsColor} />}
        </group>

        <CflSwitchgear
          run={run}
          reducedMotion={reducedMotion}
          closing={closingSwitch}
          fraction={walker.fraction}
          onPower={canInspect ? onPower : undefined}
          onSelectGear={canInspect ? () => selectPart('choke') : undefined}
        />
      </group>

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
          minDistance={0.65}
          onStart={() => {
            if (inspection && !photo) lastFrame.current = nextFrame.current
          }}
          maxDistance={photo ? 88 : 6.4}
          maxPolarAngle={photo ? 1.55 : 1.5}
        />
      )}
    </>
  )
}
