import { useMemo, useRef } from 'react'
import { RoundedBox } from '@react-three/drei'
import { CanvasTexture, DoubleSide, MeshStandardMaterial, SRGBColorSpace } from 'three'
import { useFrame } from '@react-three/fiber'
import { makeSoftDiscTexture } from '@/lib/scene-textures'
import { steelTexture } from '../tungsten/period-textures'
import { Block } from '../WorkshopAvatar'
import { IncandescentBulbModel } from './IncandescentBulb'
import type { IncRun } from './incandescent-simulation'
import type { IncandescentPart } from '@/data/incandescent-era'

/** Simple period industrial workbench used cleanly across the four 1936 wings */
export function IndustrialBench({ width = 1.55, depth = 2.3 }: { width?: number; depth?: number }) {
  const softShadow = useMemo(() => makeSoftDiscTexture(), [])
  const steel = useMemo(() => steelTexture(), [])
  return (
    <>
      <mesh position={[0, 0.005, 0]} rotation-x={-Math.PI / 2} raycast={() => null}>
        <planeGeometry args={[width + 0.5, depth + 0.5]} />
        <meshBasicMaterial color="#1a1815" map={softShadow} transparent opacity={0.34} depthWrite={false} />
      </mesh>
      <RoundedBox args={[width, 0.09, depth]} position-y={0.99} radius={0.014} smoothness={2} receiveShadow castShadow>
        <meshStandardMaterial color="#69533d" roughness={0.72} />
      </RoundedBox>
      <Block at={[0, 0.94, 0]} size={[width + 0.02, 0.03, depth + 0.02]} color="#424c54" />
      {[-width * 0.38, width * 0.38].map((lx) =>
        [-depth * 0.4, depth * 0.4].map((lz) => (
          <mesh key={`${lx}-${lz}`} position={[lx, 0.47, lz]} castShadow>
            <boxGeometry args={[0.09, 0.92, 0.09]} />
            <meshStandardMaterial color="#48535c" map={steel} metalness={0.38} roughness={0.55} />
          </mesh>
        )),
      )}
    </>
  )
}

/** Mandrel Winding Head + 1,500–1,600 °C Hydrogen Annealing Furnace (shop bench 1) */
export function WinderAndFurnaceRig({
  onSelect,
}: {
  onSelect: () => void
}) {
  const furnaceGlow = useRef<MeshStandardMaterial>(null)
  useFrame(({ clock }) => {
    if (furnaceGlow.current) {
      furnaceGlow.current.emissiveIntensity = 0.75 + Math.sin(clock.elapsedTime * 2.2) * 0.14
    }
  })
  return (
    <group onClick={(e) => { e.stopPropagation(); onSelect() }}>
      {/* Two-pass Mandrel Winder */}
      <group position={[-0.15, 1.04, -0.02]}>
        <RoundedBox args={[0.42, 0.24, 0.46]} position-y={0.12} radius={0.015} castShadow>
          <meshStandardMaterial color="#4f5f68" metalness={0.45} roughness={0.48} />
        </RoundedBox>
        <mesh position={[0.14, 0.28, 0]} rotation-z={Math.PI / 2}>
          <cylinderGeometry args={[0.045, 0.045, 0.28, 14]} />
          <meshStandardMaterial color="#c4ccd2" metalness={0.78} roughness={0.3} />
        </mesh>
      </group>
      {/* Continuous Hydrogen Tube Furnace */}
      <group position={[-0.15, 1.04, 0.74]}>
        <RoundedBox args={[0.56, 0.36, 0.56]} position-y={0.18} radius={0.02} castShadow>
          <meshStandardMaterial color="#684339" roughness={0.76} />
        </RoundedBox>
        <mesh position={[0, 0.2, 0]} rotation-x={Math.PI / 2}>
          <cylinderGeometry args={[0.08, 0.08, 0.64, 16]} />
          <meshStandardMaterial ref={furnaceGlow} color="#3a3330" emissive="#ff6b2b" emissiveIntensity={0.8} />
        </mesh>
      </group>
    </group>
  )
}

/** Ventilated Acid-Etch Mandrel Dissolution Hood (shop bench 2) */
export function AcidEtchHoodRig({ onSelect }: { onSelect: () => void }) {
  return (
    <group onClick={(e) => { e.stopPropagation(); onSelect() }}>
      <Block at={[0.28, 1.62, 0]} size={[0.08, 1.15, 1.3]} color="#6f7c82" />
      <Block at={[-0.08, 2.18, 0]} size={[0.8, 0.14, 1.3]} color="#4f5b61" />
      <mesh position={[-0.08, 2.46, 0]}>
        <cylinderGeometry args={[0.14, 0.2, 0.5, 14]} />
        <meshStandardMaterial color="#556168" metalness={0.45} />
      </mesh>
      <RoundedBox args={[0.42, 0.22, 0.44]} position={[-0.15, 1.15, 0]} radius={0.015}>
        <meshStandardMaterial color="#d8d4c8" roughness={0.4} />
      </RoundedBox>
      <mesh position={[-0.15, 1.24, 0]}>
        <cylinderGeometry args={[0.14, 0.14, 0.06, 16]} />
        <meshPhysicalMaterial color="#9cd1c8" transparent opacity={0.68} />
      </mesh>
    </group>
  )
}

/** Pipkin Two-Stage Inside-Frosting Jet & Rinse Rack (glass bench 1) */
export function PipkinFrostRig({ onSelect }: { onSelect: () => void }) {
  return (
    <group onClick={(e) => { e.stopPropagation(); onSelect() }}>
      <RoundedBox args={[0.46, 0.22, 0.56]} position={[0.18, 1.15, 0.45]} radius={0.015}>
        <meshStandardMaterial color="#6f7a7e" roughness={0.5} metalness={0.3} />
      </RoundedBox>
      <mesh position={[0.18, 1.34, 0.45]}>
        <cylinderGeometry args={[0.024, 0.03, 0.18, 12]} />
        <meshStandardMaterial color="#b4bec4" metalness={0.7} />
      </mesh>
    </group>
  )
}

/** Tipless Dumet Stem Pinch-Press Machine (glass bench 2) */
export function StemPressRig({ onSelect }: { onSelect: () => void }) {
  return (
    <group onClick={(e) => { e.stopPropagation(); onSelect() }}>
      <RoundedBox args={[0.44, 0.34, 0.46]} position={[0.18, 1.2, 0.45]} radius={0.015}>
        <meshStandardMaterial color="#495760" metalness={0.5} roughness={0.44} />
      </RoundedBox>
      {[-0.08, 0.08].map((dz) => (
        <mesh key={dz} position={[0.18, 1.44, 0.45 + dz]}>
          <cylinderGeometry args={[0.016, 0.022, 0.18, 10]} />
          <meshStandardMaterial color="#c47448" metalness={0.65} />
        </mesh>
      ))}
    </group>
  )
}

/** Automount, Rotary Sealex Turret & Basing Curing Line (assembly hall) */
export function SealexLineRig({ onSelect }: { onSelect: () => void }) {
  return (
    <group onClick={(e) => { e.stopPropagation(); onSelect() }}>
      <mesh position={[0.18, 1.24, 0.02]}>
        <cylinderGeometry args={[0.36, 0.38, 0.26, 20]} />
        <meshStandardMaterial color="#4d5c66" metalness={0.55} roughness={0.42} />
      </mesh>
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const a = (i / 6) * Math.PI * 2
        return (
          <mesh key={i} position={[0.18 + Math.cos(a) * 0.24, 1.42, 0.02 + Math.sin(a) * 0.24]}>
            <cylinderGeometry args={[0.028, 0.032, 0.12, 10]} />
            <meshStandardMaterial color="#c48a48" metalness={0.65} />
          </mesh>
        )
      })}
      <RoundedBox args={[0.44, 0.26, 0.42]} position={[0.18, 1.17, 0.78]} radius={0.015}>
        <meshStandardMaterial color="#6e533e" roughness={0.62} />
      </RoundedBox>
    </group>
  )
}

/** Integrating-Sphere Photometry & 1936 Interactive Specimen Stand (lab bench) */
export function PhotometryTestRig({
  run,
  selected,
  cutaway,
  onSelectPart,
  onTogglePower,
  onSelectBench,
}: {
  run: IncRun
  selected?: IncandescentPart
  cutaway: boolean
  onSelectPart: (part: IncandescentPart) => void
  onTogglePower: () => void
  onSelectBench: () => void
}) {
  return (
    <group>
      {/* Porcelain socket & test bulb */}
      <group position={[0.18, 1.13, -0.48]}>
        <mesh position-y={0.04} onClick={(e) => { e.stopPropagation(); onSelectBench() }}>
          <cylinderGeometry args={[0.11, 0.13, 0.08, 20]} />
          <meshStandardMaterial color="#e8e2d4" roughness={0.4} />
        </mesh>
        <group position-y={0.08}>
          <IncandescentBulbModel run={run} selected={selected} cutaway={cutaway} scale={1.18} onSelect={onSelectPart} />
        </group>
      </group>
      {/* Knife switch & dial box */}
      <group position={[0.18, 1.06, 0.58]} onClick={(e) => { e.stopPropagation(); onTogglePower() }}>
        <RoundedBox args={[0.26, 0.08, 0.28]} position-y={0.04} radius={0.012}>
          <meshStandardMaterial color="#3c2f25" roughness={0.7} />
        </RoundedBox>
        <group position={[0, 0.1, 0]} rotation-x={run.power ? -0.35 : 0.65}>
          <Block at={[0, 0.07, 0]} size={[0.025, 0.14, 0.018]} color="#d0a452" />
          <Block at={[0, 0.14, 0]} size={[0.045, 0.045, 0.045]} color="#2b211b" />
        </group>
      </group>
      {/* Open half-shell integrating dome behind test holder */}
      <mesh position={[-0.28, 1.38, -0.48]} rotation-y={Math.PI * 0.5}>
        <sphereGeometry args={[0.34, 24, 16, 0, Math.PI]} />
        <meshStandardMaterial color="#dedbd2" roughness={0.62} side={DoubleSide} />
      </mesh>
    </group>
  )
}

/** Archival Cleveland & European Manufacturing Diagram Texture */
export function createArchiveBoardTexture() {
  const c = document.createElement('canvas')
  c.width = 512
  c.height = 320
  const g = c.getContext('2d')!
  g.fillStyle = '#efe7d2'
  g.fillRect(0, 0, 512, 320)
  g.strokeStyle = '#8b6d46'
  g.lineWidth = 4
  g.strokeRect(10, 10, 492, 300)
  g.fillStyle = '#3b3226'
  g.font = 'bold 20px Georgia, serif'
  g.fillText('1936 COILED-COIL · DISTRIBUTED WORKS', 28, 44)
  g.font = '14px sans-serif'
  g.fillText('• Nela Park (NRHP #75001365): Quad R&D & 1933 Institute', 32, 86)
  g.fillText('• New Pitney (1133 E. 152nd St): 1933 Ribbon Machine Blanks', 32, 118)
  g.fillText('• Cleveland Wire Works (Euclid): Pacz Tungsten & Mo Wire', 32, 150)
  g.fillText('• Euclid Lamp Works (1814 E. 45th St): Stem, Sealex & Basing', 32, 182)
  g.fillStyle = '#6c5338'
  g.fillText('US 2,034,540 (Smithells / British GEC → GE NY, 1936)', 32, 228)
  g.fillText('US 2,067,746 (Zabel / Sylvania, filed Nov 1934) · Geiss 1941', 32, 254)
  const tex = new CanvasTexture(c)
  tex.colorSpace = SRGBColorSpace
  return tex
}
