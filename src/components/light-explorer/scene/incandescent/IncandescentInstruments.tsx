import { useMemo, useRef } from 'react'
import { RoundedBox } from '@react-three/drei'
import { CanvasTexture, DoubleSide, MathUtils, SRGBColorSpace, type Group, type MeshStandardMaterial } from 'three'
import { useFrame } from '@react-three/fiber'
import { makeBrushedMetalTexture, makeSoftDiscTexture } from '@/lib/scene-textures'
import { useQualityRank } from '@/lib/explorer-quality'
import { motionPref } from '@/lib/motion-preference'
import { SAFE_OPERATING_HEAT } from '@/lib/explorer-physics'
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
  winding = false,
  annealing = false,
}: {
  onSelect: () => void
  winding?: boolean
  annealing?: boolean
}) {
  const quality = useQualityRank()
  const steel = useMemo(() => steelTexture(1936), [])
  const brushed = useMemo(() => quality === 0 ? undefined : makeBrushedMetalTexture(quality === 2 ? 256 : 128), [quality])
  const spindle = useRef<Group>(null)
  const spindleSpeed = useRef(0)
  const furnaceGlow = useRef<MeshStandardMaterial>(null)
  const segments = quality === 2 ? 32 : quality === 1 ? 20 : 10
  const primaryTurns = 7
  const secondaryTurns = 4
  useFrame(({ clock }, delta) => {
    if (quality === 0) return
    const dt = Math.min(delta, 0.06)
    const targetSpeed = winding && !motionPref.reduced ? 5.5 : 0
    spindleSpeed.current = motionPref.reduced ? 0 : MathUtils.damp(spindleSpeed.current, targetSpeed, targetSpeed ? 9 : 2.4, dt)
    if (spindle.current) spindle.current.rotation.y += spindleSpeed.current * dt
    if (furnaceGlow.current) {
      const pulse = annealing && !motionPref.reduced
        ? Math.sin(clock.elapsedTime * 4) * 0.06 + (quality === 2 ? Math.sin(clock.elapsedTime * 11) * 0.02 : 0)
        : 0
      furnaceGlow.current.emissiveIntensity = annealing ? 1.2 + pulse : 0.06
    }
  })
  return (
    <group onClick={(e) => { e.stopPropagation(); onSelect() }}>
      {/* Two-pass Mandrel Winder */}
      <group position={[-0.15, 1.04, -0.02]}>
        <RoundedBox args={[0.42, 0.24, 0.46]} position-y={0.12} radius={0.015} smoothness={quality === 2 ? 4 : quality === 1 ? 2 : 1} castShadow>
          <meshStandardMaterial color="#4f5f68" map={quality > 0 ? steel : undefined} bumpMap={brushed} bumpScale={quality === 2 ? 0.004 : 0.002} metalness={0.45} roughness={0.48} />
        </RoundedBox>
        <group position={[0.14, 0.28, 0]} rotation-z={Math.PI / 2}>
          <group ref={spindle}>
            <mesh>
              <cylinderGeometry args={[0.009, 0.009, 0.3, segments]} />
              <meshStandardMaterial color="#c4ccd2" map={quality > 0 ? steel : undefined} bumpMap={brushed} bumpScale={0.0015} metalness={0.78} roughness={0.3} />
            </mesh>
            {[-0.12, 0.12].map((y) => (
              <mesh key={y} position-y={y}>
                <cylinderGeometry args={[0.055, 0.055, 0.012, segments]} />
                <meshStandardMaterial color="#667078" map={quality > 0 ? steel : undefined} metalness={0.72} roughness={0.34} />
              </mesh>
            ))}
            {Array.from({ length: primaryTurns }, (_, i) => (
              <mesh key={`primary-${i}`} position-y={-0.09 + i * (0.18 / Math.max(1, primaryTurns - 1))} rotation-x={Math.PI / 2}>
                <torusGeometry args={[0.019, 0.0015, quality === 2 ? 8 : 5, quality === 2 ? 28 : quality === 1 ? 18 : 10]} />
                <meshStandardMaterial color="#bfc7cb" metalness={0.78} roughness={0.29} />
              </mesh>
            ))}
            {Array.from({ length: secondaryTurns }, (_, i) => (
              <mesh key={`secondary-${i}`} position-y={-0.075 + i * (0.15 / Math.max(1, secondaryTurns - 1))} rotation-x={Math.PI / 2}>
                <torusGeometry args={[0.035, 0.0018, quality === 2 ? 8 : 5, quality === 2 ? 28 : quality === 1 ? 18 : 10]} />
                <meshStandardMaterial color="#d0d4d6" metalness={0.78} roughness={0.29} />
              </mesh>
            ))}
          </group>
          {quality === 2 && [-1, 1].map((side) => (
            <mesh key={side} position={[0, 0, side * 0.08]} rotation-x={Math.PI / 2}>
              <torusGeometry args={[0.068, 0.0035, 8, 32]} />
              <meshStandardMaterial color="#a9b0b4" metalness={0.72} roughness={0.3} />
            </mesh>
          ))}
        </group>
      </group>
      {/* Continuous Hydrogen Tube Furnace */}
      <group position={[-0.15, 1.04, 0.74]}>
        <RoundedBox args={[0.56, 0.36, 0.56]} position-y={0.18} radius={0.02} smoothness={quality === 2 ? 4 : quality === 1 ? 2 : 1} castShadow>
          <meshStandardMaterial color="#684339" roughness={0.76} />
        </RoundedBox>
        <mesh position={[0, 0.2, 0]} rotation-x={Math.PI / 2}>
          <cylinderGeometry args={[0.08, 0.08, 0.64, segments]} />
          <meshStandardMaterial ref={furnaceGlow} color="#3a3330" emissive="#ff6b2b" emissiveIntensity={annealing ? 1.2 : 0.06} />
        </mesh>
        {[0.32, -0.32].map((z) => (
          <mesh key={z} position={[0, 0.2, z]}>
            <torusGeometry args={[0.081, quality === 2 ? 0.009 : 0.006, quality === 2 ? 10 : 6, segments]} />
            <meshStandardMaterial color="#7c8589" map={quality > 0 ? steel : undefined} metalness={0.62} roughness={0.42} />
          </mesh>
        ))}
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

const relativePhotometerDials = new Map<number, CanvasTexture>()

function createRelativePhotometerDial(size: number) {
  const cached = relativePhotometerDials.get(size)
  if (cached) return cached
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = size
  const ctx = canvas.getContext('2d')!
  const center = size / 2
  const radius = size * 0.46
  ctx.fillStyle = '#33291f'
  ctx.beginPath()
  ctx.arc(center, center, radius, 0, Math.PI * 2)
  ctx.fill()
  ctx.strokeStyle = '#d9c59f'
  ctx.lineWidth = size * 0.018
  ctx.stroke()
  ctx.lineCap = 'round'
  ctx.strokeStyle = '#f2e5ca'
  const divisions = size <= 64 ? 4 : size <= 128 ? 8 : 12
  for (let i = 0; i <= divisions; i++) {
    const angle = Math.PI + (i / divisions) * Math.PI
    ctx.beginPath()
    ctx.moveTo(center + Math.cos(angle) * radius * 0.7, center + Math.sin(angle) * radius * 0.7)
    ctx.lineTo(center + Math.cos(angle) * radius * 0.9, center + Math.sin(angle) * radius * 0.9)
    ctx.stroke()
  }
  ctx.fillStyle = '#f2e5ca'
  ctx.font = `bold ${Math.round(size * 0.12)}px sans-serif`
  ctx.textAlign = 'center'
  ctx.fillText('REL.', center, center + radius * 0.48)
  ctx.font = `${Math.round(size * 0.09)}px sans-serif`
  ctx.fillText('0', center - radius * 0.66, center + radius * 0.7)
  ctx.fillText('100', center + radius * 0.68, center + radius * 0.7)
  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  relativePhotometerDials.set(size, texture)
  return texture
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
  const quality = useQualityRank()
  const segments = quality === 2 ? 48 : quality === 1 ? 32 : 18
  const dial = useMemo(() => createRelativePhotometerDial(quality === 2 ? 256 : quality === 1 ? 128 : 64), [quality])
  const needle = useRef<Group>(null)
  const lever = useRef<Group>(null)
  useFrame((_, delta) => {
    const heat = run.broken ? 0 : MathUtils.clamp(run.heat / SAFE_OPERATING_HEAT, 0, 1.35)
    const output = Math.pow(heat, 2.6) * (run.watts / 60) * (1 - run.blackening * 0.55)
    const meterAngle = MathUtils.lerp(1.05, -1.05, MathUtils.clamp(output / 1.2, 0, 1))
    const dt = Math.min(delta, 0.08)
    if (needle.current) needle.current.rotation.z = motionPref.reduced ? meterAngle : MathUtils.damp(needle.current.rotation.z, meterAngle, 11, dt)
    if (lever.current) {
      const switchAngle = run.power ? -0.35 : 0.65
      lever.current.rotation.x = motionPref.reduced ? switchAngle : MathUtils.damp(lever.current.rotation.x, switchAngle, 18, dt)
    }
  })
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
      <group position={[0.18, 1.06, 0.58]}>
        <group onClick={(e) => { e.stopPropagation(); onTogglePower() }}>
          <RoundedBox args={[0.26, 0.08, 0.28]} position-y={0.04} radius={0.012}>
            <meshStandardMaterial color="#3c2f25" roughness={0.7} />
          </RoundedBox>
          <group ref={lever} position={[0.075, 0.1, 0]}>
            <Block at={[0, 0.07, 0]} size={[0.025, 0.14, 0.018]} color="#d0a452" />
            <Block at={[0, 0.14, 0]} size={[0.045, 0.045, 0.045]} color="#2b211b" />
          </group>
        </group>
        <group position={[-0.075, 0.095, 0.148]} onClick={(e) => { e.stopPropagation(); onSelectBench() }}>
          <mesh>
            <planeGeometry args={[0.12, 0.12]} />
            <meshBasicMaterial map={dial} transparent toneMapped={false} />
          </mesh>
          <group ref={needle} position-z={0.003}>
            <mesh position-y={0.021}>
              <boxGeometry args={[0.0035, 0.045, 0.002]} />
              <meshBasicMaterial color="#d8603b" toneMapped={false} />
            </mesh>
            <mesh position-y={-0.002}>
              <circleGeometry args={[0.006, quality === 2 ? 16 : 8]} />
              <meshBasicMaterial color="#e7d8bd" toneMapped={false} />
            </mesh>
          </group>
        </group>
      </group>
      {/* Open half-shell integrating dome behind test holder */}
      <mesh position={[-0.28, 1.38, -0.48]} rotation-y={Math.PI * 0.5}>
        <sphereGeometry args={[0.34, segments, Math.round(segments * 0.67), 0, Math.PI]} />
        <meshStandardMaterial color="#dedbd2" roughness={0.88} side={DoubleSide} />
      </mesh>
      <mesh position={[-0.16, 1.34, -0.48]} rotation-y={Math.PI * 0.5}>
        <circleGeometry args={[0.085, quality === 2 ? 32 : quality === 1 ? 20 : 12]} />
        <meshStandardMaterial color="#f0ece2" roughness={0.9} side={DoubleSide} />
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
