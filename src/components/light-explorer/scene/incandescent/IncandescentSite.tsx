import { memo, useEffect, useMemo } from 'react'
import { Environment, RoundedBox } from '@react-three/drei'
import { CanvasTexture, EquirectangularReflectionMapping, RepeatWrapping, SRGBColorSpace } from 'three'
import type { CampusPoint } from '../campus/campus-position'
import { FactorySign } from '../edison/FactoryProps'
import { concreteFloorTexture, terneuzenBrickTexture } from '../cfl/cfl-textures'
import { steelTexture } from '../tungsten/period-textures'
import { Block } from '../WorkshopAvatar'
import {
  BUILDING_IDS,
  INC_ANNEXES,
  INC_BUILDINGS,
  INC_POOL,
  incDoor,
  type IncBuilding,
  type IncRoom,
} from './incandescent-layout'

const BRICK = '#8a4f40'
const NELA_BRICK = '#965442'
const STEEL = '#3a4a50'
const SLATE = '#3a3b40'
const STONE = '#c8bea8'
const FLOOR = '#8c887f'

const QUAD_TREES: [number, number][] = [
  [-22, 11],
  [-22, 23],
  [-12, 23],
  [12, 23],
  [22, 23],
  [22, 11],
  [-38, 28],
  [38, 28],
  [-26, -10],
  [26, -10],
]

function SteelSashWindow({
  x,
  z,
  y = 2.65,
  width = 4.2,
  height = 2.1,
  panes = 5,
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
      <mesh position-z={0.044}>
        <planeGeometry args={[width - 0.16, height - 0.16]} />
        <meshPhysicalMaterial color="#87a6b2" roughness={0.18} clearcoat={0.65} transparent opacity={0.46} />
      </mesh>
      {Array.from({ length: panes - 1 }, (_, i) => ((i + 1) / panes - 0.5) * (width - 0.18)).map((mx) => (
        <Block key={mx} at={[mx, 0, 0.05]} size={[0.04, height - 0.14, 0.02]} color="#cfd6d4" />
      ))}
      <Block at={[0, 0, 0.05]} size={[width - 0.14, 0.04, 0.02]} color="#cfd6d4" />
      <Block at={[0, -height / 2 - 0.04, 0.03]} size={[width + 0.08, 0.08, 0.14]} color={STONE} />
    </group>
  )
}

function QuadTree({ x, z }: { x: number; z: number }) {
  return (
    <group position={[x, 0, z]}>
      <mesh position={[0, 1.5, 0]} castShadow>
        <cylinderGeometry args={[0.18, 0.28, 3.0, 10]} />
        <meshStandardMaterial color="#584333" roughness={0.9} />
      </mesh>
      <mesh position={[0, 3.4, 0]} castShadow>
        <sphereGeometry args={[1.55, 12, 10]} />
        <meshStandardMaterial color="#4e6b44" roughness={0.86} />
      </mesh>
    </group>
  )
}

function BuildingShell({ id, open, onEnter }: { id: IncBuilding; open: boolean; onEnter: (point: CampusPoint) => void }) {
  const b = INC_BUILDINGS[id]
  const brick = useMemo(() => terneuzenBrickTexture(), [])
  const floorTex = useMemo(() => {
    const t = concreteFloorTexture()
    t.repeat.set(4, 3)
    t.wrapS = t.wrapT = RepeatWrapping
    return t
  }, [])
  const steel = useMemo(() => steelTexture(), [])
  const wallH = id === 'assembly' ? 6.4 : id === 'lab' ? 5.2 : 5.6
  const wingW = b.width / 2 - 1.15
  const windowOffsets = b.width >= 40 ? [-15, -8, 8, 15] : [-10.5, -5.2, 5.2, 10.5]

  return (
    <group position={[b.x, 0, b.z]} rotation-y={(b.turn * Math.PI) / 2}>
      <mesh position={[0, 0.015, 0]} rotation-x={-Math.PI / 2} receiveShadow>
        <planeGeometry args={[b.width - 0.1, b.depth - 0.1]} />
        <meshStandardMaterial color={id === 'lab' ? '#a5947a' : FLOOR} map={floorTex} roughness={0.85} />
      </mesh>
      {/* Back wall */}
      <mesh position={[0, wallH / 2, -b.depth / 2]} castShadow receiveShadow>
        <boxGeometry args={[b.width + 0.4, wallH, 0.42]} />
        <meshStandardMaterial color={id === 'lab' ? NELA_BRICK : BRICK} map={brick} roughness={0.86} />
      </mesh>
      {/* Side walls */}
      {[-1, 1].map((side) => (
        <mesh key={side} position={[side * (b.width / 2), wallH / 2, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.42, wallH, b.depth + 0.4]} />
          <meshStandardMaterial color={id === 'lab' ? NELA_BRICK : BRICK} map={brick} roughness={0.86} />
        </mesh>
      ))}
      {/* Front doorway walls */}
      {[-1, 1].map((side) => (
        <mesh key={side} position={[side * (1.15 + wingW / 2), wallH / 2, b.depth / 2]} castShadow receiveShadow>
          <boxGeometry args={[wingW, wallH, 0.42]} />
          <meshStandardMaterial color={id === 'lab' ? NELA_BRICK : BRICK} map={brick} roughness={0.86} />
        </mesh>
      ))}
      {/* Entry lintel & signage */}
      <mesh position={[0, wallH - 0.85, b.depth / 2]} castShadow>
        <boxGeometry args={[2.5, 1.7, 0.48]} />
        <meshStandardMaterial color={STONE} roughness={0.78} />
      </mesh>
      <Block at={[0, 4.15, b.depth / 2 + 0.28]} size={[Math.min(11, b.width * 0.34), 0.62, 0.1]} color={STEEL} />
      <FactorySign name={b.sign} color="#ffd48d" at={[0, 4.15, b.depth / 2 + 0.35]} size={[9.4, 0.72]} />

      {/* Multi-bay steel-sash daylight windows */}
      {windowOffsets.map((wx) => (
        <SteelSashWindow
          key={wx}
          x={wx}
          z={b.depth / 2 + 0.24}
          width={Math.min(4.2, wingW / 2 - 1.2)}
          height={2.1}
          panes={5}
        />
      ))}

      {/* Exterior roof slab (lifted/hidden when walking inside) */}
      {!open && (
        <group>
          <mesh position={[0, wallH + 0.18, 0]} castShadow receiveShadow>
            <boxGeometry args={[b.width + 0.7, 0.36, b.depth + 0.7]} />
            <meshStandardMaterial color={SLATE} map={steel} roughness={0.75} />
          </mesh>
          {/* Full-span sawtooth / clerestory monitor roof on Main Sealex Hall */}
          {id === 'assembly' && (
            <group position={[0, wallH + 1.15, 0]}>
              <Block at={[0, 0, 0]} size={[b.width * 0.78, 1.5, 5.2]} color="#495a62" />
              <mesh position={[0, 0, 2.63]}>
                <planeGeometry args={[b.width * 0.72, 1.05]} />
                <meshPhysicalMaterial color="#a6c7d4" transparent opacity={0.55} roughness={0.18} />
              </mesh>
              <mesh position={[0, 0, -2.63]} rotation-y={Math.PI}>
                <planeGeometry args={[b.width * 0.72, 1.05]} />
                <meshPhysicalMaterial color="#a6c7d4" transparent opacity={0.55} roughness={0.18} />
              </mesh>
            </group>
          )}
          {/* Georgian Revival cornice & cupola lantern on Nela-inspired Photometry Hall */}
          {id === 'lab' && (
            <group position={[0, wallH + 0.65, 0]}>
              <Block at={[0, 0, b.depth / 2 - 0.4]} size={[11.5, 0.65, 1.1]} color={STONE} />
              <RoundedBox args={[3.4, 1.8, 3.4]} position-y={0.9} radius={0.05} castShadow>
                <meshStandardMaterial color="#d8cfb8" roughness={0.68} />
              </RoundedBox>
            </group>
          )}
          {/* Acid-etch fume scrubber stack on Wire & Acid Wing */}
          {id === 'shop' && (
            <group position={[4.5, wallH + 1.4, 2.2]}>
              <mesh castShadow>
                <cylinderGeometry args={[0.38, 0.46, 2.8, 16]} />
                <meshStandardMaterial color="#58636b" metalness={0.48} roughness={0.45} />
              </mesh>
              <mesh position={[0, 1.5, 0]}>
                <coneGeometry args={[0.62, 0.42, 16]} />
                <meshStandardMaterial color="#3c444a" metalness={0.5} />
              </mesh>
            </group>
          )}
        </group>
      )}

      {/* Clickable doorway trigger */}
      <mesh
        position={[0, 1.4, b.depth / 2 + 0.5]}
        onClick={(event) => {
          event.stopPropagation()
          onEnter(incDoor(id))
        }}
      >
        <boxGeometry args={[2.6, 2.8, 1.4]} />
        <meshBasicMaterial visible={false} />
      </mesh>
    </group>
  )
}

function ProceduralSky() {
  const sky = useMemo(() => {
    const c = document.createElement('canvas')
    c.width = 256
    c.height = 128
    const g = c.getContext('2d')!
    const grad = g.createLinearGradient(0, 0, 0, 128)
    grad.addColorStop(0, '#4f6d82')
    grad.addColorStop(0.55, '#a8b8c2')
    grad.addColorStop(0.85, '#dbd2be')
    grad.addColorStop(1, '#787166')
    g.fillStyle = grad
    g.fillRect(0, 0, 256, 128)
    const tex = new CanvasTexture(c)
    tex.colorSpace = SRGBColorSpace
    tex.mapping = EquirectangularReflectionMapping
    return tex
  }, [])
  useEffect(() => () => sky.dispose(), [sky])
  return <Environment map={sky} environmentIntensity={0.62} />
}

export const IncandescentSite = memo(function IncandescentSite({
  room,
  onWalk,
}: {
  room: IncRoom
  onWalk: (point: CampusPoint) => void
}) {
  const floorTex = useMemo(() => {
    const tex = concreteFloorTexture()
    tex.repeat.set(32, 28)
    tex.wrapS = tex.wrapT = RepeatWrapping
    return tex
  }, [])
  const yardBrick = useMemo(() => terneuzenBrickTexture(), [])

  return (
    <>
      <ProceduralSky />
      <color attach="background" args={['#b8c2c8']} />
      <fog attach="fog" args={['#c8cfd1', 75, 195]} />
      <ambientLight intensity={0.48} color="#fff2de" />
      <directionalLight position={[32, 48, 28]} intensity={1.15} color="#fff0d8" castShadow shadow-mapSize={[1024, 1024]} />

      {/* Full industrial estate ground slab (240 m × 240 m) */}
      <mesh
        position={[0, 0, 0]}
        rotation-x={-Math.PI / 2}
        receiveShadow
        onClick={(event) => {
          event.stopPropagation()
          onWalk({ x: event.point.x, z: event.point.z })
        }}
      >
        <planeGeometry args={[240, 240]} />
        <meshStandardMaterial color="#7b766c" map={floorTex} roughness={0.92} />
      </mesh>

      {/* Southern Nela-style landscaped Quadrangle Lawn & Promenade */}
      <mesh position={[0, 0.004, 17.5]} rotation-x={-Math.PI / 2} receiveShadow raycast={() => null}>
        <planeGeometry args={[70, 26]} />
        <meshStandardMaterial color="#596d49" roughness={0.95} />
      </mesh>

      {/* Main East-West & North-South Concrete/Brick Works Avenues */}
      <mesh position={[0, 0.008, -2]} rotation-x={-Math.PI / 2} receiveShadow raycast={() => null}>
        <planeGeometry args={[74, 5.2]} />
        <meshStandardMaterial color="#877564" map={yardBrick} roughness={0.9} />
      </mesh>
      <mesh position={[0, 0.008, 4]} rotation-x={-Math.PI / 2} receiveShadow raycast={() => null}>
        <planeGeometry args={[5.4, 48]} />
        <meshStandardMaterial color="#877564" map={yardBrick} roughness={0.9} />
      </mesh>

      {/* Circular Nela Park-inspired Reflecting Pool & Stone Coping */}
      <group position={[INC_POOL.x, 0, INC_POOL.z]}>
        <mesh position-y={0.14} castShadow receiveShadow>
          <cylinderGeometry args={[INC_POOL.radius + 0.45, INC_POOL.radius + 0.55, 0.28, 36]} />
          <meshStandardMaterial color={STONE} roughness={0.82} />
        </mesh>
        <mesh position-y={0.21}>
          <cylinderGeometry args={[INC_POOL.radius, INC_POOL.radius, 0.16, 36]} />
          <meshPhysicalMaterial color="#4c7482" roughness={0.12} clearcoat={0.9} />
        </mesh>
      </group>

      {QUAD_TREES.map(([tx, tz]) => (
        <QuadTree key={`${tx}-${tz}`} x={tx} z={tz} />
      ))}

      {/* Four full-scale operational wings */}
      {BUILDING_IDS.map((id) => (
        <BuildingShell key={id} id={id} open={room === id} onEnter={onWalk} />
      ))}

      {/* Argon-Nitrogen Separation & Cylinder House */}
      <group position={[INC_ANNEXES.manifoldHouse.x, 0, INC_ANNEXES.manifoldHouse.z]}>
        <RoundedBox args={[INC_ANNEXES.manifoldHouse.width, 4.4, INC_ANNEXES.manifoldHouse.depth]} position-y={2.2} radius={0.06} castShadow receiveShadow>
          <meshStandardMaterial color="#67777e" roughness={0.78} />
        </RoundedBox>
        {[-4.2, -2.1, 0, 2.1, 4.2].map((cx) => (
          <mesh key={cx} position={[cx, 1.5, INC_ANNEXES.manifoldHouse.depth / 2 + 0.45]} castShadow>
            <cylinderGeometry args={[0.38, 0.38, 2.8, 14]} />
            <meshStandardMaterial color="#4a7b8c" metalness={0.35} roughness={0.45} />
          </mesh>
        ))}
        <FactorySign name="ARGON / N2 SEPARATION" color="#9cd1c8" at={[0, 3.6, INC_ANNEXES.manifoldHouse.depth / 2 + 0.12]} size={[6.8, 0.65]} />
      </group>

      {/* H2 Cracker & Steam Powerhouse with 18 m Brick Stack */}
      <group position={[INC_ANNEXES.powerhouse.x, 0, INC_ANNEXES.powerhouse.z]}>
        <RoundedBox args={[INC_ANNEXES.powerhouse.width, 4.8, INC_ANNEXES.powerhouse.depth]} position-y={2.4} radius={0.06} castShadow receiveShadow>
          <meshStandardMaterial color="#7d4a3d" roughness={0.85} />
        </RoundedBox>
        <mesh position={[4.2, 9.2, -1.5]} castShadow>
          <cylinderGeometry args={[0.68, 1.12, 18.4, 18]} />
          <meshStandardMaterial color="#744034" roughness={0.88} />
        </mesh>
        <FactorySign name="POWERHOUSE · H2 PLANT" color="#ffd48d" at={[0, 3.6, INC_ANNEXES.powerhouse.depth / 2 + 0.12]} size={[6.8, 0.65]} />
      </group>

      {/* Southwest Glass Batch & Cullet Silos */}
      <group position={[INC_ANNEXES.culletSilos.x, 0, INC_ANNEXES.culletSilos.z]}>
        <RoundedBox args={[INC_ANNEXES.culletSilos.width, 4.2, INC_ANNEXES.culletSilos.depth]} position-y={2.1} radius={0.06} castShadow receiveShadow>
          <meshStandardMaterial color="#777166" roughness={0.85} />
        </RoundedBox>
        {[-3.2, 3.2].map((sx) => (
          <mesh key={sx} position={[sx, 4.8, 0]} castShadow>
            <cylinderGeometry args={[2.1, 2.1, 6.2, 18]} />
            <meshStandardMaterial color="#8c867a" roughness={0.8} />
          </mesh>
        ))}
        <FactorySign name="SILICA & CULLET SILOS" color="#ffe5b8" at={[0, 3.4, -INC_ANNEXES.culletSilos.depth / 2 - 0.12]} size={[7.2, 0.65]} tilt={Math.PI} />
      </group>

      {/* Southeast Swaging & Diamond-Die Wire Annex */}
      <group position={[INC_ANNEXES.wireMillAnnex.x, 0, INC_ANNEXES.wireMillAnnex.z]}>
        <RoundedBox args={[INC_ANNEXES.wireMillAnnex.width, 4.6, INC_ANNEXES.wireMillAnnex.depth]} position-y={2.3} radius={0.06} castShadow receiveShadow>
          <meshStandardMaterial color="#834e3f" roughness={0.85} />
        </RoundedBox>
        <FactorySign name="TUNGSTEN SWAGING & DIES" color="#ffd48d" at={[0, 3.5, -INC_ANNEXES.wireMillAnnex.depth / 2 - 0.12]} size={[7.4, 0.65]} tilt={Math.PI} />
      </group>

      {/* Lighting Institute & East Gatehouse along the Nela Quadrangle */}
      <group position={[INC_ANNEXES.lightingInstitute.x, 0, INC_ANNEXES.lightingInstitute.z]}>
        <RoundedBox args={[INC_ANNEXES.lightingInstitute.width, 4.8, INC_ANNEXES.lightingInstitute.depth]} position-y={2.4} radius={0.05} castShadow receiveShadow>
          <meshStandardMaterial color={NELA_BRICK} roughness={0.84} />
        </RoundedBox>
        <FactorySign name="1933 LIGHTING INSTITUTE" color="#ffd48d" at={[0, 3.8, -INC_ANNEXES.lightingInstitute.depth / 2 - 0.12]} size={[6.8, 0.65]} tilt={Math.PI} />
      </group>
      <group position={[INC_ANNEXES.gatehouse.x, 0, INC_ANNEXES.gatehouse.z]}>
        <RoundedBox args={[INC_ANNEXES.gatehouse.width, 3.2, INC_ANNEXES.gatehouse.depth]} position-y={1.6} radius={0.04} castShadow receiveShadow>
          <meshStandardMaterial color={NELA_BRICK} roughness={0.85} />
        </RoundedBox>
      </group>

      {/* North Double-Track Trunk Rail Siding + Freight Warehouse */}
      <group position={[0, 0, -41.5]}>
        {[-0.72, 0.72, -3.22, -1.78].map((rz) => (
          <Block key={rz} at={[0, 0.07, rz]} size={[136, 0.1, 0.1]} color="#4e4b45" />
        ))}
        {Array.from({ length: 84 }, (_, i) => -64 + i * 1.5).map((tx) => (
          <Block key={tx} at={[tx, 0.025, -1.25]} size={[0.26, 0.05, 4.8]} color="#4a392a" />
        ))}
        {/* Freight cars */}
        {[-26, -8, 16].map((cx, idx) => (
          <group key={cx} position={[cx, 0.18, idx === 1 ? -2.5 : 0]}>
            <RoundedBox args={[13.5, 3.1, 2.8]} position-y={1.7} radius={0.05} castShadow receiveShadow>
              <meshStandardMaterial color={idx === 0 ? '#5a5f63' : '#7a3e31'} roughness={0.82} />
            </RoundedBox>
            <Block at={[0, 3.3, 0]} size={[13.8, 0.18, 2.95]} color="#43484c" />
            <FactorySign
              name={idx === 0 ? 'SILICA HOPPER' : idx === 1 ? 'NEW PITNEY BLANKS' : 'MAZDA SHIPPING'}
              color="#ffe5b8"
              at={[0, 2.0, 1.44]}
              size={[5.4, 0.56]}
            />
          </group>
        ))}
      </group>
      <group position={[INC_ANNEXES.shippingDock.x, 0, INC_ANNEXES.shippingDock.z]}>
        <RoundedBox args={[INC_ANNEXES.shippingDock.width, 4.4, INC_ANNEXES.shippingDock.depth]} position-y={2.2} radius={0.05} castShadow receiveShadow>
          <meshStandardMaterial color="#6e655b" roughness={0.85} />
        </RoundedBox>
        <FactorySign name="NORTH TRUNK RAIL FREIGHT WAREHOUSE" color="#ffe5b8" at={[0, 3.4, INC_ANNEXES.shippingDock.depth / 2 + 0.1]} size={[11.2, 0.7]} />
      </group>
    </>
  )
})
