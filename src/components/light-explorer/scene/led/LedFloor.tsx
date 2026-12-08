'use client'

import { useLayoutEffect, useMemo, useRef, type RefObject } from 'react'
import { OrbitControls, RoundedBox } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { MathUtils, Vector3 } from 'three'
import type {
  LedEpitaxyLayerId,
  LedOriginId,
  LedProductRecordId,
  LedSystemPart,
  LedWhiteMode,
} from '@/data/led-era'
import { useExplorer } from '@/lib/explorer-store'
import { makeSoftDiscTexture } from '@/lib/scene-textures'
import type { CampusPoint } from '../campus/campus-position'
import type { CampusControls, WalkTarget } from '../campus/useCampusControls'
import { useCampusWalker, type CampusWalker } from '../campus/useCampusWalker'
import { FactorySign } from '../edison/FactoryProps'
import type { StationId } from '../edison/factory-work'
import WorkshopAvatar, { type AvatarPose } from '../WorkshopAvatar'
import { steelTexture } from '../tungsten/period-textures'
import {
  NitrideStackModel,
  OriginExhibitsModel,
  PhotometryTestBayModel,
  SystemWorkshopModels,
  WhiteLightBenchModel,
  YardDirectionalModel,
} from './LedPackage'
import { LedSite } from './LedSite'
import {
  LED_FOCUSES,
  ledRoomAt,
  routeLed,
  stepLed,
  type LedFocus,
  type LedRoom,
} from './led-layout'

export type LedTarget = WalkTarget & { focus?: LedFocus }

const groundHeight = () => 0
const zeroOrigin = (_station: StationId): [number, number, number] => [0, 0, 0]

function LabBench({ width, depth }: { width: number; depth: number }) {
  const softShadow = useMemo(() => makeSoftDiscTexture(), [])
  const steel = useMemo(() => steelTexture(), [])
  return (
    <>
      <mesh position={[0, 0.006, 0]} rotation-x={-Math.PI / 2} raycast={() => null}>
        <planeGeometry args={[width + 0.5, depth + 0.5]} />
        <meshBasicMaterial color="#1d242b" map={softShadow} transparent opacity={0.3} depthWrite={false} />
      </mesh>
      <RoundedBox args={[width, 0.09, depth]} position-y={0.995} radius={0.012} smoothness={2} receiveShadow castShadow>
        <meshStandardMaterial color="#e8edf1" roughness={0.46} />
      </RoundedBox>
      <RoundedBox args={[width - 0.14, 0.1, depth - 0.14]} position-y={0.89} radius={0.01} smoothness={2}>
        <meshStandardMaterial color="#42515e" map={steel} metalness={0.32} roughness={0.45} />
      </RoundedBox>
      {[-1, 1].map((sx) =>
        [-1, 1].map((sz) => (
          <mesh key={`${sx}:${sz}`} position={[sx * (width / 2 - 0.16), 0.44, sz * (depth / 2 - 0.16)]} castShadow>
            <boxGeometry args={[0.075, 0.88, 0.075]} />
            <meshStandardMaterial color="#516170" metalness={0.38} roughness={0.42} />
          </mesh>
        )),
      )}
    </>
  )
}

function LedResearcher({
  walker,
  avatarPose,
  visible,
  reducedMotion,
}: {
  walker: CampusWalker
  avatarPose: RefObject<AvatarPose>
  visible: boolean
  reducedMotion: boolean
}) {
  const { actor } = walker
  return (
    <group ref={actor} visible={visible} name="Researcher">
      <WorkshopAvatar pose={avatarPose} reducedMotion={reducedMotion} />
    </group>
  )
}

export default function LedFloor({
  controls,
  room,
  focus,
  framing,
  campaignTarget,
  blocked,
  reducedMotion,
  originId,
  inspectedOrigins,
  nitrideLayer,
  nitrideLit,
  whiteMode,
  whitePower,
  systemPart,
  systemCutaway,
  systemExploded,
  heatsinkMounted,
  systemPower,
  productId,
  bayPower,
  dimmer,
  yardPower,
  yardAimDeg,
  yardLens,
  walk,
  visit,
  onRoom,
  onArrive,
  onSelectOrigin,
  onSelectNitrideLayer,
  onSelectSystemPart,
  onToggleBayPower,
}: {
  controls: RefObject<CampusControls<LedTarget>>
  room: LedRoom
  focus: LedFocus | null
  framing: LedFocus | null
  campaignTarget: LedFocus | null
  blocked: boolean
  reducedMotion: boolean
  originId: LedOriginId
  inspectedOrigins: LedOriginId[]
  nitrideLayer: LedEpitaxyLayerId
  nitrideLit: boolean
  whiteMode: LedWhiteMode
  whitePower: boolean
  systemPart?: LedSystemPart
  systemCutaway: boolean
  systemExploded: boolean
  heatsinkMounted: boolean
  systemPower: boolean
  productId: LedProductRecordId
  bayPower: boolean
  dimmer: number
  yardPower: boolean
  yardAimDeg: number
  yardLens: 'white' | 'green'
  walk: (point: CampusPoint) => void
  visit: (focus: LedFocus) => void
  onRoom: (room: LedRoom) => void
  onArrive: (target: LedTarget) => void
  onSelectOrigin: (id: LedOriginId) => void
  onSelectNitrideLayer: (id: LedEpitaxyLayerId) => void
  onSelectSystemPart: (part: LedSystemPart) => void
  onToggleBayPower: () => void
}) {
  const photo = useExplorer((s) => s.photoMode)
  const night = useExplorer((s) => s.nightMode)
  const orbit = useRef<React.ComponentRef<typeof OrbitControls>>(null)
  const cameraReady = useRef(false)
  const lastFrame = useRef('')
  const nextFrame = useRef('')
  const reset = useRef(false)
  const currentRoom = useRef<LedRoom>('yard')
  const avatarPose = useRef<AvatarPose>({ stride: 0, moving: false, reach: false })
  const [cameraAim, target, desired] = useMemo(() => [new Vector3(), new Vector3(), new Vector3()], [])

  const inspection = focus === framing && !blocked && focus !== null
  const active = (id: LedFocus) => inspection && focus === id && !photo
  const frame = framing && LED_FOCUSES[framing]
  const interior = frame ? frame.room : room

  const walker = useCampusWalker({
    controls,
    animation: null,
    reducedMotion,
    speed: 13,
    floor: groundHeight,
    origin: zeroOrigin,
    route: routeLed,
    step: stepLed,
    onArrive,
    onMove: (point) => {
      const location = ledRoomAt(point)
      if (location === currentRoom.current) return
      currentRoom.current = location
      onRoom(location)
    },
  })

  useLayoutEffect(() => {
    const resetCamera = () => {
      reset.current = true
    }
    window.addEventListener('le:reset-camera', resetCamera)
    return () => window.removeEventListener('le:reset-camera', resetCamera)
  }, [])

  useFrame(({ camera, size }, delta) => {
    const dt = Math.min(delta, 0.22)
    const st = useExplorer.getState()
    const position = walker.advance(
      dt,
      Boolean(framing || photo || blocked || st.transitioning || st.panel || st.achievementsOpen),
    )
    if (!position) return
    avatarPose.current.stride = walker.pose.current.stride
    avatarPose.current.moving = walker.pose.current.moving

    if (photo) {
      if (lastFrame.current !== 'photo') orbit.current?.target.copy(cameraAim)
      lastFrame.current = 'photo'
      return
    }

    const portrait = MathUtils.clamp(1 - size.width / size.height, 0, 0.85)
    const frameKey = inspection ? `${focus}:${size.width}:${size.height}` : ''
    if (inspection && lastFrame.current === frameKey && !reset.current) return
    nextFrame.current = frameKey
    lastFrame.current = ''

    if (framing === 'origin') {
      const f = LED_FOCUSES.origin
      target.set(f.x, 1.18 - portrait * 0.35, f.z - 0.15)
      desired.set(f.x + 2.75 + portrait * 0.9, 2.45, f.z + 1.95 + portrait * 1.1)
    } else if (framing === 'photometry') {
      const f = LED_FOCUSES.photometry
      target.set(f.x, 1.28 - portrait * 0.35, f.z)
      desired.set(f.x - 2.6 - portrait * 0.9, 2.38, f.z + 1.75 + portrait * 1.1)
    } else if (framing === 'yardDemo') {
      const f = LED_FOCUSES.yardDemo
      target.set(f.x, 1.32 - portrait * 0.35, f.z - 0.85)
      desired.set(f.x + 2.4, 2.45, f.z + 2.8 + portrait * 1.4)
    } else if (frame) {
      target.set(frame.x + 0.38, 1.28 - portrait * 0.35, frame.z)
      desired.set(frame.x + 2.0, 2.48, frame.z + 3.25 + portrait * 1.4)
    } else {
      const outdoors = currentRoom.current === 'yard'
      desired.set(
        position.x + (outdoors ? 4.4 : 1.5),
        outdoors ? 19.5 + portrait * 2.8 : 6.4,
        position.z + (outdoors ? 15.5 : 5.4) + portrait * 4.5,
      )
      target.set(position.x + (outdoors ? 0.4 : 0), outdoors ? 0.8 : 0.85, position.z - (outdoors ? 6.8 : 1.2))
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

  return (
    <>
      <LedSite interior={interior} night={night} reducedMotion={reducedMotion} walk={walk} />

      {/* Target ring on floor for active campaign destination */}
      {campaignTarget && !framing && (
        <mesh
          position={[LED_FOCUSES[campaignTarget].stand.x, 0.02, LED_FOCUSES[campaignTarget].stand.z]}
          rotation-x={-Math.PI / 2}
          onClick={(e) => {
            e.stopPropagation()
            visit(campaignTarget)
          }}
        >
          <ringGeometry args={[0.48, 0.58, 36]} />
          <meshBasicMaterial color="#ffd58c" transparent opacity={0.9} />
        </mesh>
      )}

      {/* 1. Origins & Indicator Gallery */}
      <group
        position={[LED_FOCUSES.origin.x, 0, LED_FOCUSES.origin.z]}
        onClick={(e) => {
          e.stopPropagation()
          visit('origin')
        }}
      >
        <LabBench width={2.0} depth={3.4} />
        <group rotation-y={Math.PI / 2}>
          <FactorySign name="ORIGINS · 1962–1993" color="#73977b" at={[0, 0.86, 1.02]} size={[3.0, 0.25]} />
        </group>
        <OriginExhibitsModel
          activeId={originId}
          inspected={inspectedOrigins}
          onSelect={active('origin') ? onSelectOrigin : undefined}
        />
      </group>

      {/* 2. Nitride Crystal & GaN Bench */}
      <group
        position={[LED_FOCUSES.nitride.x, 0, LED_FOCUSES.nitride.z]}
        onClick={(e) => {
          e.stopPropagation()
          visit('nitride')
        }}
      >
        <LabBench width={3.4} depth={1.6} />
        <FactorySign name="MOCVD & NITRIDE GaN · 1985–1993" color="#5897c8" at={[0, 0.86, 0.82]} size={[3.1, 0.25]} />
        <NitrideStackModel
          activeLayer={nitrideLayer}
          lit={nitrideLit}
          onSelectLayer={active('nitride') ? onSelectNitrideLayer : undefined}
        />
      </group>

      {/* 3. White-Light Conversion Bench */}
      <group
        position={[LED_FOCUSES.whitelight.x, 0, LED_FOCUSES.whitelight.z]}
        onClick={(e) => {
          e.stopPropagation()
          visit('whitelight')
        }}
      >
        <LabBench width={3.2} depth={1.6} />
        <FactorySign name="WHITE CONVERSION · 1996 / RGB" color="#5897c8" at={[0, 0.86, 0.82]} size={[2.9, 0.25]} />
        <WhiteLightBenchModel mode={whiteMode} power={whitePower} />
      </group>

      {/* 4. Package & Systems Workshop */}
      <group
        position={[LED_FOCUSES.package.x, 0, LED_FOCUSES.package.z]}
        onClick={(e) => {
          e.stopPropagation()
          visit('package')
        }}
      >
        <LabBench width={3.2} depth={1.6} />
        <FactorySign name="PACKAGE & SYSTEM · 1996 vs 2012" color="#5897c8" at={[0, 0.86, 0.82]} size={[2.9, 0.25]} />
        <SystemWorkshopModels
          selectedPart={systemPart}
          cutaway={systemCutaway}
          exploded={systemExploded}
          heatsinkMounted={heatsinkMounted}
          power={systemPower}
          onSelectPart={active('package') ? onSelectSystemPart : undefined}
        />
      </group>

      {/* 5. Photometric Test Bay (DOE L Prize Annex) */}
      <group
        position={[LED_FOCUSES.photometry.x, 0, LED_FOCUSES.photometry.z]}
        onClick={(e) => {
          e.stopPropagation()
          visit('photometry')
        }}
      >
        <LabBench width={2.0} depth={3.4} />
        <group rotation-y={-Math.PI / 2}>
          <FactorySign name="DOE L PRIZE · 2011 vs 2012" color="#c99352" at={[0, 0.86, 1.02]} size={[3.0, 0.25]} />
        </group>
        <PhotometryTestBayModel
          productId={productId}
          power={bayPower}
          dimmer={dimmer}
          onTogglePower={active('photometry') ? onToggleBayPower : undefined}
        />
      </group>

      {/* 6. Directional Application Yard */}
      <group
        position={[LED_FOCUSES.yardDemo.x, 0, LED_FOCUSES.yardDemo.z]}
        onClick={(e) => {
          e.stopPropagation()
          visit('yardDemo')
        }}
      >
        <YardDirectionalModel power={yardPower} aimDeg={yardAimDeg} lens={yardLens} />
        <FactorySign name="DIRECTIONAL OPTICS · APPLICATION YARD" color="#78a6d0" at={[0, 0.36, 0.45]} size={[2.6, 0.24]} />
      </group>

      {/* Walkable researcher avatar */}
      <LedResearcher walker={walker} avatarPose={avatarPose} visible={!framing} reducedMotion={reducedMotion} />

      {(photo || inspection) && (
        <OrbitControls
          ref={orbit}
          makeDefault
          target={cameraAim}
          enablePan={photo}
          enableDamping={photo}
          minDistance={0.85}
          onStart={() => {
            if (inspection && !photo) lastFrame.current = nextFrame.current
          }}
          maxDistance={photo ? 108 : 7.0}
          maxPolarAngle={photo ? 1.55 : 1.5}
        />
      )}
    </>
  )
}
