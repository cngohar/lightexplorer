import { useMemo, useRef } from 'react'
import { RoundedBox } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { CatmullRomCurve3, DoubleSide, Group, InstancedMesh, MathUtils, Matrix4, MeshPhysicalMaterial, MeshStandardMaterial, TubeGeometry, Vector2, Vector3 } from 'three'
import { useQualityRank } from '@/lib/explorer-quality'
import { getSparkShardGeometry, stepBallisticBody, type BallisticBody } from '@/lib/particle-physics'
import { makeBrushedMetalTexture } from '@/lib/scene-textures'
import { FactorySign } from '../edison/FactoryProps'
import { plasterTexture, steelTexture } from '../tungsten/period-textures'
import { Block } from '../WorkshopAvatar'
import { HID_FIRING_MS } from './hid-simulation'

const SINTER_SPARK_CAP = 14
const ceramicDummy = new Matrix4()
const ceramicSparks: BallisticBody[] = Array.from({ length: SINTER_SPARK_CAP }, () => ({
  x: 0,
  y: 0.34,
  z: 0.25,
  vx: 0,
  vy: 0,
  vz: 0,
  bounces: 0,
}))

const ELEMENT = new TubeGeometry(new CatmullRomCurve3([
  [-0.16, -0.133], [0.145, -0.133], [0.166, -0.109], [0.145, -0.083], [-0.145, -0.083], [-0.167, -0.061],
  [-0.145, -0.035], [0.145, -0.035], [0.166, -0.011], [0.145, 0.016], [-0.145, 0.016], [-0.166, 0.041], [-0.145, 0.069], [0.16, 0.069],
].map(([x, y]) => new Vector3(x, y, 0))), 65, 0.007, 8)
const SAMPLE = [[0.060, -0.32], [0.066, -0.313], [0.066, 0.313], [0.060, 0.32], [0.052, 0.32], [0.049, 0.313], [0.049, -0.313], [0.052, -0.32], [0.060, -0.32]]
  .map(([x, y]) => new Vector2(x, y))

export default function HidCeramics({ sintered, backlight, firingStarted, reducedMotion }: {
  sintered: boolean; backlight: boolean; firingStarted: number | null; reducedMotion: boolean
}) {
  const quality = useQualityRank()
  const brushed = useMemo(() => (quality > 0 ? makeBrushedMetalTexture(quality === 2 ? 256 : 128) : undefined), [quality])
  const sparkGeo = useMemo(() => getSparkShardGeometry(), [])
  const sparkCount = quality === 2 ? SINTER_SPARK_CAP : quality === 1 ? 6 : 0
  const door = useRef<Group>(null)
  const sight = useRef<MeshPhysicalMaterial>(null)
  const coil = useRef<MeshStandardMaterial>(null)
  const rack = useRef<Group>(null)
  const sparksRef = useRef<InstancedMesh>(null)
  const inspectPulse = useRef(0)
  const sparkAge = useRef(0)
  const heat = useRef(0)
  const firing = firingStarted !== null
  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.08)
    inspectPulse.current = Math.max(0, inspectPulse.current - dt * 1.4)
    if (door.current) {
      const angle = firing ? 0 : -0.78
      door.current.rotation.y = reducedMotion ? angle : MathUtils.damp(door.current.rotation.y, angle, 10, dt)
    }
    if (rack.current) {
      const height = sintered ? 0.23 : 0
      rack.current.position.y = reducedMotion ? height : MathUtils.damp(rack.current.position.y, height, 9, dt)
    }
    const progress = firing ? MathUtils.clamp((performance.now() - firingStarted) / HID_FIRING_MS, 0, 1) : 0
    const target = firing ? MathUtils.smoothstep(progress, 0.09, 0.68) : 0
    heat.current = reducedMotion ? (firing ? 0.65 : 0) : MathUtils.damp(heat.current, target, firing ? 8 : 1.15, dt)
    if (sight.current) sight.current.emissiveIntensity = heat.current * 1.4
    if (coil.current) coil.current.emissiveIntensity = heat.current * 2.4

    if (sparksRef.current) {
      const sparking = sparkCount > 0 && !reducedMotion && (heat.current > 0.22 || inspectPulse.current > 0.08)
      if (!sparking) {
        sparksRef.current.count = 0
      } else {
        sparkAge.current += dt
        sparksRef.current.count = sparkCount
        for (let i = 0; i < sparkCount; i++) {
          const b = ceramicSparks[i]
          const cycle = (sparkAge.current * (1.2 + (i % 4) * 0.2) + i / sparkCount) % 1
          if (cycle < dt * 2.5 || b.y < 0.02) {
            b.x = Math.sin(i * 4.3) * 0.13
            b.y = 0.26 + (i % 3) * 0.04
            b.z = 0.26
            b.vx = Math.cos(i * 3.1 + sparkAge.current * 4) * 0.19
            b.vy = 0.35 + ((i * 5) % 4) * 0.1 + inspectPulse.current * 0.25
            b.vz = 0.14 + ((i * 3) % 4) * 0.08
            b.bounces = 0
          } else {
            stepBallisticBody(b, dt, { gravity: 2.2, drag: 1.8, floorY: 0.03, restitution: 0.32, maxBounces: 1 })
          }
          const sc = 0.004 * (1 - cycle * 0.6)
          ceramicDummy.makeScale(sc, sc * 1.45, sc)
          ceramicDummy.setPosition(b.x, b.y, b.z)
          sparksRef.current.setMatrixAt(i, ceramicDummy)
        }
        sparksRef.current.instanceMatrix.needsUpdate = true
      }
    }
  })
  return <>
    <group position={[-0.67, 0, -0.08]}>
      <RoundedBox args={[0.79, 0.638, 0.535]} position={[0, 0.341, -0.055]} radius={0.026} smoothness={2}>
        <meshStandardMaterial color="#495a5a" bumpMap={brushed ?? steelTexture()} bumpScale={quality === 2 ? 0.0085 : 0.006} roughness={0.53} metalness={0.25} />
      </RoundedBox>
      <instancedMesh ref={sparksRef} args={[sparkGeo, undefined, SINTER_SPARK_CAP]} count={0} frustumCulled={false}>
        <meshBasicMaterial color="#ffb060" toneMapped={false} />
      </instancedMesh>
      <group position={[0, 0.34, 0.21]} name="Refractory-lined furnace chamber">
        <Block at={[0, 0, 0.013]} size={[0.48, 0.36, 0.025]} color="#735a44" />
        {[[-0.246, 0, 0.074, 0.36], [0.246, 0, 0.074, 0.36], [0, -0.173, 0.567, 0.068], [0, 0.173, 0.567, 0.068]].map(([x, y, w, h]) => <mesh key={x + ':' + y} position={[x, y, 0.079]}>
          <boxGeometry args={[w, h, 0.155]} />
          <meshStandardMaterial color="#c4ae88" map={plasterTexture(13)} bumpMap={plasterTexture(13)} bumpScale={0.018} roughness={0.94} />
        </mesh>)}
        {[-0.101, 0, 0.101].map((y) => <Block key={y} at={[0, y, 0.029]} size={[0.46, 0.003, 0.006]} color="#574639" />)}
        <mesh geometry={ELEMENT} position-z={0.04} name="Furnace heating element">
          <meshStandardMaterial ref={coil} color="#53423b" metalness={0.42} roughness={0.49} emissive="#f17e37" emissiveIntensity={0} />
        </mesh>
        {[-0.18, 0.18].map((x) => <Block key={x} at={[x, -0.114, 0.079]} size={[0.034, 0.020, 0.144]} color="#c2a987" />)}
      </group>
      <group ref={door} name="Furnace door" position={[-0.28, 0.34, 0.38]} rotation-y={-0.78}>
        <RoundedBox args={[0.58, 0.445, 0.07]} position-x={0.28} radius={0.021} smoothness={2}>
          <meshStandardMaterial color="#586867" bumpMap={steelTexture()} bumpScale={0.005} metalness={0.32} roughness={0.5} />
        </RoundedBox>
        <Block at={[0.278, 0, -0.039]} size={[0.496, 0.369, 0.015]} color="#ac9572" />
        <RoundedBox args={[0.213, 0.119, 0.030]} position={[0.28, 0, 0.044]} radius={0.009} smoothness={2}>
          <meshStandardMaterial color="#292d2b" roughness={0.52} metalness={0.3} />
        </RoundedBox>
        <mesh position={[0.28, 0, 0.061]} name="Furnace sight glass">
          <planeGeometry args={[0.157, 0.071]} />
          <meshPhysicalMaterial ref={sight} color="#543d31" emissive="#ff9e51" emissiveIntensity={0} clearcoat={0.83} roughness={0.3} />
        </mesh>
        {[-0.065, 0.065].map((y) => <Block key={y} at={[0.482, y, 0.067]} size={[0.029, 0.025, 0.062]} color="#a59b83" />)}
        <mesh position={[0.482, 0, 0.098]} onPointerDown={(e) => {
          e.stopPropagation()
          if (quality > 0 && !reducedMotion) inspectPulse.current = 1
        }}>
          <capsuleGeometry args={[0.018, 0.133, 4, 14]} />
          <meshPhysicalMaterial color="#40352d" roughness={0.52} clearcoat={0.32} />
        </mesh>
        {[-0.133, 0.133].map((y) => <group key={y} position={[0.015, y, 0.038]}>
          <Block at={[0.022, 0, 0]} size={[0.079, 0.056, 0.02]} color="#a59a7b" />
          <mesh><cylinderGeometry args={[0.016, 0.016, 0.088, 14]} /><meshStandardMaterial color="#88867b" metalness={0.65} roughness={0.36} /></mesh>
        </group>)}
      </group>
      <FactorySign name="CERAMIC FURNACE" color="#c4af82" at={[0, 0.615, 0.335]} size={[0.64, 0.078]} />
      {[-0.28, 0.28].map((x) => <Block key={x} at={[x, 0.665, -0.025]} size={[0.086, 0.04, 0.37]} color="#314547" />)}
    </group>
    <group position={[0.57, 0.31, 0]}>
      <Block at={[0, -0.12, -0.061]} size={[0.96, 0.36, 0.34]} color="#566a64" />
      <Block at={[0, 0, 0.115]} size={[0.89, 0.214, 0.05]} color="#353d37" />
      <Block at={[0, 0, 0.148]} size={[0.69, 0.14, 0.02]} color={backlight ? '#bfa774' : '#443c30'} glow={backlight} />
      {[-0.26, -0.13, 0, 0.13, 0.26].map((x) => <Block key={x} at={[x, 0, 0.162]} size={[0.018, 0.135, 0.004]} color={backlight ? '#f5db9a' : '#554736'} glow={backlight} />)}
      {[-0.43, 0.43].map((x) => <Block key={x} at={[x, 0.04, 0.171]} size={[0.034, 0.46, 0.055]} color="#a2a89a" />)}
      <group ref={rack} name="Ceramic sample rack">
        {[false, true].map((fired, i) => <group key={i} position-y={-i * 0.23}>
          {[-1, 1].map((side) => <Block key={side} at={[side * 0.355, 0, 0.225]} size={[0.13, 0.091, 0.076]} color="#8c825f" />)}
          <mesh position-z={0.224} rotation-z={Math.PI / 2}>
            <latheGeometry args={[SAMPLE, 36]} />
            <meshPhysicalMaterial color={fired ? '#e5ddc7' : '#aea99b'} bumpMap={plasterTexture(17)} bumpScale={fired ? 0.003 : 0.021}
              side={DoubleSide} roughness={fired ? 0.41 : 0.92} clearcoat={fired ? 0.38 : 0} depthWrite={!fired}
              transparent={fired} opacity={fired ? 0.69 : 1} emissive="#e7b962" emissiveIntensity={fired && sintered && backlight ? 0.45 : 0} />
          </mesh>
          <FactorySign name={fired ? 'SINTERED' : 'PRESSED'} color="#c9b989" at={[0, -0.096, 0.236]} size={[0.52, 0.068]} />
        </group>)}
      </group>
    </group>
  </>
}
