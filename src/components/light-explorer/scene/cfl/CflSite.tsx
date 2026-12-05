import { memo, useEffect, useMemo, useRef } from 'react'
import { Environment, RoundedBox } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import {
  CanvasTexture,
  DoubleSide,
  EquirectangularReflectionMapping,
  Group,
  MathUtils,
  MeshStandardMaterial,
  RepeatWrapping,
  SRGBColorSpace,
} from 'three'
import { makeSoftDiscTexture } from '@/lib/scene-textures'
import type { CampusPoint } from '../campus/campus-position'
import { FactorySign } from '../edison/FactoryProps'
import { plasterTexture } from '../tungsten/period-textures'
import {
  cartonTexture,
  concreteFloorTexture,
  corrugatedCladdingTexture,
  dadoTileTexture,
  terneuzenBrickTexture,
} from './cfl-textures'
import { Block } from '../WorkshopAvatar'
import {
  BUILDING_IDS,
  CFL_BUILDINGS,
  CFL_CART_SPOT,
  cflDoor,
  type CflBuilding,
  type CflRoom,
} from './cfl-layout'

const STEEL = '#455460'
const CLADDING = '#98a6b0'
const SLATE = '#374550'
const FLOOR = '#9fa6a5'
const TREES: [number, number][] = [
  [-18.5, -10.5],
  [-18.5, 11.5],
  [18.5, -10.5],
  [18.5, 11.5],
  [-10.5, -11.8],
  [10.5, -11.8],
]

function FactoryWindow({ x, z, y = 2.05 }: { x: number; z: number; y?: number }) {
  return (
    <group position={[x, y, z]}>
      <Block at={[0, 0, 0]} size={[1.55, 1.24, 0.08]} color={STEEL} />
      <mesh position-z={0.045}>
        <planeGeometry args={[1.42, 1.1]} />
        <meshPhysicalMaterial color="#87a6b6" roughness={0.18} clearcoat={0.7} transparent opacity={0.46} />
      </mesh>
      {[-0.45, 0, 0.45].map((mx) => (
        <Block key={mx} at={[mx, 0, 0.055]} size={[0.03, 1.12, 0.02]} color="#dce2e0" />
      ))}
      <Block at={[0, 0, 0.055]} size={[1.44, 0.03, 0.02]} color="#dce2e0" />
      {/* Window sill */}
      <Block at={[0, -0.64, 0.05]} size={[1.64, 0.07, 0.16]} color="#6f7a82" />
    </group>
  )
}

function OverheadStripFixture({
  at,
  lit,
  reducedMotion,
}: {
  at: [number, number, number]
  lit: boolean
  reducedMotion: boolean
}) {
  const tubeA = useRef<MeshStandardMaterial>(null)
  const tubeB = useRef<MeshStandardMaterial>(null)
  const litAge = useRef(0)

  useEffect(() => {
    litAge.current = 0
  }, [lit])

  useFrame((_, delta) => {
    litAge.current += Math.min(delta, 0.1)
    const target = lit ? 1.55 : 0.2
    const flicker =
      lit && !reducedMotion && litAge.current < 0.75
        ? Math.abs(Math.sin(litAge.current * 24)) * 0.8 + 0.5
        : 1
    if (tubeA.current) {
      tubeA.current.emissiveIntensity = MathUtils.damp(tubeA.current.emissiveIntensity, target * flicker, 14, delta)
    }
    if (tubeB.current) {
      tubeB.current.emissiveIntensity = MathUtils.damp(tubeB.current.emissiveIntensity, target, 12, delta)
    }
  })

  return (
    <group position={at}>
      <Block at={[0, 0.08, 0]} size={[1.35, 0.04, 0.24]} color="#536068" />
      <mesh position={[0, 0.04, -0.05]} rotation-z={Math.PI / 2}>
        <cylinderGeometry args={[0.02, 0.02, 1.24, 10]} />
        <meshStandardMaterial ref={tubeA} color="#eef3ec" emissive="#fff6e0" emissiveIntensity={0.2} />
      </mesh>
      <mesh position={[0, 0.04, 0.05]} rotation-z={Math.PI / 2}>
        <cylinderGeometry args={[0.02, 0.02, 1.24, 10]} />
        <meshStandardMaterial ref={tubeB} color="#eef3ec" emissive="#fff6e0" emissiveIntensity={0.2} />
      </mesh>
    </group>
  )
}

function RoofVentilator({ at, reducedMotion }: { at: [number, number, number]; reducedMotion: boolean }) {
  const rotor = useRef<Group>(null)
  useFrame((_, delta) => {
    if (!rotor.current || reducedMotion) return
    rotor.current.rotation.y += Math.min(delta, 0.1) * 1.4
  })
  return (
    <group position={at} name="Roof exhaust ventilator">
      <mesh position-y={0.12}>
        <cylinderGeometry args={[0.28, 0.34, 0.24, 14]} />
        <meshStandardMaterial color="#586975" metalness={0.55} roughness={0.42} />
      </mesh>
      <group ref={rotor} position-y={0.32}>
        <mesh>
          <cylinderGeometry args={[0.31, 0.28, 0.16, 12]} />
          <meshStandardMaterial color="#87959c" metalness={0.65} roughness={0.35} />
        </mesh>
        {[0, 1, 2, 3].map((i) => (
          <mesh key={i} rotation-y={(i * Math.PI) / 2}>
            <boxGeometry args={[0.64, 0.12, 0.03]} />
            <meshStandardMaterial color="#677680" metalness={0.6} roughness={0.38} />
          </mesh>
        ))}
      </group>
    </group>
  )
}

function InteriorConduit({ width, depth }: { width: number; depth: number }) {
  const tile = useMemo(() => dadoTileTexture(), [])
  return (
    <group position={[0, 0, -depth / 2 + 0.22]}>
      {/* Dado wainscoting strip & baseboard */}
      <mesh position={[0, 0.45, -0.02]}>
        <boxGeometry args={[width - 0.45, 0.9, 0.04]} />
        <meshStandardMaterial map={tile} bumpMap={tile} bumpScale={0.008} roughness={0.45} />
      </mesh>
      <Block at={[0, 0.91, -0.01]} size={[width - 0.45, 0.04, 0.06]} color="#4e5c64" />
      {/* Surface-mounted steel conduit & junction box */}
      <mesh position={[0, 1.25, 0]} rotation-z={Math.PI / 2}>
        <cylinderGeometry args={[0.02, 0.02, width - 1.2, 10]} />
        <meshStandardMaterial color="#889296" metalness={0.6} roughness={0.4} />
      </mesh>
      {[-width * 0.28, 0, width * 0.28].map((jx) => (
        <RoundedBox key={jx} args={[0.16, 0.2, 0.07]} position={[jx, 1.25, 0.02]} radius={0.01} smoothness={2}>
          <meshStandardMaterial color="#647078" metalness={0.45} roughness={0.48} />
        </RoundedBox>
      ))}
    </group>
  )
}

function WarehouseRacking({ open }: { open: boolean }) {
  const carton = useMemo(() => cartonTexture('PHILIPS SL 18W'), [])
  if (!open) return null
  return (
    <group position={[0, 0, -4.3]}>
      {[-2.2, 2.2].map((x) => (
        <group key={x} position={[x, 0, 0]}>
          {[-0.9, 0.9].map((px) => (
            <Block key={px} at={[px, 1.1, 0]} size={[0.08, 2.2, 0.55]} color="#495a66" />
          ))}
          {[0.65, 1.45].map((y) => (
            <group key={y}>
              <Block at={[0, y, 0]} size={[1.95, 0.06, 0.62]} color="#6f7f8a" />
              <mesh position={[-0.46, y + 0.2, 0]}>
                <boxGeometry args={[0.56, 0.34, 0.44]} />
                <meshStandardMaterial map={carton} bumpMap={carton} bumpScale={0.006} roughness={0.84} />
              </mesh>
              <mesh position={[0.38, y + 0.18, 0]}>
                <boxGeometry args={[0.62, 0.3, 0.42]} />
                <meshStandardMaterial map={carton} bumpMap={carton} bumpScale={0.006} roughness={0.84} />
              </mesh>
            </group>
          ))}
        </group>
      ))}
    </group>
  )
}

function TerneuzenBuilding({
  id,
  open,
  night,
  reducedMotion,
  walk,
}: {
  id: CflBuilding
  open: boolean
  night: boolean
  reducedMotion: boolean
  walk: (point: CampusPoint) => void
}) {
  const { x, z, turn, width: w, depth: d, sign } = CFL_BUILDINGS[id]
  const isWarehouse = id === 'warehouse'
  const brick = useMemo(() => terneuzenBrickTexture(), [])
  const cladding = useMemo(() => corrugatedCladdingTexture(), [])
  const floorTex = useMemo(() => concreteFloorTexture(), [])
  const transition = (event: { stopPropagation: () => void }) => {
    event.stopPropagation()
    walk(cflDoor(id))
  }
  const wall = (at: [number, number, number], dims: [number, number, number]) => (
    <mesh position={at} receiveShadow castShadow={!open}>
      <boxGeometry args={dims} />
      <meshStandardMaterial
        color={isWarehouse ? CLADDING : '#d2c2b2'}
        map={isWarehouse ? cladding : brick}
        bumpMap={isWarehouse ? cladding : brick}
        bumpScale={isWarehouse ? 0.012 : 0.018}
        roughness={isWarehouse ? 0.72 : 0.86}
        metalness={isWarehouse ? 0.24 : 0}
      />
    </mesh>
  )
  return (
    <group position={[x, 0, z]} rotation-y={(turn * Math.PI) / 2}>
      <mesh position={[0, -0.07, 0]} receiveShadow>
        <boxGeometry args={[w, 0.14, d]} />
        <meshStandardMaterial color={FLOOR} map={floorTex} bumpMap={floorTex} bumpScale={0.01} roughness={0.88} />
      </mesh>
      <Block at={[0, -0.03, d / 2 + 0.55]} size={[3.1, 0.06, 1.25]} color="#c4c7c2" />
      {open && (
        <>
          <Block at={[0, 0.004, 0]} size={[w - 1.2, 0.008, d - 1.2]} color="#919897" />
          <InteriorConduit width={w} depth={d} />
        </>
      )}
      {[-1, 1].map((side) => (
        <group key={side}>
          {wall([side * (w / 2 - 0.1), open ? 0.46 : 1.7, 0], [0.2, open ? 0.92 : 3.4, d])}
          {wall(
            [side * (w / 4 + 0.54), open ? 0.25 : 1.7, d / 2 - 0.1],
            [w / 2 - 1.08, open ? 0.5 : 3.4, 0.2],
          )}
          {!open && <FactoryWindow x={side * w * 0.28} z={d / 2 + 0.02} />}
        </group>
      ))}
      {wall([0, 1.7, -d / 2 + 0.1], [w, 3.4, 0.2])}
      {open && (
        <group position={[0, 3.15, 0]}>
          {[-w * 0.25, w * 0.25].map((fx) => (
            <OverheadStripFixture key={fx} at={[fx, 0, -0.4]} lit={open || night} reducedMotion={reducedMotion} />
          ))}
        </group>
      )}
      {id === 'warehouse' && <WarehouseRacking open={open} />}

      {!open && (
        <>
          {wall([0, 2.94, d / 2 - 0.1], [2.16, 0.92, 0.2])}
          <Block at={[0, 3.46, 0]} size={[w + 0.35, 0.2, d + 0.25]} color={SLATE} />
          {/* Steel corner pilasters & safety bollards at warehouse entrance */}
          {[-1, 1].map((side) => (
            <Block key={side} at={[side * (w / 2 - 0.05), 1.7, d / 2 - 0.05]} size={[0.24, 3.44, 0.24]} color={STEEL} />
          ))}
          {isWarehouse &&
            [-1.35, 1.35].map((bx) => (
              <mesh key={bx} position={[bx, 0.42, d / 2 + 0.72]} castShadow>
                <cylinderGeometry args={[0.075, 0.075, 0.84, 12]} />
                <meshStandardMaterial color="#d49b39" roughness={0.45} metalness={0.3} />
              </mesh>
            ))}
          {[-w * 0.24, w * 0.24].map((sx) => (
            <group key={sx} position={[sx, 3.8, -0.3]}>
              <Block at={[0, 0, 0]} size={[w * 0.42, 0.44, d * 0.42]} color="#536673" />
              <mesh position={[0, 0.02, d * 0.215]}>
                <planeGeometry args={[w * 0.38, 0.32]} />
                <meshPhysicalMaterial
                  color="#cde0e8"
                  transparent
                  opacity={0.55}
                  emissive="#fff4da"
                  emissiveIntensity={night ? 0.65 : 0.1}
                  side={DoubleSide}
                />
              </mesh>
            </group>
          ))}
          {id === 'hall' && <RoofVentilator at={[0, 3.56, 1.4]} reducedMotion={reducedMotion} />}
        </>
      )}

      <group onClick={transition}>
        {!open && (
          <>
            {[-1, 1].map((side) => (
              <Block key={side} at={[side * 1.14, 1.27, d / 2 + 0.05]} size={[0.2, 2.54, 0.22]} color={STEEL} />
            ))}
            <Block at={[0, 2.55, d / 2 + 0.07]} size={[2.5, 0.2, 0.28]} color={STEEL} />
            <FactorySign name={sign} color="#dde8ee" at={[0, 2.92, d / 2 + 0.07]} size={[4.7, 0.48]} />
          </>
        )}
        <mesh position={[0, 1.12, d / 2 + 0.12]}>
          <boxGeometry args={[2.15, 2.24, 0.1]} />
          <meshBasicMaterial visible={false} />
        </mesh>
      </group>
    </group>
  )
}

function MaterialCart() {
  const { x, z } = CFL_CART_SPOT
  const softShadow = useMemo(() => makeSoftDiscTexture(), [])
  return (
    <group position={[x, 0, z]} rotation-y={-0.3} name="1978 Terneuzen material cart prop">
      <mesh position={[0, 0.005, 0]} rotation-x={-Math.PI / 2} raycast={() => null}>
        <planeGeometry args={[1.6, 1.05]} />
        <meshBasicMaterial color="#1d2224" map={softShadow} transparent opacity={0.34} depthWrite={false} />
      </mesh>
      <RoundedBox args={[1.22, 0.05, 0.72]} position-y={0.48} radius={0.01} smoothness={2} castShadow>
        <meshStandardMaterial color="#4e6d82" metalness={0.35} roughness={0.5} />
      </RoundedBox>
      <RoundedBox args={[1.22, 0.05, 0.72]} position-y={0.95} radius={0.01} smoothness={2} castShadow>
        <meshStandardMaterial color="#4e6d82" metalness={0.35} roughness={0.5} />
      </RoundedBox>
      <Block at={[-0.62, 1.08, 0]} size={[0.04, 0.25, 0.66]} color="#3a4a56" />
      {[-0.54, 0.54].flatMap((cx) =>
        [-0.29, 0.29].map((cz) => (
          <group key={`${cx}:${cz}`} position={[cx, 0, cz]}>
            <Block at={[0, 0.54, 0]} size={[0.04, 0.9, 0.04]} color="#3a4a56" />
            <mesh position-y={0.09} rotation-z={Math.PI / 2}>
              <cylinderGeometry args={[0.09, 0.09, 0.045, 14]} />
              <meshStandardMaterial color="#272b2e" roughness={0.78} />
            </mesh>
          </group>
        )),
      )}
      <mesh position={[-0.28, 1.13, 0]} castShadow>
        <cylinderGeometry args={[0.16, 0.16, 0.3, 18]} />
        <meshStandardMaterial color="#d8d1be" roughness={0.55} />
      </mesh>
      <Block at={[0.25, 1.09, 0]} size={[0.42, 0.24, 0.46]} color="#b4c4cb" />
    </group>
  )
}

function DustMotes({
  at,
  count,
  spread,
  opacity,
  reducedMotion,
}: {
  at: [number, number, number]
  count: number
  spread: [number, number, number]
  opacity: number
  reducedMotion: boolean
}) {
  const sprites = useRef<(Group | null)[]>([])
  const tex = useMemo(() => makeSoftDiscTexture(), [])
  const seeds = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        x: ((i * 37) % 100) / 100 - 0.5,
        y: ((i * 61) % 100) / 100 - 0.5,
        z: ((i * 83) % 100) / 100 - 0.5,
        speed: 0.45 + ((i * 19) % 10) * 0.06,
      })),
    [count],
  )

  useFrame(({ clock }) => {
    if (opacity <= 0.02) return
    const t = clock.elapsedTime
    for (let i = 0; i < count; i++) {
      const node = sprites.current[i]
      if (!node) continue
      const s = seeds[i]
      const driftX = reducedMotion ? 0 : Math.sin(t * s.speed + i) * 0.07
      const driftY = reducedMotion ? 0 : ((t * 0.04 * s.speed + i * 0.17) % 0.24) - 0.12
      node.position.set(s.x * spread[0] + driftX, s.y * spread[1] + driftY, s.z * spread[2])
    }
  })

  if (opacity <= 0.02) return null
  return (
    <group position={at}>
      {seeds.map((s, i) => (
        <group
          key={i}
          ref={(el) => {
            sprites.current[i] = el
          }}
          position={[s.x * spread[0], s.y * spread[1], s.z * spread[2]]}
        >
          <sprite scale={0.036} raycast={() => null}>
            <spriteMaterial map={tex} color="#fff4dc" transparent opacity={opacity * 0.55} depthWrite={false} />
          </sprite>
        </group>
      ))}
    </group>
  )
}

function YardStreetlamp({ night, reducedMotion }: { night: boolean; reducedMotion: boolean }) {
  return (
    <group position={[-6.4, 0, 2.2]} name="Terneuzen yard lamp">
      <Block at={[0, 0.12, 0]} size={[0.32, 0.24, 0.32]} color="#535d64" />
      <mesh position-y={2.1} castShadow>
        <cylinderGeometry args={[0.055, 0.085, 4.0, 12]} />
        <meshStandardMaterial color="#46545f" metalness={0.62} roughness={0.38} />
      </mesh>
      <Block at={[0.35, 4.05, 0]} size={[0.78, 0.08, 0.08]} color="#46545f" />
      <RoundedBox args={[0.45, 0.12, 0.24]} position={[0.72, 4.0, 0]} radius={0.02} smoothness={2}>
        <meshStandardMaterial color="#cfd7dc" metalness={0.35} roughness={0.42} />
      </RoundedBox>
      <mesh position={[0.72, 3.92, 0]}>
        <boxGeometry args={[0.34, 0.03, 0.16]} />
        <meshStandardMaterial color="#fff4da" emissive="#ffe7ba" emissiveIntensity={night ? 2.6 : 0.15} />
      </mesh>
      {night && (
        <>
          <pointLight position={[0.72, 3.7, 0]} intensity={3.8} distance={16} color="#ffe7ba" />
          <DustMotes at={[0.72, 2.5, 0]} count={14} spread={[1.8, 1.9, 1.8]} opacity={0.85} reducedMotion={reducedMotion} />
        </>
      )}
    </group>
  )
}

function SwayingTree({ x, z, index, reducedMotion }: { x: number; z: number; index: number; reducedMotion: boolean }) {
  const canopy = useRef<Group>(null)
  useFrame(({ clock }) => {
    if (!canopy.current || reducedMotion) return
    const t = clock.elapsedTime
    canopy.current.rotation.z = Math.sin(t * 0.8 + index * 1.7) * 0.025
    canopy.current.rotation.x = Math.cos(t * 0.65 + index * 1.1) * 0.018
  })
  return (
    <group position={[x, 0, z]}>
      <Block at={[0, 0.12, 0]} size={[0.42, 0.24, 0.42]} color="#53463b" />
      <Block at={[0, 0.9, 0]} size={[0.26, 1.65, 0.26]} color="#5e4f42" />
      <group ref={canopy} position-y={2.35}>
        <mesh scale={[1.35, 1.55, 1.3]} castShadow>
          <icosahedronGeometry args={[1, 1]} />
          <meshStandardMaterial color={['#526f50', '#637c55', '#47634d'][index % 3]} flatShading roughness={0.95} />
        </mesh>
        <mesh position={[0.25, 0.72, -0.15]} scale={[0.92, 1.05, 0.92]} castShadow>
          <icosahedronGeometry args={[1, 1]} />
          <meshStandardMaterial color={['#5d7a57', '#6f875e', '#4f6d55'][index % 3]} flatShading roughness={0.95} />
        </mesh>
      </group>
    </group>
  )
}

export const CflSite = memo(function CflSite({
  interior,
  night,
  testOutput,
  reducedMotion,
  walk,
}: {
  interior: CflRoom
  night: boolean
  testOutput: number
  reducedMotion: boolean
  walk: (point: CampusPoint) => void
}) {
  const asphalt = useMemo(() => {
    const tex = plasterTexture(31).clone()
    tex.wrapS = tex.wrapT = RepeatWrapping
    tex.repeat.set(10, 8)
    return tex
  }, [])
  const walkway = useMemo(() => concreteFloorTexture(), [])
  const reflections = useMemo(() => {
    const canvas = document.createElement('canvas')
    canvas.width = 256
    canvas.height = 128
    const ctx = canvas.getContext('2d')!
    const grad = ctx.createLinearGradient(0, 0, 0, 128)
    grad.addColorStop(0, '#adc0cc')
    grad.addColorStop(0.46, '#84949c')
    grad.addColorStop(0.62, '#414b51')
    grad.addColorStop(1, '#5d6266')
    ctx.fillStyle = grad
    ctx.fillRect(0, 0, 256, 128)
    ctx.fillStyle = '#eef5f7'
    for (const x of [36, 48, 60, 184, 196]) {
      ctx.fillRect(x, 34, 8, 15)
      ctx.fillRect(x, 52, 8, 14)
    }
    ctx.fillStyle = '#fff5dc'
    ctx.fillRect(102, 22, 52, 8)
    const tex = new CanvasTexture(canvas)
    tex.colorSpace = SRGBColorSpace
    tex.mapping = EquirectangularReflectionMapping
    return tex
  }, [])

  useEffect(
    () => () => {
      asphalt.dispose()
      reflections.dispose()
    },
    [asphalt, reflections],
  )

  return (
    <>
      <color attach="background" args={[night ? '#121b24' : '#b7cad4']} />
      <fog attach="fog" args={[night ? '#121b24' : '#b7cad4', 28, 64]} />
      <Environment map={reflections} environmentIntensity={night ? 0.28 : 0.56} />
      <hemisphereLight
        color={night ? '#9fb5d9' : '#f4f7f8'}
        groundColor={night ? '#3d4149' : '#6c7275'}
        intensity={night ? 0.45 : 1.05}
      />
      <directionalLight
        position={[14, 24, 16]}
        intensity={night ? 0.45 : 1.78}
        color={night ? '#9bb4d1' : '#fff5e6'}
        castShadow={!night}
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-22}
        shadow-camera-right={22}
        shadow-camera-top={18}
        shadow-camera-bottom={-18}
        shadow-normalBias={0.035}
      />
      <mesh
        rotation-x={-Math.PI / 2}
        position={[0, -0.02, 0]}
        receiveShadow
        onClick={(e) => {
          e.stopPropagation()
          walk({ x: e.point.x, z: e.point.z })
        }}
      >
        <planeGeometry args={[52, 42]} />
        <meshStandardMaterial color="#767f84" map={asphalt} bumpMap={asphalt} bumpScale={0.015} roughness={0.94} />
      </mesh>

      {/* Yard concrete walkways with raised curbs */}
      <mesh position={[0, -0.01, 3.6]} receiveShadow>
        <boxGeometry args={[2.5, 0.02, 12.6]} />
        <meshStandardMaterial color="#c9ccc6" map={walkway} bumpMap={walkway} bumpScale={0.008} roughness={0.9} />
      </mesh>
      <mesh position={[0, -0.01, 3.5]} receiveShadow>
        <boxGeometry args={[19.2, 0.02, 2.25]} />
        <meshStandardMaterial color="#c9ccc6" map={walkway} bumpMap={walkway} bumpScale={0.008} roughness={0.9} />
      </mesh>
      {[-1.3, 1.3].map((kx) => (
        <Block key={kx} at={[kx, 0.01, 3.6]} size={[0.1, 0.04, 12.6]} color="#9ea4a2" />
      ))}

      <group position={[-4.2, 0, 9.4]}>
        <Block at={[0, 0.8, 0]} size={[0.12, 1.6, 0.12]} color="#41525f" />
        <FactorySign
          name="PHILIPS TERNEUZEN · HAARMANWEG (RECONSTRUCTION)"
          color="#dde8ee"
          at={[0, 1.5, 0.05]}
          size={[6.5, 0.5]}
        />
      </group>

      {TREES.map(([x, z], i) => (
        <SwayingTree key={`${x}:${z}`} x={x} z={z} index={i} reducedMotion={reducedMotion} />
      ))}

      <YardStreetlamp night={night} reducedMotion={reducedMotion} />
      <MaterialCart />

      {interior === 'testbay' && testOutput > 0.05 && (
        <DustMotes
          at={[-13.5, 1.85, 0.7]}
          count={16}
          spread={[1.4, 1.1, 1.2]}
          opacity={testOutput}
          reducedMotion={reducedMotion}
        />
      )}

      {BUILDING_IDS.map((id) => (
        <TerneuzenBuilding
          key={id}
          id={id}
          open={interior === id}
          night={night}
          reducedMotion={reducedMotion}
          walk={walk}
        />
      ))}
    </>
  )
})
