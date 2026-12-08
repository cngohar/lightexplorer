'use client'

import { memo, useEffect, useMemo, useRef } from 'react'
import { Environment, RoundedBox } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import {
  CanvasTexture,
  EquirectangularReflectionMapping,
  Group,
  MathUtils,
  RepeatWrapping,
  SRGBColorSpace,
} from 'three'
import type { CampusPoint } from '../campus/campus-position'
import { FactorySign } from '../edison/FactoryProps'
import { concreteFloorTexture } from '../cfl/cfl-textures'
import { steelTexture } from '../tungsten/period-textures'
import { Block } from '../WorkshopAvatar'
import {
  BUILDING_IDS,
  LED_ANNEXES,
  LED_BUILDINGS,
  ledDoor,
  type LedBuilding,
  type LedRoom,
} from './led-layout'

const SLATE = '#3b4856'
const PANEL = '#d9dfe4'
const CEDAR = '#9d7652'
const STONE = '#b8bec2'

const TREES: [number, number][] = [
  [-40, -30],
  [38, -30],
  [-42, -4],
  [-40, 26],
  [42, 26],
  [42, -10],
  [-12, 28],
  [6, 28],
  [12, -10],
  [-19, -9],
]

const BOLLARDS: [number, number][] = [
  [-6.4, 4],
  [-1.6, 4],
  [-6.4, 10],
  [-1.6, 10],
  [12, 1.8],
  [12, 6.2],
  [-12, 1.8],
  [-12, 6.2],
]

function CurtainWindow({
  x,
  z,
  y = 2.1,
  width = 3.4,
  height = 1.6,
  panes = 4,
}: {
  x: number
  z: number
  y?: number
  width?: number
  height?: number
  panes?: number
}) {
  return (
    <group position={[x, y, z]}>
      <Block at={[0, 0, 0]} size={[width, height, 0.08]} color={SLATE} />
      <mesh position-z={0.044}>
        <planeGeometry args={[width - 0.14, height - 0.14]} />
        <meshPhysicalMaterial color="#8eb4ca" roughness={0.14} clearcoat={0.75} transparent opacity={0.44} />
      </mesh>
      {Array.from({ length: panes - 1 }, (_, i) => ((i + 1) / panes - 0.5) * (width - 0.16)).map((mx) => (
        <Block key={mx} at={[mx, 0, 0.05]} size={[0.03, height - 0.12, 0.02]} color="#dce4ea" />
      ))}
    </group>
  )
}

function CampusTree({ x, z, index, reducedMotion }: { x: number; z: number; index: number; reducedMotion: boolean }) {
  const crown = useRef<Group>(null)
  useFrame(({ clock }) => {
    if (!crown.current || reducedMotion) return
    const t = clock.elapsedTime * 0.7 + index * 1.4
    crown.current.rotation.z = Math.sin(t) * 0.024
  })
  return (
    <group position={[x, 0, z]}>
      <mesh position={[0, 1.35, 0]} castShadow>
        <cylinderGeometry args={[0.16, 0.24, 2.7, 10]} />
        <meshStandardMaterial color="#594739" roughness={0.9} />
      </mesh>
      <group ref={crown} position={[0, 2.95, 0]}>
        <mesh position={[0, 0.2, 0]} castShadow>
          <icosahedronGeometry args={[1.45, 1]} />
          <meshStandardMaterial color={index % 2 === 0 ? '#5c7c59' : '#6b8763'} roughness={0.86} />
        </mesh>
        <mesh position={[0.5, 0.72, 0.3]} castShadow>
          <icosahedronGeometry args={[0.98, 1]} />
          <meshStandardMaterial color="#708d68" roughness={0.86} />
        </mesh>
      </group>
    </group>
  )
}

function PlazaBollard({ x, z, night }: { x: number; z: number; night: boolean }) {
  return (
    <group position={[x, 0, z]}>
      <mesh position={[0, 0.42, 0]} castShadow>
        <cylinderGeometry args={[0.065, 0.08, 0.84, 12]} />
        <meshStandardMaterial color={SLATE} metalness={0.4} roughness={0.42} />
      </mesh>
      <mesh position={[0, 0.86, 0]}>
        <cylinderGeometry args={[0.06, 0.06, 0.09, 12]} />
        <meshStandardMaterial color="#eef6ff" emissive={night ? '#d9ecff' : '#000000'} emissiveIntensity={night ? 1.5 : 0} />
      </mesh>
    </group>
  )
}

function Pavilion({
  id,
  open,
  night,
  walk,
}: {
  id: LedBuilding
  open: boolean
  night: boolean
  walk: (point: CampusPoint) => void
}) {
  const building = LED_BUILDINGS[id]
  const wallHeight = 4.6
  const roof = useRef<Group>(null)
  const floorTex = useMemo(() => {
    const tex = concreteFloorTexture().clone()
    tex.wrapS = tex.wrapT = RepeatWrapping
    tex.repeat.set(Math.max(2, Math.round(building.width / 4)), Math.max(2, Math.round(building.depth / 4)))
    return tex
  }, [building.depth, building.width])
  const frameTex = useMemo(() => steelTexture(), [])

  useEffect(() => () => floorTex.dispose(), [floorTex])

  useFrame((_, delta) => {
    if (!roof.current) return
    const targetY = open ? 7.2 : wallHeight + 0.14
    roof.current.position.y = MathUtils.damp(roof.current.position.y, targetY, 8, Math.min(delta, 0.1))
    roof.current.visible = roof.current.position.y < wallHeight + 2.4
  })

  const halfW = building.width / 2
  const halfD = building.depth / 2
  const doorway = 1.2
  const wing = halfW + 0.25 - doorway
  const door = ledDoor(id)
  const accentColor = id === 'annex' ? '#c99352' : id === 'research' ? '#5897c8' : '#73977b'

  return (
    <group>
      <group position={[building.x, 0, building.z]} rotation-y={(building.turn * Math.PI) / 2}>
        <mesh
          position={[0, 0.005, 0]}
          rotation-x={-Math.PI / 2}
          receiveShadow
          onClick={(e) => {
            e.stopPropagation()
            walk({ x: e.point.x, z: e.point.z })
          }}
        >
          <planeGeometry args={[building.width - 0.1, building.depth - 0.1]} />
          <meshStandardMaterial color="#e5e9ec" map={floorTex} bumpMap={floorTex} bumpScale={0.006} roughness={0.62} />
        </mesh>

        {/* Back & side architectural walls */}
        <mesh position={[0, wallHeight / 2, -halfD]} castShadow receiveShadow>
          <boxGeometry args={[building.width + 0.4, wallHeight, 0.36]} />
          <meshStandardMaterial color={PANEL} roughness={0.64} />
        </mesh>
        <mesh position={[-halfW, wallHeight / 2, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.36, wallHeight, building.depth + 0.4]} />
          <meshStandardMaterial color={PANEL} roughness={0.64} />
        </mesh>
        <mesh position={[halfW, wallHeight / 2, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.36, wallHeight, building.depth + 0.4]} />
          <meshStandardMaterial color={PANEL} roughness={0.64} />
        </mesh>

        {/* Front wings framing wide doorway */}
        <mesh position={[-doorway - wing / 2, wallHeight / 2, halfD]} castShadow receiveShadow>
          <boxGeometry args={[wing, wallHeight, 0.36]} />
          <meshStandardMaterial color={PANEL} roughness={0.64} />
        </mesh>
        <mesh position={[doorway + wing / 2, wallHeight / 2, halfD]} castShadow receiveShadow>
          <boxGeometry args={[wing, wallHeight, 0.36]} />
          <meshStandardMaterial color={PANEL} roughness={0.64} />
        </mesh>
        <Block at={[0, wallHeight - 0.45, halfD]} size={[doorway * 2, 0.9, 0.36]} color={SLATE} />
        <Block at={[0, wallHeight + 0.05, 0]} size={[building.width + 0.55, 0.16, building.depth + 0.55]} color={CEDAR} />

        {/* Curtain windows */}
        {building.width >= 30 ? (
          <>
            <CurtainWindow x={-12.5} z={halfD + 0.19} y={2.25} width={7.2} height={2.1} panes={5} />
            <CurtainWindow x={-4.6} z={halfD + 0.19} y={2.25} width={3.6} height={2.1} panes={3} />
            <CurtainWindow x={4.6} z={halfD + 0.19} y={2.25} width={3.6} height={2.1} panes={3} />
            <CurtainWindow x={12.5} z={halfD + 0.19} y={2.25} width={7.2} height={2.1} panes={5} />
          </>
        ) : (
          <>
            <CurtainWindow x={-4.4} z={halfD + 0.19} y={2.25} width={4.0} height={2.0} panes={3} />
            <CurtainWindow x={4.4} z={halfD + 0.19} y={2.25} width={4.0} height={2.0} panes={3} />
          </>
        )}

        {/* Exterior sign cleanly above roof fascia */}
        <FactorySign
          name={building.sign}
          color={accentColor}
          at={[0, wallHeight + 0.72, halfD + 0.38]}
          size={[Math.min(10.2, building.width * 0.56), 0.64]}
        />

        {/* Interior anodized trim rail & cleanroom LED strips */}
        <mesh position={[0, 0.45, -halfD + 0.2]}>
          <boxGeometry args={[building.width - 0.6, 0.9, 0.06]} />
          <meshStandardMaterial color="#c8d0d6" map={frameTex} roughness={0.5} metalness={0.18} />
        </mesh>
        <mesh position={[0, wallHeight - 0.2, 0]}>
          <boxGeometry args={[building.width * 0.62, 0.08, 0.5]} />
          <meshStandardMaterial color="#f5f9ff" emissive="#e4f0ff" emissiveIntensity={open ? 1.1 : night ? 0.65 : 0.3} />
        </mesh>
        {open && <pointLight position={[0, wallHeight - 0.55, 0]} intensity={2.1} distance={24} color="#f2f7ff" />}

        {/* Cutaway roof */}
        <group ref={roof} position={[0, wallHeight + 0.14, 0]}>
          <RoundedBox args={[building.width + 0.75, 0.24, building.depth + 0.75]} radius={0.04} smoothness={2} castShadow receiveShadow>
            <meshStandardMaterial color={SLATE} roughness={0.55} metalness={0.22} />
          </RoundedBox>
        </group>
      </group>

      {/* Door entry threshold pad */}
      <mesh
        position={[door.x, 0.014, door.z]}
        rotation-x={-Math.PI / 2}
        onClick={(e) => {
          e.stopPropagation()
          walk(door)
        }}
      >
        <planeGeometry args={[2.2, 2.2]} />
        <meshStandardMaterial color={accentColor} roughness={0.75} transparent opacity={0.35} />
      </mesh>
    </group>
  )
}

function AnanCampusContext({ night }: { night: boolean }) {
  const { phosphorPlant, adminBlock, cleanroomSpine, signalPavilion, gatehouse } = LED_ANNEXES
  return (
    <group>
      {/* East Service Road physically separating Anan Research Campus from Off-Site DOE Annex */}
      <mesh position={[18.5, -0.008, 0]} receiveShadow>
        <boxGeometry args={[4.4, 0.016, 70]} />
        <meshStandardMaterial color="#596269" roughness={0.9} />
      </mesh>
      <mesh position={[18.5, 0.002, 0]}>
        <boxGeometry args={[0.14, 0.004, 68]} />
        <meshStandardMaterial color="#d9d5c5" roughness={0.85} />
      </mesh>
      {/* South Kaminaka-cho entry drive */}
      <mesh position={[-4, -0.008, 28]} receiveShadow>
        <boxGeometry args={[54, 0.016, 4.6]} />
        <meshStandardMaterial color="#596269" roughness={0.9} />
      </mesh>

      {/* 1. Anan Phosphor & Fine-Chemicals Plant (1956+ heritage context) */}
      <group position={[phosphorPlant.x, 0, phosphorPlant.z]}>
        <mesh position={[0, 3.3, 0]} castShadow receiveShadow>
          <boxGeometry args={[phosphorPlant.width, 6.6, phosphorPlant.depth]} />
          <meshStandardMaterial color="#c9d0d6" roughness={0.7} />
        </mesh>
        <Block at={[0, 6.72, 0]} size={[phosphorPlant.width + 0.5, 0.24, phosphorPlant.depth + 0.5]} color={SLATE} />
        <CurtainWindow x={0} z={phosphorPlant.depth / 2 + 0.04} y={2.4} width={9.6} height={1.6} panes={6} />
        <CurtainWindow x={0} z={phosphorPlant.depth / 2 + 0.04} y={4.8} width={9.6} height={1.6} panes={6} />
        {/* Phosphor / nitrogen storage silos */}
        {[-2.2, 2.2].map((sx) => (
          <mesh key={sx} position={[sx, 3.8, -phosphorPlant.depth / 2 - 1.5]} castShadow>
            <cylinderGeometry args={[1.15, 1.15, 7.6, 18]} />
            <meshStandardMaterial color="#dde2e7" metalness={0.35} roughness={0.4} />
          </mesh>
        ))}
        <FactorySign name="ANAN PHOSPHOR & CHEMICALS (1956+)" color="#8db8d9" at={[0, 7.35, phosphorPlant.depth / 2 + 0.2]} size={[9.8, 0.62]} />
      </group>

      {/* 2. 491 Oka Headquarters & Reception Block (2-story) */}
      <group position={[adminBlock.x, 0, adminBlock.z]}>
        <mesh position={[0, 3.6, 0]} castShadow receiveShadow>
          <boxGeometry args={[adminBlock.width, 7.2, adminBlock.depth]} />
          <meshStandardMaterial color="#dfe4e8" roughness={0.58} />
        </mesh>
        <Block at={[0, 7.32, 0]} size={[adminBlock.width + 0.6, 0.28, adminBlock.depth + 0.6]} color={SLATE} />
        <Block at={[0, 7.12, 0]} size={[adminBlock.width + 0.4, 0.16, adminBlock.depth + 0.4]} color={CEDAR} />
        <CurtainWindow x={0} z={adminBlock.depth / 2 + 0.04} y={2.3} width={11.8} height={1.9} panes={6} />
        <CurtainWindow x={0} z={adminBlock.depth / 2 + 0.04} y={5.1} width={11.8} height={1.9} panes={6} />
        <FactorySign name="491 OKA · KAMINAKA-CHO HQ" color="#7aaad6" at={[0, 7.95, adminBlock.depth / 2 + 0.25]} size={[9.6, 0.62]} />
      </group>

      {/* 3. Rear MOCVD Epitaxy & Cleanroom HVAC Utility Wing */}
      <group position={[cleanroomSpine.x, 0, cleanroomSpine.z]}>
        <mesh position={[0, 2.2, 0]} castShadow receiveShadow>
          <boxGeometry args={[cleanroomSpine.width, 4.4, cleanroomSpine.depth]} />
          <meshStandardMaterial color="#aeb7bf" roughness={0.68} />
        </mesh>
        {[-7, 0, 7].map((ux) => (
          <RoundedBox key={ux} args={[3.4, 1.35, 2.4]} position={[ux, 5.05, 0]} radius={0.08} smoothness={2} castShadow>
            <meshStandardMaterial color="#7d8994" metalness={0.4} roughness={0.45} />
          </RoundedBox>
        ))}
      </group>

      {/* 4. 1994–1995 Signal & Display Context Pavilion */}
      <group position={[signalPavilion.x, 0, signalPavilion.z]}>
        <mesh position={[0, 2.2, 0]} castShadow receiveShadow>
          <boxGeometry args={[signalPavilion.width, 4.4, signalPavilion.depth]} />
          <meshStandardMaterial color="#d2d9df" roughness={0.64} />
        </mesh>
        <Block at={[0, 4.5, 0]} size={[signalPavilion.width + 0.45, 0.22, signalPavilion.depth + 0.45]} color={SLATE} />
        <CurtainWindow x={0} z={-signalPavilion.depth / 2 - 0.04} y={2.2} width={10.5} height={1.8} panes={5} />
        {/* Traffic-signal & RGB display mock plaque on north facade */}
        <RoundedBox args={[2.8, 1.0, 0.14]} position={[6.1, 2.4, -signalPavilion.depth / 2 - 0.12]} radius={0.04} smoothness={2}>
          <meshStandardMaterial color="#232b33" roughness={0.5} />
        </RoundedBox>
        {[
          { x: 5.3, c: '#ee3c2c' },
          { x: 6.1, c: '#f2b830' },
          { x: 6.9, c: '#1ad46a' },
        ].map((sig) => (
          <mesh key={sig.c} position={[sig.x, 2.4, -signalPavilion.depth / 2 - 0.21]}>
            <sphereGeometry args={[0.22, 16, 12]} />
            <meshStandardMaterial color={sig.c} emissive={sig.c} emissiveIntensity={night ? 1.8 : 0.9} />
          </mesh>
        ))}
        <FactorySign name="1994–1995 SIGNALS & DISPLAYS" color="#63c78d" at={[0, 5.05, -signalPavilion.depth / 2 - 0.15]} size={[9.2, 0.58]} />
      </group>

      {/* 5. Kaminaka-cho Gatehouse */}
      <group position={[gatehouse.x, 0, gatehouse.z]}>
        <mesh position={[0, 1.5, 0]} castShadow receiveShadow>
          <boxGeometry args={[gatehouse.width, 3.0, gatehouse.depth]} />
          <meshStandardMaterial color="#d8dfe5" roughness={0.62} />
        </mesh>
        <Block at={[0, 3.1, 0]} size={[gatehouse.width + 0.7, 0.2, gatehouse.depth + 0.7]} color={SLATE} />
        <CurtainWindow x={0} z={gatehouse.depth / 2 + 0.04} y={1.6} width={3.6} height={1.2} panes={3} />
        <FactorySign name="491 OKA GATE" color="#9dc3e6" at={[0, 3.55, gatehouse.depth / 2 + 0.15]} size={[4.0, 0.44]} />
      </group>
    </group>
  )
}

export const LedSite = memo(function LedSite({
  interior,
  night,
  reducedMotion,
  walk,
}: {
  interior: LedRoom
  night: boolean
  reducedMotion: boolean
  walk: (point: CampusPoint) => void
}) {
  const ground = useMemo(() => {
    const tex = concreteFloorTexture().clone()
    tex.wrapS = tex.wrapT = RepeatWrapping
    tex.repeat.set(14, 12)
    return tex
  }, [])

  const reflections = useMemo(() => {
    const canvas = document.createElement('canvas')
    canvas.width = 256
    canvas.height = 128
    const ctx = canvas.getContext('2d')!
    const grad = ctx.createLinearGradient(0, 0, 0, 128)
    grad.addColorStop(0, '#c6d9e8')
    grad.addColorStop(0.5, '#9cb4c7')
    grad.addColorStop(1, '#58626b')
    ctx.fillStyle = grad
    ctx.fillRect(0, 0, 256, 128)
    const tex = new CanvasTexture(canvas)
    tex.colorSpace = SRGBColorSpace
    tex.mapping = EquirectangularReflectionMapping
    return tex
  }, [])

  useEffect(
    () => () => {
      ground.dispose()
      reflections.dispose()
    },
    [ground, reflections],
  )

  return (
    <>
      <color attach="background" args={[night ? '#0f1722' : '#c9d7e3']} />
      <fog attach="fog" args={[night ? '#0f1722' : '#c9d7e3', 75, 165]} />
      <Environment map={reflections} environmentIntensity={night ? 0.34 : 0.62} />
      <hemisphereLight
        color={night ? '#9eb6db' : '#f7fbff'}
        groundColor={night ? '#2e343d' : '#7b8085'}
        intensity={night ? 0.52 : 1.05}
      />
      <directionalLight
        position={[32, 52, 36]}
        intensity={night ? 0.45 : 1.65}
        color={night ? '#a4bce0' : '#fff7ed'}
        castShadow={!night}
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-55}
        shadow-camera-right={55}
        shadow-camera-top={48}
        shadow-camera-bottom={-48}
        shadow-normalBias={0.04}
      />

      {/* Full campus plaza ground */}
      <mesh
        rotation-x={-Math.PI / 2}
        position={[2, -0.02, 0]}
        receiveShadow
        onClick={(e) => {
          e.stopPropagation()
          walk({ x: e.point.x, z: e.point.z })
        }}
      >
        <planeGeometry args={[124, 102]} />
        <meshStandardMaterial color={STONE} map={ground} bumpMap={ground} bumpScale={0.012} roughness={0.88} />
      </mesh>

      {/* Main cross-promenade walkways */}
      <mesh position={[3, -0.004, 4]} receiveShadow onClick={(e) => { e.stopPropagation(); walk({ x: e.point.x, z: e.point.z }) }}>
        <boxGeometry args={[40, 0.016, 4.2]} />
        <meshStandardMaterial color="#d2d7da" roughness={0.82} />
      </mesh>
      <mesh position={[-4, -0.004, 4]} receiveShadow onClick={(e) => { e.stopPropagation(); walk({ x: e.point.x, z: e.point.z }) }}>
        <boxGeometry args={[4.6, 0.016, 36]} />
        <meshStandardMaterial color="#d2d7da" roughness={0.82} />
      </mesh>

      {/* Central courtyard reflecting basin */}
      <group position={[-4, 0, -2.5]}>
        <RoundedBox args={[5.2, 0.28, 2.6]} position={[0, 0.14, 0]} radius={0.04} smoothness={2} receiveShadow castShadow>
          <meshStandardMaterial color="#67727c" roughness={0.78} />
        </RoundedBox>
        <mesh position={[0, 0.29, 0]} rotation-x={-Math.PI / 2}>
          <planeGeometry args={[4.6, 2.0]} />
          <meshPhysicalMaterial color="#3c6984" roughness={0.08} clearcoat={0.9} metalness={0.1} />
        </mesh>
      </group>

      {/* Courtyard interpretive sign */}
      <group position={[-10.2, 0, -2.5]}>
        <Block at={[0, 0.58, 0]} size={[0.1, 1.16, 0.1]} color={SLATE} />
        <FactorySign
          name="491 OKA ANAN · INTERPRETIVE CAMPUS"
          color="#6aa6d8"
          at={[0, 1.36, 0.05]}
          size={[5.4, 0.44]}
        />
      </group>

      {BOLLARDS.map(([x, z]) => (
        <PlazaBollard key={`${x}:${z}`} x={x} z={z} night={night} />
      ))}

      {TREES.map(([x, z], i) => (
        <CampusTree key={`${x}:${z}`} x={x} z={z} index={i} reducedMotion={reducedMotion} />
      ))}

      <AnanCampusContext night={night} />

      {BUILDING_IDS.map((id) => (
        <Pavilion key={id} id={id} open={interior === id} night={night} walk={walk} />
      ))}
    </>
  )
})
