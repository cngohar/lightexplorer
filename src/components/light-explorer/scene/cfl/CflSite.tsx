import { memo, useEffect, useMemo, useRef } from 'react'
import { Environment, RoundedBox } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import {
  CanvasTexture,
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
  CFL_ANNEXES,
  CFL_BENCHES,
  CFL_BUILDINGS,
  CFL_CART_SPOT,
  cflDoor,
  type CflBuilding,
  type CflRoom,
} from './cfl-layout'

const STEEL = '#455460'
const CLADDING = '#98a6b0'
const SLATE = '#374550'
const FASCIA = '#dde1de'
const FLOOR = '#9fa6a5'
const TREES: [number, number][] = [
  [-2.6, 4.8],
  [2.2, -1.6],
  [-19.2, -11.2],
  [-19.2, 10.2],
  [16.6, -12.6],
  [16.6, 1.2],
]

function FactoryWindow({
  x,
  z,
  y = 2.25,
  width = 3.2,
  height = 1.18,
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
      <Block at={[0, 0, 0]} size={[width, height, 0.08]} color={STEEL} />
      <mesh position-z={0.042}>
        <planeGeometry args={[width - 0.14, height - 0.14]} />
        <meshPhysicalMaterial color="#7e9dad" roughness={0.18} clearcoat={0.7} transparent opacity={0.48} />
      </mesh>
      {Array.from({ length: panes - 1 }, (_, i) => ((i + 1) / panes - 0.5) * (width - 0.16)).map((mx) => (
        <Block key={mx} at={[mx, 0, 0.05]} size={[0.035, height - 0.12, 0.02]} color="#dce2e0" />
      ))}
      <Block at={[0, 0, 0.05]} size={[width - 0.12, 0.035, 0.02]} color="#dce2e0" />
      <Block at={[0, -height / 2 - 0.03, 0.03]} size={[width + 0.06, 0.06, 0.1]} color="#6f7a82" />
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

function WarehouseRacking({ open, depth }: { open: boolean; depth: number }) {
  const carton = useMemo(() => cartonTexture('PHILIPS SL 18W'), [])
  if (!open) return null
  return (
    <group position={[0, 0, -depth / 2 + 0.85]}>
      {[-2.4, 2.4].map((x) => (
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

function SawtoothBay({
  width,
  depth,
  bays,
  axis,
  baseY,
  night,
}: {
  width: number
  depth: number
  bays: number
  axis: 'x' | 'z'
  baseY: number
  night: boolean
}) {
  // Orient clerestory glazing facing true world North (-Z) on both Hall 1 (turn=0) and Hall 3 (turn=1)
  const span = axis === 'x' ? width - 0.6 : depth - 0.6
  const length = axis === 'x' ? depth - 0.55 : width - 0.55
  const bayW = span / bays
  return (
    <group position={[0, baseY, 0]} rotation-y={axis === 'z' ? Math.PI / 2 : 0}>
      {Array.from({ length: bays }, (_, i) => {
        const bx = -span / 2 + (i + 0.5) * bayW
        return (
          <group key={i} position={[bx, 0, 0]}>
            <mesh position={[-bayW * 0.1, 0.46, 0]} rotation-z={0.34} castShadow receiveShadow>
              <boxGeometry args={[bayW * 0.92, 0.12, length]} />
              <meshStandardMaterial color="#465560" roughness={0.78} metalness={0.22} />
            </mesh>
            <mesh position={[bayW * 0.34, 0.44, 0]} rotation-z={-0.18}>
              <boxGeometry args={[0.07, 0.92, length - 0.12]} />
              <meshPhysicalMaterial
                color="#cde0e8"
                transparent
                opacity={0.58}
                emissive="#fff4da"
                emissiveIntensity={night ? 0.65 : 0.14}
              />
            </mesh>
          </group>
        )
      })}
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
  const wallH = isWarehouse ? 4.85 : 4.05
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
        color={isWarehouse ? CLADDING : '#c9b3a1'}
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
      <Block at={[0, -0.02, d / 2 + 0.65]} size={[isWarehouse ? 4.2 : 3.2, 0.08, 1.45]} color="#c4c7c2" />
      {open && (
        <>
          <Block at={[0, 0.004, 0]} size={[w - 1.1, 0.008, d - 1.1]} color="#919897" />
          <InteriorConduit width={w} depth={d} />
        </>
      )}
      {[-1, 1].map((side) => (
        <group key={side}>
          {wall([side * (w / 2 - 0.1), open ? 0.46 : wallH / 2, 0], [0.2, open ? 0.92 : wallH, d])}
          {wall(
            [side * (w / 4 + 0.54), open ? 0.25 : wallH / 2, d / 2 - 0.1],
            [w / 2 - 1.08, open ? 0.5 : wallH, 0.2],
          )}
          {!open && !isWarehouse && (
            <FactoryWindow
              x={side * w * 0.28}
              z={d / 2 + 0.02}
              y={2.45}
              width={Math.min(3.8, w * 0.34)}
              height={1.16}
              panes={w > 14 ? 5 : 4}
            />
          )}
          {!open && !isWarehouse && (
            <group rotation-y={(side * Math.PI) / 2}>
              <FactoryWindow x={0} z={w / 2 - 0.02} y={2.45} width={d - 1.9} height={1.1} panes={5} />
            </group>
          )}
          {!open && <Block at={[side * (w / 2 - 0.04), wallH / 2, d / 2 - 0.04]} size={[0.26, wallH, 0.26]} color={STEEL} />}
        </group>
      ))}
      {wall([0, wallH / 2, -d / 2 + 0.1], [w, wallH, 0.2])}
      {!open && isWarehouse && <Block at={[0, 0.55, d / 2 + 0.03]} size={[w - 0.2, 1.1, 0.22]} color={SLATE} />}

      {open && (
        <group position={[0, wallH - 0.3, 0]}>
          {[-w * 0.25, w * 0.25].map((fx) => (
            <OverheadStripFixture key={fx} at={[fx, 0, -0.4]} lit={open || night} reducedMotion={reducedMotion} />
          ))}
        </group>
      )}
      {id === 'warehouse' && <WarehouseRacking open={open} depth={d} />}

      {!open && (
        <>
          {wall([0, (wallH + 2.45) / 2, d / 2 - 0.1], [2.18, wallH - 2.45, 0.2])}
          {/* White concrete roof fascia typical of Dutch Philips industrial blocks */}
          <Block at={[0, wallH + 0.08, 0]} size={[w + 0.36, 0.22, d + 0.32]} color={FASCIA} />
          <Block at={[0, wallH + 0.2, 0]} size={[w + 0.12, 0.06, d + 0.08]} color={SLATE} />
          {isWarehouse ? (
            <>
              {/* Truck dock bumpers, freight apron bollards & overhead sectional shutter frame */}
              {[-1.55, 1.55].map((bx) => (
                <group key={bx}>
                  <Block at={[bx * 0.85, 0.55, d / 2 + 0.12]} size={[0.24, 0.68, 0.18]} color="#23292e" />
                  <mesh position={[bx, 0.44, d / 2 + 0.85]} castShadow>
                    <cylinderGeometry args={[0.075, 0.075, 0.88, 12]} />
                    <meshStandardMaterial color="#d49b39" roughness={0.45} metalness={0.3} />
                  </mesh>
                </group>
              ))}
              <Block at={[0, 2.75, d / 2 + 0.09]} size={[2.35, 0.55, 0.14]} color="#7f8f99" />
              <Block at={[0, 3.05, d / 2 + 0.42]} size={[3.6, 0.12, 0.9]} color={STEEL} />
              {/* Shallow ribbed portal roof monitor & skylight strips */}
              <Block at={[0, wallH + 0.32, 0]} size={[w - 0.6, 0.2, d * 0.45]} color="#4a5a66" />
              {[-2.4, 2.4].map((rx) => (
                <group key={rx}>
                  <Block at={[rx, wallH + 0.28, -d * 0.22]} size={[2.2, 0.08, 1.3]} color="#b4c8d1" />
                  <RoofVentilator at={[rx, wallH + 0.42, 0]} reducedMotion={reducedMotion} />
                </group>
              ))}
            </>
          ) : (
            <SawtoothBay
              width={w}
              depth={d}
              bays={3}
              axis={turn === 0 ? 'z' : 'x'}
              baseY={wallH + 0.22}
              night={night}
            />
          )}
          {id === 'hall' && <RoofVentilator at={[-3.2, wallH + 0.22, 1.8]} reducedMotion={reducedMotion} />}
        </>
      )}

      <group onClick={transition}>
        {!open && (
          <>
            {[-1, 1].map((side) => (
              <Block key={side} at={[side * 1.14, 1.27, d / 2 + 0.06]} size={[0.2, 2.54, 0.24]} color={STEEL} />
            ))}
            <Block at={[0, 2.56, d / 2 + 0.42]} size={[2.75, 0.14, 0.92]} color={STEEL} />
            <FactorySign name={sign} color="#dde8ee" at={[0, isWarehouse ? 3.55 : 3.06, d / 2 + 0.08]} size={[5.1, 0.5]} />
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
    <group position={[2.8, 0, 6.8]} name="Terneuzen yard lamp">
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

function TerneuzenContext({ night, interior }: { night: boolean; interior: CflRoom }) {
  const brick = useMemo(() => terneuzenBrickTexture(), [])
  const walkway = useMemo(() => concreteFloorTexture(), [])
  const office = CFL_ANNEXES.office
  const gate = CFL_ANNEXES.gatehouse
  const link = CFL_ANNEXES.connector
  const openHall = interior === 'hall'
  const openBay = interior === 'testbay'

  return (
    <group>
      {/* Mr. F.J. Haarmanweg (East) + Gerard Philipsweg (West) & red Dutch cycle path */}
      <Block at={[19.6, -0.014, 0]} size={[3.6, 0.018, 34]} color="#4d555b" />
      <Block at={[17.4, -0.012, 0]} size={[0.9, 0.018, 34]} color="#91574e" />
      {[-12, -8, -4, 0, 4, 8, 12].map((dz) => (
        <Block key={dz} at={[19.6, -0.002, dz]} size={[0.12, 0.008, 1.7]} color="#e3e7e4" />
      ))}
      <Block at={[-19.2, -0.014, 0]} size={[2.8, 0.018, 34]} color="#5b6369" />

      {/* Central Binnentuin lawn parterres + tiled courtyard paths */}
      <mesh position={[-2.2, -0.012, 2.2]} receiveShadow>
        <boxGeometry args={[10.8, 0.016, 11.4]} />
        <meshStandardMaterial color="#67815d" roughness={0.96} />
      </mesh>
      {/* Paved courtyard promenade connecting Hall 1 door (-5.5,-3.85), Test Bay (-7.65,2.8), Warehouse (10,8.65), and CFL_START (0.5,9.6) */}
      <mesh position={[-5.5, -0.006, 2.6]} receiveShadow>
        <boxGeometry args={[2.3, 0.016, 14]} />
        <meshStandardMaterial color="#c9ccc6" map={walkway} bumpMap={walkway} bumpScale={0.008} roughness={0.9} />
      </mesh>
      <mesh position={[1.4, -0.006, 2.8]} receiveShadow>
        <boxGeometry args={[16.2, 0.016, 2.2]} />
        <meshStandardMaterial color="#c9ccc6" map={walkway} bumpMap={walkway} bumpScale={0.008} roughness={0.9} />
      </mesh>
      <mesh position={[5.6, -0.006, 9.6]} receiveShadow>
        <boxGeometry args={[14.5, 0.016, 2.3]} />
        <meshStandardMaterial color="#c9ccc6" map={walkway} bumpMap={walkway} bumpScale={0.008} roughness={0.9} />
      </mesh>
      {/* Haarmanweg entry drive leading in from gatehouse */}
      <Block at={[15.6, -0.01, 9.5]} size={[5.4, 0.015, 2.8]} color="#687075" />

      {/* Low Gerard Philipsweg 1 south garden plinth marking south Binnentuin enclosure without camera occlusion */}
      <Block at={[-10.2, 0.28, 11.6]} size={[11.6, 0.56, 0.42]} color="#9d8374" />
      <Block at={[-10.2, 0.62, 11.6]} size={[11.8, 0.14, 0.54]} color={FASCIA} />

      {/* West Spine Verbindingsgang & elevated utility pipe-bridge joining Hall 1 (1964) & Hall 3 (1971) */}
      <mesh position={[link.x, openHall || openBay ? 0.55 : 1.7, link.z]} castShadow receiveShadow>
        <boxGeometry args={[link.width, openHall || openBay ? 1.1 : 3.4, link.depth]} />
        <meshStandardMaterial color="#c5afa0" map={brick} bumpMap={brick} bumpScale={0.015} roughness={0.86} />
      </mesh>
      {!openHall && !openBay && (
        <>
          <Block at={[link.x, 3.48, link.z]} size={[link.width + 0.1, 0.18, link.depth + 0.18]} color={FASCIA} />
          {[-0.35, 0.35].map((pz) => (
            <mesh key={pz} position={[link.x + 1.1, 3.88, link.z + pz]} castShadow>
              <cylinderGeometry args={[0.14, 0.14, 2.6, 12]} />
              <meshStandardMaterial color="#9aa6ad" metalness={0.45} roughness={0.42} />
            </mesh>
          ))}
        </>
      )}

      {/* Glazed corridor linking Hall 1 to 1976 Reception Wing */}
      <Block at={[4.55, 1.5, -8.8]} size={[2.2, 3, 2.2]} color={STEEL} />
      <Block at={[4.55, 3.1, -8.8]} size={[2.3, 0.18, 2.4]} color={FASCIA} />

      {/* 1976 Philips Office & Canteen Pavilion (Haarmanweg 25 · pand 16370) */}
      <group position={[office.x, 0, office.z]}>
        <mesh position={[0, 2.45, 0]} castShadow receiveShadow>
          <boxGeometry args={[office.width, 4.9, office.depth]} />
          <meshStandardMaterial color="#b9a596" map={brick} bumpMap={brick} bumpScale={0.016} roughness={0.85} />
        </mesh>
        <Block at={[0, 4.98, 0]} size={[office.width + 0.32, 0.24, office.depth + 0.32]} color={FASCIA} />
        {[1.55, 3.55].map((ry) => (
          <group key={ry}>
            <FactoryWindow x={0} z={office.depth / 2 + 0.02} y={ry} width={office.width - 0.8} height={1.05} panes={6} />
            <group rotation-y={Math.PI / 2}>
              <FactoryWindow x={0} z={office.width / 2 + 0.02} y={ry} width={office.depth - 0.8} height={1.05} panes={5} />
            </group>
          </group>
        ))}
        <FactorySign name="PHILIPS NEDERLAND · HAARMANWEG 25" color="#dde8ee" at={[0, 5.4, office.depth / 2 + 0.08]} size={[5.4, 0.46]} />
      </group>

      {/* 1964 Portiersloge / Gatehouse & entrance barrier (pand 16146) */}
      <group position={[gate.x, 0, gate.z]}>
        <mesh position={[0, 1.25, 0]} castShadow receiveShadow>
          <boxGeometry args={[gate.width, 2.5, gate.depth]} />
          <meshStandardMaterial color="#bfa998" map={brick} bumpMap={brick} bumpScale={0.015} roughness={0.86} />
        </mesh>
        <Block at={[0, 2.6, 0]} size={[gate.width + 0.65, 0.18, gate.depth + 0.65]} color={FASCIA} />
        <FactoryWindow x={0} z={gate.depth / 2 + 0.02} y={1.45} width={gate.width - 0.45} height={1.0} panes={3} />
        {/* Counterweighted red/white Haarmanweg barrier arm */}
        <Block at={[-0.2, 0.55, gate.depth / 2 + 0.4]} size={[0.18, 1.1, 0.18]} color={STEEL} />
        <Block at={[0.85, 0.92, gate.depth / 2 + 0.4]} size={[2.2, 0.08, 0.08]} color={night ? '#d8dee2' : '#d24d43'} />
      </group>

      <group position={[-2.2, 0, 7.6]}>
        <Block at={[0, 0.72, 0]} size={[0.1, 1.44, 0.1]} color="#41525f" />
        <FactorySign
          name="PHILIPS TERNEUZEN · HAARMANWEG 25"
          color="#dde8ee"
          at={[0, 1.38, 0.05]}
          size={[4.8, 0.44]}
        />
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
    const tex = concreteFloorTexture().clone()
    tex.wrapS = tex.wrapT = RepeatWrapping
    tex.repeat.set(9, 7)
    return tex
  }, [])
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
        position={[0.5, -0.02, -0.5]}
        receiveShadow
        onClick={(e) => {
          e.stopPropagation()
          walk({ x: e.point.x, z: e.point.z })
        }}
      >
        <planeGeometry args={[56, 44]} />
        <meshStandardMaterial color="#767f84" map={asphalt} bumpMap={asphalt} bumpScale={0.015} roughness={0.94} />
      </mesh>

      <TerneuzenContext night={night} interior={interior} />

      {TREES.map(([x, z], i) => (
        <SwayingTree key={`${x}:${z}`} x={x} z={z} index={i} reducedMotion={reducedMotion} />
      ))}

      <YardStreetlamp night={night} reducedMotion={reducedMotion} />
      <MaterialCart />

      {interior === 'testbay' && testOutput > 0.05 && (
        <DustMotes
          at={[CFL_BENCHES.test.x + 1.2, 1.85, CFL_BENCHES.test.z]}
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
