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
  [-17.5, -11.5],
  [2.5, -10.5],
  [-17.5, 11.5],
  [-16.5, 19.5],
  [2.5, 16.5],
  [11.5, -9.5],
  [34.5, -26.5],
  [34.5, -13.5],
  [34.5, 11.5],
  [34.5, 28.5],
  [41.5, -32],
  [41.5, 32],
  [-42.5, -24],
  [-42.5, 22],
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

function WarehouseRacking({ open, depth, width }: { open: boolean; depth: number; width: number }) {
  const carton = useMemo(() => cartonTexture('PHILIPS SL 18W'), [])
  if (!open) return null
  const xs = width > 18 ? [-8.4, -2.8, 2.8, 8.4] : [-2.4, 2.4]
  return (
    <group position={[0, 0, -depth / 2 + 1.0]}>
      {xs.map((x) => (
        <group key={x} position={[x, 0, 0]}>
          {[-0.95, 0.95].map((px) => (
            <Block key={px} at={[px, 1.45, 0]} size={[0.09, 2.9, 0.65]} color="#495a66" />
          ))}
          {[0.65, 1.5, 2.35].map((y) => (
            <group key={y}>
              <Block at={[0, y, 0]} size={[2.05, 0.06, 0.68]} color="#6f7f8a" />
              <mesh position={[-0.48, y + 0.2, 0]}>
                <boxGeometry args={[0.58, 0.34, 0.46]} />
                <meshStandardMaterial map={carton} bumpMap={carton} bumpScale={0.006} roughness={0.84} />
              </mesh>
              <mesh position={[0.4, y + 0.18, 0]}>
                <boxGeometry args={[0.64, 0.3, 0.44]} />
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
  axis,
  baseY,
  night,
}: {
  width: number
  depth: number
  axis: 'x' | 'z'
  baseY: number
  night: boolean
}) {
  // Orient north-light sawtooth skylights facing true world North (-Z) at consistent ~3.8 m pitch
  const span = axis === 'x' ? width - 0.8 : depth - 0.8
  const length = axis === 'x' ? depth - 0.7 : width - 0.7
  const bays = Math.max(3, Math.round(span / 3.8))
  const bayW = span / bays
  return (
    <group position={[0, baseY, 0]} rotation-y={axis === 'z' ? Math.PI / 2 : 0}>
      {Array.from({ length: bays }, (_, i) => {
        const bx = -span / 2 + (i + 0.5) * bayW
        return (
          <group key={i} position={[bx, 0, 0]}>
            <mesh position={[-bayW * 0.1, 0.58, 0]} rotation-z={0.34} castShadow receiveShadow>
              <boxGeometry args={[bayW * 0.92, 0.14, length]} />
              <meshStandardMaterial color="#465560" roughness={0.78} metalness={0.22} />
            </mesh>
            <mesh position={[bayW * 0.34, 0.55, 0]} rotation-z={-0.18}>
              <boxGeometry args={[0.08, 1.12, length - 0.16]} />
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

function HallAuxProps({ id, open, width }: { id: CflBuilding; open: boolean; width: number }) {
  if (!open) return null
  if (id === 'hall') {
    return (
      <group>
        {/* Background production line benches at the wide outer ends of the 44 m hall */}
        {[-17.2, 13.5].map((bx) => (
          <group key={bx} position={[bx, 0, -4.1]}>
            <Block at={[0, 0.42, 0]} size={[6.4, 0.84, 1.4]} color="#536572" />
            <Block at={[0, 0.88, 0]} size={[6.6, 0.08, 1.5]} color="#d8dbd7" />
          </group>
        ))}
      </group>
    )
  }
  if (id === 'testbay') {
    return (
      <group>
        {[-12.5, 11.5].map((bx) => (
          <group key={bx} position={[bx, 0, -4.1]}>
            <Block at={[0, 0.9, 0]} size={[4.2, 1.8, 0.7]} color="#4a5c68" />
          </group>
        ))}
      </group>
    )
  }
  return <WarehouseRacking open={open} depth={16} width={width} />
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
  const wallH = isWarehouse ? 6.2 : 4.7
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
  const frontWinCount = w >= 30 ? 3 : 2
  const frontWinSpan = (w - 6.8) / (frontWinCount * 2)
  const fixtureCount = Math.max(2, Math.round(w / 9))
  const fixtureXs = Array.from({ length: fixtureCount }, (_, i) =>
    ((i + 0.5) / fixtureCount - 0.5) * (w - 5),
  )

  return (
    <group position={[x, 0, z]} rotation-y={(turn * Math.PI) / 2}>
      <mesh position={[0, -0.07, 0]} receiveShadow>
        <boxGeometry args={[w, 0.14, d]} />
        <meshStandardMaterial color={FLOOR} map={floorTex} bumpMap={floorTex} bumpScale={0.01} roughness={0.88} />
      </mesh>
      <Block at={[0, -0.02, d / 2 + 0.85]} size={[isWarehouse ? 6.4 : 4.2, 0.08, 1.8]} color="#c4c7c2" />
      {open && (
        <>
          <Block at={[0, 0.004, 0]} size={[w - 1.2, 0.008, d - 1.2]} color="#919897" />
          <InteriorConduit width={w} depth={d} />
        </>
      )}
      {[-1, 1].map((side) => (
        <group key={side}>
          {wall([side * (w / 2 - 0.12), open ? 0.46 : wallH / 2, 0], [0.24, open ? 0.92 : wallH, d])}
          {wall(
            [side * (w / 4 + 0.54), open ? 0.25 : wallH / 2, d / 2 - 0.12],
            [w / 2 - 1.08, open ? 0.5 : wallH, 0.24],
          )}
          {!open &&
            !isWarehouse &&
            Array.from({ length: frontWinCount }, (_, wi) => (
              <FactoryWindow
                key={wi}
                x={side * (3.2 + (wi + 0.5) * frontWinSpan)}
                z={d / 2 + 0.02}
                y={2.75}
                width={Math.min(5.2, frontWinSpan * 0.82)}
                height={1.36}
                panes={5}
              />
            ))}
          {!open && !isWarehouse && (
            <group rotation-y={(side * Math.PI) / 2}>
              {[-d * 0.24, d * 0.24].map((wz) => (
                <FactoryWindow key={wz} x={wz} z={w / 2 - 0.02} y={2.75} width={d * 0.4} height={1.3} panes={4} />
              ))}
            </group>
          )}
          {!open && <Block at={[side * (w / 2 - 0.05), wallH / 2, d / 2 - 0.05]} size={[0.3, wallH, 0.3]} color={STEEL} />}
        </group>
      ))}
      {wall([0, wallH / 2, -d / 2 + 0.12], [w, wallH, 0.24])}
      {!open && isWarehouse && <Block at={[0, 0.65, d / 2 + 0.03]} size={[w - 0.2, 1.3, 0.24]} color={SLATE} />}

      {open && (
        <group position={[0, wallH - 0.45, 0]}>
          {fixtureXs.map((fx) => (
            <OverheadStripFixture key={fx} at={[fx, 0, -0.4]} lit={open || night} reducedMotion={reducedMotion} />
          ))}
        </group>
      )}
      <HallAuxProps id={id} open={open} width={w} />

      {!open && (
        <>
          {wall([0, (wallH + 2.45) / 2, d / 2 - 0.12], [2.2, wallH - 2.45, 0.24])}
          {/* White concrete roof fascia typical of Dutch Philips industrial blocks */}
          <Block at={[0, wallH + 0.1, 0]} size={[w + 0.48, 0.26, d + 0.42]} color={FASCIA} />
          <Block at={[0, wallH + 0.25, 0]} size={[w + 0.16, 0.08, d + 0.12]} color={SLATE} />
          {isWarehouse ? (
            <>
              {/* Auxiliary freight loading bays flanking main dispatch dock */}
              {[-7.2, 7.2].map((dx) => (
                <group key={dx} position={[dx, 0, d / 2 + 0.04]}>
                  <Block at={[0, 1.6, 0]} size={[3.6, 3.2, 0.16]} color="#53626d" />
                  <Block at={[0, 3.32, 0.45]} size={[4.2, 0.14, 1.0]} color={STEEL} />
                  {[-1.5, 1.5].map((bx) => (
                    <Block key={bx} at={[bx, 0.65, 0.12]} size={[0.26, 0.85, 0.2]} color="#23292e" />
                  ))}
                </group>
              ))}
              {[-1.65, 1.65].map((bx) => (
                <group key={bx}>
                  <Block at={[bx * 0.85, 0.65, d / 2 + 0.14]} size={[0.28, 0.8, 0.2]} color="#23292e" />
                  <mesh position={[bx, 0.46, d / 2 + 0.95]} castShadow>
                    <cylinderGeometry args={[0.085, 0.085, 0.92, 12]} />
                    <meshStandardMaterial color="#d49b39" roughness={0.45} metalness={0.3} />
                  </mesh>
                </group>
              ))}
              <Block at={[0, 3.0, d / 2 + 0.1]} size={[2.5, 0.65, 0.16]} color="#7f8f99" />
              <Block at={[0, 3.38, d / 2 + 0.5]} size={[4.2, 0.14, 1.05]} color={STEEL} />
              {/* Ribbed portal roof monitor & skylight rows */}
              <Block at={[0, wallH + 0.42, 0]} size={[w - 1.2, 0.28, d * 0.46]} color="#4a5a66" />
              {[-6.5, 0, 6.5].map((rx) => (
                <group key={rx}>
                  <Block at={[rx, wallH + 0.34, -d * 0.25]} size={[4.2, 0.1, 1.9]} color="#b4c8d1" />
                  <RoofVentilator at={[rx, wallH + 0.56, 0]} reducedMotion={reducedMotion} />
                </group>
              ))}
            </>
          ) : (
            <SawtoothBay width={w} depth={d} axis={turn === 0 ? 'z' : 'x'} baseY={wallH + 0.28} night={night} />
          )}
          {id === 'hall' && <RoofVentilator at={[-8.5, wallH + 0.28, 3.2]} reducedMotion={reducedMotion} />}
        </>
      )}

      <group onClick={transition}>
        {!open && (
          <>
            {[-1, 1].map((side) => (
              <Block key={side} at={[side * 1.18, 1.32, d / 2 + 0.06]} size={[0.22, 2.64, 0.26]} color={STEEL} />
            ))}
            <Block at={[0, 2.66, d / 2 + 0.48]} size={[3.1, 0.16, 1.05]} color={STEEL} />
            <FactorySign name={sign} color="#dde8ee" at={[0, isWarehouse ? 4.35 : 3.45, d / 2 + 0.1]} size={[6.4, 0.62]} />
          </>
        )}
        <mesh position={[0, 1.18, d / 2 + 0.14]}>
          <boxGeometry args={[2.25, 2.36, 0.1]} />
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
    <group position={[4.5, 0, 13.5]} name="Terneuzen yard lamp">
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
  const cladding = useMemo(() => corrugatedCladdingTexture(), [])
  const walkway = useMemo(() => concreteFloorTexture(), [])
  const office = CFL_ANNEXES.office
  const gate = CFL_ANNEXES.gatehouse
  const link = CFL_ANNEXES.connector
  const sawWings = [CFL_ANNEXES.crossWest, CFL_ANNEXES.crossEast, CFL_ANNEXES.southWest, CFL_ANNEXES.southEast]
  const openHall = interior === 'hall'
  const openBay = interior === 'testbay'

  return (
    <group>
      {/* Mr. F.J. Haarmanweg dual industrial avenue + red cycle path (East) and Gerard Philipsweg (West) */}
      <Block at={[47.2, -0.014, 0]} size={[6.4, 0.018, 96]} color="#4c545a" />
      <Block at={[42.6, -0.012, 0]} size={[1.5, 0.018, 96]} color="#91574e" />
      {[-36, -28, -20, -12, -4, 4, 12, 20, 28, 36].map((dz) => (
        <Block key={dz} at={[47.2, -0.002, dz]} size={[0.18, 0.008, 3.2]} color="#e3e7e4" />
      ))}
      <Block at={[-38.5, -0.014, 0]} size={[4.8, 0.018, 96]} color="#576066" />

      {/* Western canal-side industrial halls (Gerard Philipsweg 5) & Gent-Terneuzen Canal water horizon */}
      <mesh position={[-50.5, 2.7, -8]} castShadow receiveShadow>
        <boxGeometry args={[12, 5.4, 28]} />
        <meshStandardMaterial color="#8f9ca6" map={cladding} roughness={0.78} metalness={0.2} />
      </mesh>
      <Block at={[-50.5, 5.5, -8]} size={[12.4, 0.25, 28.4]} color={FASCIA} />
      <mesh position={[-67, -0.018, 0]} receiveShadow>
        <boxGeometry args={[14, 0.02, 118]} />
        <meshStandardMaterial color="#496879" roughness={0.28} metalness={0.25} />
      </mesh>
      <Block at={[-59, 0.35, 0]} size={[2.6, 0.7, 118]} color="#6f7a5e" />

      {/* Twin Binnentuin landscaped inner courtyards */}
      {[
        { z: -10, d: 11 },
        { z: 14.5, d: 17.5 },
      ].map((yard, idx) => (
        <mesh key={idx} position={[-7.5, -0.012, yard.z]} receiveShadow>
          <boxGeometry args={[26.5, 0.016, yard.d]} />
          <meshStandardMaterial color="#67815d" roughness={0.96} envMapIntensity={0.08} />
        </mesh>
      ))}

      {/* Concrete courtyard promenades & cross-campus freight approaches */}
      <mesh position={[-7, -0.006, 6.2]} receiveShadow>
        <boxGeometry args={[3.2, 0.016, 48]} />
        <meshStandardMaterial color="#c9ccc6" map={walkway} bumpMap={walkway} bumpScale={0.008} roughness={0.9} />
      </mesh>
      <mesh position={[-11.5, -0.006, 4.5]} receiveShadow>
        <boxGeometry args={[18.5, 0.016, 2.8]} />
        <meshStandardMaterial color="#c9ccc6" map={walkway} bumpMap={walkway} bumpScale={0.008} roughness={0.9} />
      </mesh>
      <mesh position={[9.5, -0.006, 23]} receiveShadow>
        <boxGeometry args={[35, 0.016, 3.4]} />
        <meshStandardMaterial color="#c9ccc6" map={walkway} bumpMap={walkway} bumpScale={0.008} roughness={0.9} />
      </mesh>
      <mesh position={[12.5, -0.006, -15]} receiveShadow>
        <boxGeometry args={[52, 0.016, 3.2]} />
        <meshStandardMaterial color="#c9ccc6" map={walkway} bumpMap={walkway} bumpScale={0.008} roughness={0.9} />
      </mesh>
      {/* Haarmanweg Grand Entrance Boulevard & Forecourt Apron */}
      <Block at={[26.5, -0.01, -1.5]} size={[34, 0.015, 7.5]} color="#656d72" />

      {/* Connected Twin-Courtyard Sawtooth Wings (Cross-Wing & Gerard Philipsweg 1 South Wing) */}
      {sawWings.map((wing, idx) => (
        <group key={idx} position={[wing.x, 0, wing.z]}>
          <mesh position={[0, 2.25, 0]} castShadow receiveShadow>
            <boxGeometry args={[wing.width, 4.5, wing.depth]} />
            <meshStandardMaterial color="#c5afa0" map={brick} bumpMap={brick} bumpScale={0.016} roughness={0.86} />
          </mesh>
          <Block at={[0, 4.6, 0]} size={[wing.width + 0.36, 0.24, wing.depth + 0.34]} color={FASCIA} />
          <FactoryWindow x={0} z={wing.depth / 2 + 0.02} y={2.55} width={wing.width * 0.62} height={1.22} panes={5} />
          <FactoryWindow x={0} z={-wing.depth / 2 - 0.02} y={2.55} width={wing.width * 0.62} height={1.22} panes={5} />
          <SawtoothBay width={wing.width} depth={wing.depth} axis="z" baseY={4.72} night={night} />
        </group>
      ))}
      {/* Elevated Cross-Wing Skybridge linking crossWest & crossEast above the central N-S promenade */}
      <mesh position={[-7, 4.05, -1.75]} castShadow receiveShadow>
        <boxGeometry args={[7.4, 1.55, 3.4]} />
        <meshStandardMaterial color="#75848e" roughness={0.72} metalness={0.2} />
      </mesh>
      <Block at={[-7, 4.88, -1.75]} size={[7.6, 0.2, 3.7]} color={FASCIA} />

      {/* West Spine Verbindingsgang & insulated overhead process pipes joining Hall 1 (1964) & Hall 3 (1971) */}
      <mesh position={[link.x, openHall || openBay ? 0.55 : 2.1, link.z]} castShadow receiveShadow>
        <boxGeometry args={[link.width, openHall || openBay ? 1.1 : 4.2, link.depth]} />
        <meshStandardMaterial color="#c5afa0" map={brick} bumpMap={brick} bumpScale={0.015} roughness={0.86} />
      </mesh>
      {!openHall && !openBay && (
        <>
          <Block at={[link.x, 4.28, link.z]} size={[link.width + 0.2, 0.22, link.depth + 0.2]} color={FASCIA} />
          {[-0.45, 0.45].map((pz) => (
            <mesh key={pz} position={[link.x + 1.8, 4.7, link.z + pz]} castShadow>
              <cylinderGeometry args={[0.18, 0.18, 3.4, 12]} />
              <meshStandardMaterial color="#9aa6ad" metalness={0.45} roughness={0.42} />
            </mesh>
          ))}
        </>
      )}

      {/* Glazed corridor linking Hall 1 to 1976 Reception Wing */}
      <Block at={[11.5, 2.0, -22]} size={[3.6, 4.0, 3.2]} color={STEEL} />
      <Block at={[11.5, 4.1, -22]} size={[3.8, 0.22, 3.4]} color={FASCIA} />

      {/* 1976 Philips Office & Canteen Pavilion (Haarmanweg 25 · pand 16370) */}
      <group position={[office.x, 0, office.z]}>
        <mesh position={[0, 3.1, 0]} castShadow receiveShadow>
          <boxGeometry args={[office.width, 6.2, office.depth]} />
          <meshStandardMaterial color="#b9a596" map={brick} bumpMap={brick} bumpScale={0.016} roughness={0.85} />
        </mesh>
        <Block at={[0, 6.32, 0]} size={[office.width + 0.45, 0.28, office.depth + 0.45]} color={FASCIA} />
        {[1.85, 4.45].map((ry) => (
          <group key={ry}>
            <FactoryWindow x={0} z={office.depth / 2 + 0.02} y={ry} width={office.width - 1.4} height={1.28} panes={8} />
            <group rotation-y={Math.PI / 2}>
              <FactoryWindow x={0} z={office.width / 2 + 0.02} y={ry} width={office.depth - 1.4} height={1.28} panes={6} />
            </group>
          </group>
        ))}
        <FactorySign name="PHILIPS NEDERLAND · HAARMANWEG 25" color="#dde8ee" at={[0, 6.9, office.depth / 2 + 0.1]} size={[8.2, 0.65]} />
      </group>

      {/* 1964 Portiersloge / Gatehouse & entrance boom barrier (pand 16146) */}
      <group position={[gate.x, 0, gate.z]}>
        <mesh position={[0, 1.45, 0]} castShadow receiveShadow>
          <boxGeometry args={[gate.width, 2.9, gate.depth]} />
          <meshStandardMaterial color="#bfa998" map={brick} bumpMap={brick} bumpScale={0.015} roughness={0.86} />
        </mesh>
        <Block at={[0, 3.0, 0]} size={[gate.width + 0.9, 0.22, gate.depth + 0.9]} color={FASCIA} />
        <FactoryWindow x={0} z={gate.depth / 2 + 0.02} y={1.65} width={gate.width - 0.65} height={1.15} panes={4} />
        <Block at={[0, 0.65, gate.depth / 2 + 0.55]} size={[0.24, 1.3, 0.24]} color={STEEL} />
        <Block at={[1.8, 1.08, gate.depth / 2 + 0.55]} size={[3.6, 0.1, 0.1]} color={night ? '#d8dee2' : '#d24d43'} />
      </group>

      <group position={[2.4, 0, 19.5]}>
        <Block at={[0, 0.78, 0]} size={[0.1, 1.56, 0.1]} color="#41525f" />
        <FactorySign
          name="PHILIPS TERNEUZEN · HAARMANWEG 25"
          color="#dde8ee"
          at={[0, 1.48, 0.05]}
          size={[5.0, 0.44]}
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
      <fog attach="fog" args={[night ? '#121b24' : '#b7cad4', 70, 165]} />
      <Environment map={reflections} environmentIntensity={night ? 0.28 : 0.56} />
      <hemisphereLight
        color={night ? '#9fb5d9' : '#f4f7f8'}
        groundColor={night ? '#3d4149' : '#6c7275'}
        intensity={night ? 0.45 : 1.05}
      />
      <directionalLight
        position={[30, 48, 34]}
        intensity={night ? 0.45 : 1.78}
        color={night ? '#9bb4d1' : '#fff5e6'}
        castShadow={!night}
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-58}
        shadow-camera-right={58}
        shadow-camera-top={48}
        shadow-camera-bottom={-48}
        shadow-normalBias={0.04}
      />
      <mesh
        rotation-x={-Math.PI / 2}
        position={[2, -0.02, 0]}
        receiveShadow
        onClick={(e) => {
          e.stopPropagation()
          walk({ x: e.point.x, z: e.point.z })
        }}
      >
        <planeGeometry args={[140, 118]} />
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
