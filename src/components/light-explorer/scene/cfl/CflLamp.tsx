import { useEffect, useMemo, useRef, type ReactNode, type RefObject } from 'react'
import { useFrame } from '@react-three/fiber'
import {
  CanvasTexture,
  CatmullRomCurve3,
  DoubleSide,
  Group,
  MathUtils,
  Mesh,
  MeshBasicMaterial,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  SplineCurve,
  SpriteMaterial,
  SRGBColorSpace,
  TubeGeometry,
  Vector2,
  Vector3,
} from 'three'
import type { CflDesignPathId, CflPart } from '@/data/cfl-era'
import { useQualityRank } from '@/lib/explorer-quality'
import { makeSoftDiscTexture } from '@/lib/scene-textures'
import type { PieceProps } from '../campus/CampusWork'
import type { Action } from '../edison/factory-work'
import { brassTexture, plasterTexture } from '../tungsten/period-textures'
import {
  copperWindingTexture,
  laminatedIronTexture,
  phosphorGrainTexture,
  prismaticGlassTexture,
} from './cfl-textures'
import { CFL_IGNITION_S, cflOutput, type CflRun } from './cfl-simulation'

function profile(points: number[][], steps = 34) {
  return new SplineCurve(points.map(([x, y]) => new Vector2(x, y)))
    .getPoints(steps)
    .map(({ x, y }) => new Vector2(Math.max(0, x), y))
}

function wire(points: [number, number, number][], radius: number, segments = 48) {
  return new TubeGeometry(new CatmullRomCurve3(points.map((p) => new Vector3(...p))), segments, radius, 12)
}

const glassEdges: MeshPhysicalMaterial['onBeforeCompile'] = (shader) => {
  shader.fragmentShader = shader.fragmentShader.replace(
    '#include <opaque_fragment>',
    `
    float rim = pow(1.0 - clamp(dot(normal, normalize(vViewPosition)), 0.0, 1.0), 2.0);
    diffuseColor.a *= 0.42 + 1.38 * rim;
    #include <opaque_fragment>
  `,
  )
}

// Iconic Philips SL-18 outer diffuser profile (160 mm tall, 72 mm max diameter proportions)
const OUTER_BULB_PROFILE = profile([
  [0.141, 0.34],
  [0.149, 0.43],
  [0.149, 0.72],
  [0.133, 0.81],
  [0.072, 0.855],
  [0.0, 0.865],
])

// Standard 75 W GLS pear-shaped envelope
const GLS_PROFILE = profile([
  [0.064, 0.12],
  [0.074, 0.21],
  [0.135, 0.32],
  [0.145, 0.41],
  [0.122, 0.51],
  [0.062, 0.57],
  [0.0, 0.585],
])

// Double-U folded discharge tube (distinct from Hammer's spiral)
const FOLDED_TUBE_POINTS: [number, number, number][] = [
  [-0.068, 0.35, 0.032],
  [-0.068, 0.695, 0.032],
  [-0.045, 0.765, 0.032],
  [-0.022, 0.695, 0.032],
  [-0.022, 0.435, 0.028],
  [0.0, 0.405, 0.0],
  [0.022, 0.435, -0.028],
  [0.022, 0.695, -0.032],
  [0.045, 0.765, -0.032],
  [0.068, 0.695, -0.032],
  [0.068, 0.35, -0.032],
]
const FOLDED_ARC_PATH = new CatmullRomCurve3(FOLDED_TUBE_POINTS.map((point) => new Vector3(...point)))
const FOLDED_TUBE_OUTER = wire(FOLDED_TUBE_POINTS, 0.0225, 64)
const FOLDED_TUBE_PHOSPHOR = wire(FOLDED_TUBE_POINTS, 0.019, 64)
const FOLDED_ARC_CORE = wire(FOLDED_TUBE_POINTS, 0.0085, 64)

const CHOKE_WIRE_A = wire([[-0.03, 0.285, 0.02], [-0.055, 0.32, 0.028], [-0.068, 0.35, 0.032]], 0.004, 16)
const CHOKE_WIRE_B = wire([[0.056, 0.295, 0.032], [0.063, 0.325, 0.0], [0.068, 0.35, -0.032]], 0.004, 16)
const CAP_LEAD_A = wire([[0.048, 0.29, -0.042], [0.03, 0.315, -0.025], [0.015, 0.33, 0]], 0.0028, 12)
const CUTOUT_LEAD = wire([[-0.072, 0.288, -0.032], [-0.052, 0.265, -0.015], [-0.03, 0.255, 0.005]], 0.0028, 12)

const ECON_HOOK = wire(
  [
    [-0.045, 0.23, 0.022],
    [-0.045, 0.56, 0.022],
    [0, 0.625, 0.022],
    [0.045, 0.56, 0.022],
    [0.045, 0.23, 0.022],
  ],
  0.017,
  36,
)
const ECON_HOOK_BACK = wire(
  [
    [-0.045, 0.23, -0.022],
    [-0.045, 0.56, -0.022],
    [0, 0.625, -0.022],
    [0.045, 0.56, -0.022],
    [0.045, 0.23, -0.022],
  ],
  0.017,
  36,
)

const HAMMER_SPIRAL = wire(
  Array.from({ length: 97 }, (_, i) => {
    const t = i / 96
    const angle = t * Math.PI * 2 * 3.5
    const r = 0.088 * (1 - 0.28 * t)
    return [Math.cos(angle) * r, 0.22 + t * 0.38, Math.sin(angle) * r] as [number, number, number]
  }),
  0.0155,
  96,
)

const SCREW_THREAD = wire(
  Array.from({ length: 65 }, (_, i) => {
    const t = i / 64
    const angle = t * Math.PI * 2 * 4.2
    return [Math.cos(angle) * 0.072, 0.026 + t * 0.11, Math.sin(angle) * 0.072] as [number, number, number]
  }),
  0.0065,
  64,
)

const GLS_COIL = wire(
  Array.from({ length: 49 }, (_, i) => {
    const t = i / 48
    const angle = t * Math.PI * 2 * 6
    const arc = Math.sin(t * Math.PI) * 0.032
    return [-0.045 + t * 0.09, 0.37 + arc + Math.cos(angle) * 0.004, Math.sin(angle) * 0.004] as [number, number, number]
  }),
  0.0022,
  48,
)

function createCollarStampTexture() {
  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = 64
  const ctx = canvas.getContext('2d')!
  ctx.fillStyle = '#d4cfc0'
  ctx.fillRect(0, 0, 512, 64)
  ctx.fillStyle = '#3b454c'
  ctx.font = 'bold 20px monospace'
  ctx.textAlign = 'center'
  ctx.fillText('PHILIPS  SL 18W · 240V 50Hz · CRI 80', 256, 39)
  const tex = new CanvasTexture(canvas)
  tex.colorSpace = SRGBColorSpace
  return tex
}

type PickPart = (part: CflPart) => void

function PartGroup({ id, pick, children }: { id: CflPart; pick?: PickPart; children: ReactNode }) {
  return (
    <group
      name={id}
      onClick={
        pick &&
        ((e) => {
          e.stopPropagation()
          pick(id)
        })
      }
    >
      {children}
    </group>
  )
}

function LampCap({ selected }: { selected?: boolean }) {
  return (
    <group name="E27 lamp cap">
      <mesh position-y={0.078}>
        <cylinderGeometry args={[0.071, 0.071, 0.12, 28]} />
        <meshStandardMaterial
          color={selected ? '#ecc674' : '#b7a98a'}
          metalness={0.8}
          roughness={0.26}
          bumpMap={brassTexture()}
          bumpScale={0.0045}
        />
      </mesh>
      <mesh geometry={SCREW_THREAD}>
        <meshStandardMaterial color={selected ? '#f6d280' : '#cbbd9c'} metalness={0.8} roughness={0.24} />
      </mesh>
      {/* Vitrite black glass insulator & soldered brass center eyelet */}
      <mesh position-y={0.014}>
        <cylinderGeometry args={[0.062, 0.036, 0.024, 20]} />
        <meshPhysicalMaterial color="#1f1e1c" roughness={0.38} clearcoat={0.5} />
      </mesh>
      <mesh position-y={0.003}>
        <cylinderGeometry args={[0.024, 0.024, 0.01, 16]} />
        <meshStandardMaterial color="#c9a156" metalness={0.78} roughness={0.24} />
      </mesh>
      {/* Ceramic collar separator above screw shell */}
      <mesh position-y={0.138}>
        <cylinderGeometry args={[0.078, 0.073, 0.014, 24]} />
        <meshStandardMaterial color="#e0dbd0" roughness={0.55} />
      </mesh>
    </group>
  )
}

function GearHousing({ selected, cutaway }: { selected?: boolean; cutaway?: boolean }) {
  const stamp = useMemo(() => createCollarStampTexture(), [])
  useEffect(() => () => stamp.dispose(), [stamp])

  return (
    <group name="Integral housing and mounting plate">
      <mesh position-y={0.24}>
        <cylinderGeometry
          args={[
            0.142,
            0.086,
            0.205,
            32,
            1,
            true,
            cutaway ? Math.PI * 0.58 : 0,
            cutaway ? Math.PI * 0.84 : Math.PI * 2,
          ]}
        />
        <meshStandardMaterial
          color={selected ? '#e6cb96' : '#d2cdbd'}
          roughness={0.48}
          side={DoubleSide}
          bumpMap={plasterTexture(19)}
          bumpScale={0.002}
        />
      </mesh>
      {/* Printed rating collar band */}
      <mesh position-y={0.185} rotation-y={-Math.PI / 2}>
        <cylinderGeometry
          args={[
            0.105,
            0.097,
            0.032,
            32,
            1,
            true,
            cutaway ? Math.PI * 0.58 : 0,
            cutaway ? Math.PI * 0.84 : Math.PI * 2,
          ]}
        />
        <meshStandardMaterial map={stamp} roughness={0.52} side={DoubleSide} />
      </mesh>
      <mesh position-y={0.343} rotation-x={Math.PI / 2}>
        <torusGeometry args={[0.141, 0.009, 8, 32]} />
        <meshStandardMaterial color={selected ? '#e6cb96' : '#beb8a7'} roughness={0.48} />
      </mesh>
      {Array.from({ length: 8 }, (_, i) => {
        const a = (i / 8) * Math.PI * 2
        if (cutaway && Math.sin(a) > 0.1) return null
        return (
          <mesh key={i} position={[Math.sin(a) * 0.136, 0.312, Math.cos(a) * 0.136]} rotation-y={a}>
            <boxGeometry args={[0.022, 0.018, 0.006]} />
            <meshStandardMaterial color="#42423d" roughness={0.72} />
          </mesh>
        )
      })}
      {/* Internal chassis mounting plate & brass terminal rivets */}
      <mesh position-y={0.333}>
        <cylinderGeometry args={[0.131, 0.131, 0.013, 28]} />
        <meshStandardMaterial color={selected ? '#d8b779' : '#969994'} metalness={0.55} roughness={0.4} />
      </mesh>
      {[
        [-0.088, 0.025],
        [0.088, -0.025],
        [0.01, 0.09],
      ].map(([rx, rz], i) => (
        <mesh key={i} position={[rx, 0.341, rz]}>
          <cylinderGeometry args={[0.007, 0.007, 0.006, 10]} />
          <meshStandardMaterial color="#c4a25e" metalness={0.75} roughness={0.28} />
        </mesh>
      ))}
      <mesh geometry={CHOKE_WIRE_A}>
        <meshStandardMaterial color="#b3543a" roughness={0.55} />
      </mesh>
      <mesh geometry={CHOKE_WIRE_B}>
        <meshStandardMaterial color="#4b687c" roughness={0.55} />
      </mesh>
    </group>
  )
}

function ControlGear({
  selected,
  pick,
  preheat,
  preheatProgress = 0,
  released = false,
  magneticHum,
  reducedMotion,
}: {
  selected?: CflPart
  pick?: PickPart
  preheat: boolean
  preheatProgress?: number
  released?: boolean
  magneticHum: boolean
  reducedMotion: boolean
}) {
  const starterGlow = useRef<MeshStandardMaterial>(null)
  const releaseGlow = useRef<MeshBasicMaterial>(null)
  const bimetal = useRef<Group>(null)
  const chokeGroup = useRef<Group>(null)
  const releaseAt = useRef(-1)
  const wasPreheating = useRef(preheat)
  const sparks = useRef<(Mesh | null)[]>([])
  const sparkMaterials = useRef<(MeshBasicMaterial | null)[]>([])
  const quality = useQualityRank()
  const sparkCount = quality === 2 ? 4 : quality === 1 ? 2 : 0
  const starterSegments = quality === 2 ? 28 : quality === 1 ? 20 : 12
  const laminationZ = quality === 2 ? [-0.022, 0, 0.022] : quality === 1 ? [-0.018, 0.018] : [0]
  const ironTex = useMemo(() => laminatedIronTexture(), [])
  const copperTex = useMemo(() => copperWindingTexture(), [])

  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    if (wasPreheating.current && !preheat && released && !reducedMotion) releaseAt.current = t
    wasPreheating.current = preheat
    const sparkAge = t - releaseAt.current
    const sparkLife = 0.14
    const sparkProgress = sparkAge >= 0 && sparkAge < sparkLife ? sparkAge / sparkLife : 1
    const sparkFlash = (1 - sparkProgress) ** 2

    if (starterGlow.current) {
      const pulse = reducedMotion ? 1.8 : 1.1 + 1.5 * Math.abs(Math.sin(t * 23) * Math.cos(t * 7))
      starterGlow.current.emissiveIntensity = preheat
        ? pulse * (1 - MathUtils.smoothstep(preheatProgress, 0, 0.2))
        : 0
    }
    if (bimetal.current) {
      const closure = reducedMotion
        ? Number(preheatProgress >= 0.2)
        : MathUtils.smoothstep(preheatProgress, 0, 0.2)
      const bend = closure * 0.18
      bimetal.current.rotation.z = preheat ? bend : 0
    }
    if (chokeGroup.current) {
      if (magneticHum && !reducedMotion) {
        chokeGroup.current.position.x = -0.028 + Math.sin(t * 74) * 0.0008
        chokeGroup.current.position.z = 0.01 + Math.cos(t * 68) * 0.0008
      } else {
        chokeGroup.current.position.set(-0.028, 0.242, 0.01)
      }
    }
    if (releaseGlow.current) releaseGlow.current.opacity = sparkFlash
    sparks.current.forEach((spark, index) => {
      if (!spark) return
      const material = sparkMaterials.current[index]
      const active = sparkAge >= 0 && sparkAge < sparkLife && !reducedMotion
      spark.visible = active
      if (material) material.opacity = active ? 1 - sparkProgress : 0
      if (!active) return
      const angle = (index / sparkCount) * Math.PI * 2
      const age = sparkAge
      const speed = quality === 2 ? 0.018 : 0.014
      spark.position.set(
        Math.cos(angle) * speed * age,
        Math.sin(angle) * speed * age - 0.018 * age * age,
        Math.sin(angle + 1.2) * 0.001 * sparkProgress,
      )
      spark.scale.setScalar((quality === 2 ? 0.65 : 0.85) * (1 - sparkProgress))
    })
  })

  return (
    <group name="Integral magnetic control gear">
      <PartGroup id="choke" pick={pick}>
        <group ref={chokeGroup} position={[-0.028, 0.242, 0.01]}>
          <mesh>
            <boxGeometry args={[0.084, 0.108, 0.072]} />
            <meshStandardMaterial
              color={selected === 'choke' ? '#e5b96d' : '#7b8285'}
              metalness={0.78}
              roughness={0.34}
              map={ironTex}
              bumpMap={ironTex}
              bumpScale={quality === 2 ? 0.008 : quality === 1 ? 0.005 : 0.0025}
            />
          </mesh>
          {/* Steel lamination grooves & clamping bracket */}
          {laminationZ.map((z) => (
            <mesh key={z} position={[0, 0, z]}>
              <boxGeometry args={[0.086, 0.11, 0.003]} />
              <meshStandardMaterial color="#3c4245" roughness={0.6} />
            </mesh>
          ))}
          <mesh position-y={0.056}>
            <boxGeometry args={[0.092, 0.012, 0.076]} />
            <meshStandardMaterial color="#8f9696" metalness={0.78} roughness={0.3} />
          </mesh>
          <mesh>
            <cylinderGeometry args={[0.037, 0.037, 0.082, 18]} />
            <meshStandardMaterial
              color={selected === 'choke' ? '#f3b76e' : '#d28956'}
              map={copperTex}
              bumpMap={copperTex}
              bumpScale={quality === 2 ? 0.009 : quality === 1 ? 0.006 : 0.003}
              metalness={0.52}
              roughness={0.34}
            />
          </mesh>
        </group>
      </PartGroup>

      <PartGroup id="starter" pick={pick}>
        <group position={[0.056, 0.246, 0.032]}>
          <mesh>
            <cylinderGeometry args={[0.023, 0.023, 0.092, starterSegments]} />
            <meshPhysicalMaterial
              color={selected === 'starter' ? '#f3ca7d' : '#dcd6c4'}
              roughness={0.35}
              transparent
              opacity={0.7}
            />
          </mesh>
          {/* Crimped aluminum top rim & phenolic pin base */}
          <mesh position-y={0.045} rotation-x={Math.PI / 2}>
            <torusGeometry args={[0.022, 0.0025, quality === 2 ? 10 : quality === 1 ? 8 : 6, starterSegments]} />
            <meshStandardMaterial color="#adb3b4" metalness={0.78} roughness={0.28} />
          </mesh>
          <mesh position-y={-0.046}>
            <cylinderGeometry args={[0.024, 0.024, 0.01, starterSegments]} />
            <meshStandardMaterial color="#36322f" roughness={0.72} />
          </mesh>
          <mesh position-y={0.008}>
            <capsuleGeometry args={[0.009, 0.022, 4, quality === 2 ? 16 : quality === 1 ? 12 : 8]} />
            <meshStandardMaterial ref={starterGlow} color="#7a5743" emissive="#ff7f2a" emissiveIntensity={0} />
          </mesh>
          {/* Reconstructed glow-starter contacts: the heated bimetal closes, then releases. */}
          <mesh position={[-0.0005, 0.0111, 0]} rotation-z={0.25}>
            <cylinderGeometry args={[0.0014, 0.0014, 0.02, quality === 2 ? 10 : quality === 1 ? 8 : 6]} />
            <meshStandardMaterial color="#c8c2b0" metalness={0.75} />
          </mesh>
          <mesh position={[-0.003, 0.0208, 0]}>
            <sphereGeometry args={[0.001, quality === 2 ? 10 : quality === 1 ? 8 : 6, 6]} />
            <meshStandardMaterial color="#d3bd89" metalness={0.78} roughness={0.32} />
          </mesh>
          <group ref={bimetal} position={[0, 0.008, 0]}>
            <mesh>
              <boxGeometry args={[0.003, 0.026, 0.002]} />
              <meshStandardMaterial color="#c8c2b0" metalness={0.75} />
            </mesh>
            <mesh position-y={0.013}>
              <sphereGeometry args={[0.0012, quality === 2 ? 10 : quality === 1 ? 8 : 6, 6]} />
              <meshStandardMaterial color="#d3bd89" metalness={0.78} roughness={0.32} />
            </mesh>
          </group>
          <group position={[-0.003, 0.021, 0]} raycast={() => null}>
            <mesh>
              <sphereGeometry args={[0.001, quality === 2 ? 10 : 7, 6]} />
              <meshBasicMaterial
                ref={releaseGlow}
                color="#ffd17b"
                transparent
                opacity={0}
                depthWrite={false}
                toneMapped={false}
              />
            </mesh>
            {Array.from({ length: sparkCount }, (_, index) => (
              <mesh
                key={index}
                ref={(mesh) => { sparks.current[index] = mesh }}
                visible={false}
              >
                {quality === 2 ? (
                  <sphereGeometry args={[0.0007, 8, 6]} />
                ) : (
                  <octahedronGeometry args={[0.0009, 0]} />
                )}
                <meshBasicMaterial
                  ref={(material) => { sparkMaterials.current[index] = material }}
                  color="#ffb45e"
                  transparent
                  opacity={0}
                  depthWrite={false}
                  toneMapped={false}
                />
              </mesh>
            ))}
          </group>
        </group>
      </PartGroup>

      <PartGroup id="capacitor" pick={pick}>
        <group position={[0.048, 0.25, -0.042]}>
          <mesh>
            <boxGeometry args={[0.046, 0.082, 0.038]} />
            <meshStandardMaterial color={selected === 'capacitor' ? '#f3ca7d' : '#3d6b80'} roughness={0.38} />
          </mesh>
          <mesh position-y={0.025}>
            <boxGeometry args={[0.048, 0.012, 0.04]} />
            <meshStandardMaterial color="#d8d4c4" roughness={0.45} />
          </mesh>
        </group>
        <mesh geometry={CAP_LEAD_A}>
          <meshStandardMaterial color="#b2b5b0" metalness={0.7} roughness={0.35} />
        </mesh>
      </PartGroup>

      <PartGroup id="thermalCutout" pick={pick}>
        <group position={[-0.072, 0.288, -0.032]}>
          <mesh>
            <cylinderGeometry args={[0.018, 0.018, 0.022, 14]} />
            <meshStandardMaterial color={selected === 'thermalCutout' ? '#f3ca7d' : '#b96949'} roughness={0.44} />
          </mesh>
          <mesh position-y={0.012}>
            <cylinderGeometry args={[0.013, 0.013, 0.006, 12]} />
            <meshStandardMaterial color="#d7d2c2" metalness={0.5} roughness={0.38} />
          </mesh>
        </group>
        <mesh geometry={CUTOUT_LEAD}>
          <meshStandardMaterial color="#b2b5b0" metalness={0.7} roughness={0.35} />
        </mesh>
      </PartGroup>
    </group>
  )
}

function OuterDiffuser({
  selected,
  cutaway,
  opal,
  output,
  reducedMotion,
}: {
  selected?: boolean
  cutaway?: boolean
  opal?: boolean
  output: number
  reducedMotion?: boolean
}) {
  const envelope = useRef<Group>(null)
  const mat = useRef<MeshPhysicalMaterial>(null)
  const lift = useRef(0)
  const prismTex = useMemo(() => prismaticGlassTexture(), [])
  const opalTex = useMemo(() => phosphorGrainTexture(), [])
  const quality = useQualityRank()
  const fluteCount = quality === 0 ? 0 : quality === 1 ? 8 : 16
  const profileSegments = opal
    ? quality === 2 ? 48 : quality === 1 ? 36 : 24
    : quality === 2 ? 32 : quality === 1 ? 24 : 16
  const baseOpacity = selected ? 0.62 : opal ? 0.78 : 0.46
  useFrame(({ clock }, delta) => {
    if (!envelope.current || cutaway === undefined) return
    const target = cutaway ? 1 : 0
    lift.current = reducedMotion ? target : MathUtils.damp(lift.current, target, 12, delta)
    envelope.current.visible = lift.current < 0.995
    envelope.current.position.set(lift.current * -0.11, lift.current * 0.34, lift.current * 0.06)
    envelope.current.rotation.z = lift.current * -0.18
    if (mat.current) {
      const pulse = selected && !reducedMotion ? 0.88 + 0.12 * Math.sin(clock.elapsedTime * 3.6) : 1
      mat.current.opacity = baseOpacity * pulse * (1 - lift.current)
    }
  })
  return (
    <group ref={envelope} name="SL-18 outer diffuser bulb">
      <mesh renderOrder={3}>
        <latheGeometry args={[OUTER_BULB_PROFILE, profileSegments]} />
        <meshPhysicalMaterial
          ref={mat}
          color={selected ? '#ffe0a3' : opal ? '#efeae0' : '#dce6e3'}
          roughness={opal ? 0.54 : 0.16}
          clearcoat={opal ? 0.25 : 0.85}
          bumpMap={quality === 0 ? undefined : opal ? opalTex : prismTex}
          bumpScale={quality === 2 ? opal ? 0.004 : 0.012 : quality === 1 ? opal ? 0.0025 : 0.006 : 0}
          onBeforeCompile={glassEdges}
          transparent
          opacity={baseOpacity}
          depthWrite={false}
          emissive="#fff3db"
          emissiveIntensity={output * (opal ? 0.65 : 0.38)}
          flatShading={!opal}
        />
      </mesh>
      {/* Internal vertical prism flutes on the prismatic SL-18 diffuser */}
      {!opal &&
        Array.from({ length: fluteCount }, (_, i) => {
          const a = (i / fluteCount) * Math.PI * 2
          return (
            <mesh key={i} position={[Math.sin(a) * 0.145, 0.58, Math.cos(a) * 0.145]} renderOrder={3}>
              <cylinderGeometry args={[0.0035, 0.0035, 0.38, 4]} />
              <meshPhysicalMaterial
                color="#e5efec"
                roughness={0.14}
                transparent
                opacity={0.22}
                depthWrite={false}
              />
            </mesh>
          )
        })}
    </group>
  )
}

export function CflLampModel({
  run,
  cutaway,
  selected,
  pick,
  based = true,
  reducedMotion = false,
}: {
  run?: CflRun
  cutaway?: boolean
  selected?: CflPart
  pick?: PickPart
  based?: boolean
  reducedMotion?: boolean
}) {
  const phosphorMat = useRef<MeshStandardMaterial>(null)
  const arcMat = useRef<MeshBasicMaterial>(null)
  const haloMat = useRef<SpriteMaterial>(null)
  const elecLeft = useRef<MeshStandardMaterial>(null)
  const elecRight = useRef<MeshStandardMaterial>(null)
  const uvMarkers = useRef<(Group | null)[]>([])
  const glowTex = useMemo(() => makeSoftDiscTexture(), [])
  const phosphorTex = useMemo(() => phosphorGrainTexture(), [])
  const quality = useQualityRank()
  const markerCount = quality === 2 ? 3 : quality === 1 ? 1 : 0
  const output = run ? cflOutput(run) : 0
  const preheat = run?.starterPhase === 'preheat'
  const ignited = run?.starterPhase === 'ignited'
  const preheatProgress = preheat ? MathUtils.clamp((run?.elapsed ?? 0) / CFL_IGNITION_S, 0, 1) : 0
  const opal = run?.variant === 'uk-1980-opal'
  const magnetic = Boolean(run?.power && run.variant !== 'us-1985-electronic')

  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    const afterStrike = run && ignited ? Math.max(0, run.elapsed - CFL_IGNITION_S) : 99
    const strikeFlash = ignited && !reducedMotion ? Math.max(0, 1 - afterStrike / 0.38) ** 2 : 0
    const pulse =
      run?.show100Hz && ignited && run.variant !== 'us-1985-electronic' && !reducedMotion
        ? 0.8 + 0.2 * Math.sin(t * 38)
        : 1
    const selectPulse = !reducedMotion ? 0.88 + 0.12 * Math.sin(t * 4) : 1

    if (phosphorMat.current) {
      phosphorMat.current.emissiveIntensity = (output * 2.15 + strikeFlash * 1.1) * pulse
    }
    if (arcMat.current) {
      arcMat.current.opacity = ignited ? Math.min(1, (0.32 + 0.45 * output + strikeFlash * 0.5) * pulse) : 0
    }
    if (haloMat.current) {
      haloMat.current.opacity = ignited
        ? Math.min(0.45, (0.08 + 0.22 * output + strikeFlash * 0.16) * pulse)
        : preheat
          ? 0.04 + 0.02 * Math.sin(t * 16)
          : 0
    }
    const elecGlow = preheat ? (reducedMotion ? 2.8 : 2.1 + 1.1 * Math.sin(t * 14)) : output * 0.45
    if (elecLeft.current) elecLeft.current.emissiveIntensity = elecGlow * (selected === 'electrodes' ? selectPulse : 1)
    if (elecRight.current) elecRight.current.emissiveIntensity = elecGlow * (selected === 'electrodes' ? selectPulse : 1)
    const markersVisible = Boolean(cutaway && run?.power && ignited)
    uvMarkers.current.forEach((marker, index) => {
      if (!marker) return
      marker.visible = markersVisible
      if (!markersVisible) return
      const phase = MathUtils.pingpong(
        (reducedMotion ? 0 : (run?.elapsed ?? 0) * 0.08) + (index + 0.5) / markerCount,
        1,
      )
      FOLDED_ARC_PATH.getPointAt(phase, marker.position)
      if (!reducedMotion) {
        marker.rotation.set(t * 3.2 + index, t * 2.5, index)
      }
      marker.scale.setScalar(0.7 + output * 0.35)
    })
  })

  return (
    <group>
      {based && (
        <PartGroup id="cap" pick={pick}>
          <LampCap selected={selected === 'cap'} />
        </PartGroup>
      )}
      <PartGroup id="housing" pick={pick}>
        <GearHousing selected={selected === 'housing'} cutaway={cutaway} />
      </PartGroup>
      <ControlGear
        selected={selected}
        pick={pick}
        preheat={preheat && run?.variant !== 'us-1985-electronic'}
        preheatProgress={preheatProgress}
        released={ignited}
        magneticHum={magnetic}
        reducedMotion={reducedMotion}
      />
      <PartGroup id="electrodes" pick={pick}>
        {[-1, 1].map((side) => (
          <group key={side} position={[side * 0.068, 0.365, side * -0.032]}>
            {/* Glass pinch seal around electrode stem */}
            <mesh position-y={-0.015}>
              <boxGeometry args={[0.026, 0.028, 0.014]} />
              <meshPhysicalMaterial color="#cbe0dd" roughness={0.18} transparent opacity={0.55} />
            </mesh>
            <mesh>
              <cylinderGeometry args={[0.0085, 0.011, 0.048, 10]} />
              <meshStandardMaterial
                color={selected === 'electrodes' ? '#f2c16b' : '#7b8082'}
                metalness={0.7}
                roughness={0.35}
                emissive="#ff7b3b"
                emissiveIntensity={preheat ? 2.6 : output * 0.35}
              />
            </mesh>
            <mesh position-y={0.025} rotation-x={Math.PI / 2}>
              <torusGeometry args={[0.007, 0.0022, 6, 12]} />
              <meshStandardMaterial
                ref={side < 0 ? elecLeft : elecRight}
                color="#9ca1a3"
                metalness={0.7}
                emissive="#ff8540"
                emissiveIntensity={preheat ? 3.0 : output * 0.45}
              />
            </mesh>
          </group>
        ))}
      </PartGroup>
      <PartGroup id="phosphor" pick={pick}>
        <mesh geometry={FOLDED_TUBE_PHOSPHOR}>
          <meshStandardMaterial
            ref={phosphorMat}
            color={selected === 'phosphor' ? '#f8dc9d' : '#f4efe2'}
            map={phosphorTex}
            bumpMap={quality === 2 ? phosphorTex : undefined}
            bumpScale={quality === 2 ? 0.006 : 0}
            emissiveMap={quality > 0 ? phosphorTex : undefined}
            roughness={0.68}
            emissive="#fff2d6"
            emissiveIntensity={output * 2.15}
          />
        </mesh>
      </PartGroup>
      {ignited && (
        <mesh geometry={FOLDED_ARC_CORE} raycast={() => null}>
          <meshBasicMaterial
            ref={arcMat}
            color="#cde6ff"
            transparent
            opacity={0.5}
            depthWrite={false}
            toneMapped={false}
          />
        </mesh>
      )}
      {cutaway && Array.from({ length: markerCount }, (_, index) => (
        <group
          key={index}
          ref={(grp) => { uvMarkers.current[index] = grp }}
          visible={false}
          raycast={() => null}
          renderOrder={4}
        >
          <mesh>
            <octahedronGeometry args={[quality === 2 ? 0.0058 : 0.007, 0]} />
            <meshBasicMaterial color="#e1d3ff" toneMapped={false} depthWrite={false} />
          </mesh>
          {quality === 2 && (
            <mesh rotation-x={Math.PI / 2}>
              <torusGeometry args={[0.011, 0.0014, 6, 16]} />
              <meshBasicMaterial color="#9fd4ff" transparent opacity={0.75} toneMapped={false} depthWrite={false} />
            </mesh>
          )}
        </group>
      ))}
      <sprite position={[0, 0.58, 0]} scale={[0.42, 0.54, 1]} renderOrder={5} raycast={() => null}>
        <spriteMaterial
          ref={haloMat}
          map={glowTex}
          color="#fff3d6"
          transparent
          opacity={0}
          depthWrite={false}
          toneMapped={false}
        />
      </sprite>
      <PartGroup id="tube" pick={pick}>
        <mesh geometry={FOLDED_TUBE_OUTER} renderOrder={2}>
          <meshPhysicalMaterial
            color={selected === 'tube' ? '#ffdfa0' : '#d6e7e5'}
            roughness={0.14}
            clearcoat={0.8}
            onBeforeCompile={glassEdges}
            transparent
            opacity={0.34}
            depthWrite={false}
          />
        </mesh>
        {/* Tipped-off glass exhaust pip on the discharge tube bridge */}
        <mesh position={[0, 0.405, 0.025]} rotation-x={Math.PI / 2}>
          <coneGeometry args={[0.008, 0.022, 10]} />
          <meshPhysicalMaterial color="#d2e4e2" roughness={0.15} transparent opacity={0.55} />
        </mesh>
      </PartGroup>
      <PartGroup id="outerBulb" pick={cutaway ? undefined : pick}>
        <OuterDiffuser
          selected={selected === 'outerBulb'}
          cutaway={cutaway}
          opal={opal}
          output={output}
          reducedMotion={reducedMotion}
        />
      </PartGroup>
    </group>
  )
}

export function GlsReferenceBulb({ lit, reducedMotion = false }: { lit: boolean; reducedMotion?: boolean }) {
  const coilMat = useRef<MeshStandardMaterial>(null)
  const glassMat = useRef<MeshPhysicalMaterial>(null)
  const haloMat = useRef<SpriteMaterial>(null)
  const glowTex = useMemo(() => makeSoftDiscTexture(), [])
  const warmth = useRef(0)

  useFrame((_, delta) => {
    const target = lit ? 1 : 0
    warmth.current = reducedMotion ? target : MathUtils.damp(warmth.current, target, 14, delta)
    if (coilMat.current) coilMat.current.emissiveIntensity = warmth.current * 4.2
    if (glassMat.current) glassMat.current.emissiveIntensity = warmth.current * 0.95
    if (haloMat.current) haloMat.current.opacity = warmth.current * 0.2
  })

  return (
    <group name="75 W GLS incandescent comparator">
      <LampCap />
      <mesh position-y={0.22}>
        <cylinderGeometry args={[0.012, 0.022, 0.16, 12]} />
        <meshPhysicalMaterial color="#d2e4e1" roughness={0.15} transparent opacity={0.48} />
      </mesh>
      <mesh position-y={0.3}>
        <boxGeometry args={[0.032, 0.028, 0.012]} />
        <meshPhysicalMaterial color="#cbe0dd" roughness={0.18} transparent opacity={0.52} />
      </mesh>
      {[-1, 1].map((side) => (
        <mesh key={side} position={[side * 0.032, 0.28, 0]} rotation-z={side * -0.18}>
          <cylinderGeometry args={[0.0022, 0.0022, 0.18, 6]} />
          <meshStandardMaterial color="#8f918d" metalness={0.7} />
        </mesh>
      ))}
      <mesh position={[0, 0.345, 0]}>
        <cylinderGeometry args={[0.0014, 0.0014, 0.09, 6]} />
        <meshStandardMaterial color="#8f918d" metalness={0.7} />
      </mesh>
      <mesh geometry={GLS_COIL}>
        <meshStandardMaterial ref={coilMat} color="#46423d" emissive="#ffc266" emissiveIntensity={0} />
      </mesh>
      <sprite position={[0, 0.38, 0]} scale={[0.38, 0.38, 1]} renderOrder={5} raycast={() => null}>
        <spriteMaterial
          ref={haloMat}
          map={glowTex}
          color="#ffd082"
          transparent
          opacity={0}
          depthWrite={false}
          toneMapped={false}
        />
      </sprite>
      <mesh renderOrder={3}>
        <latheGeometry args={[GLS_PROFILE, 32]} />
        <meshPhysicalMaterial
          ref={glassMat}
          color="#f6efe2"
          roughness={0.28}
          clearcoat={0.75}
          onBeforeCompile={glassEdges}
          transparent
          opacity={0.42}
          depthWrite={false}
          emissive="#ffcf86"
          emissiveIntensity={0}
        />
      </mesh>
    </group>
  )
}

export function CflDesignPathModel({
  path,
  highlighted,
  reducedMotion = false,
}: {
  path: CflDesignPathId
  highlighted: boolean
  reducedMotion?: boolean
}) {
  const turntable = useRef<Group>(null)
  useFrame(({ clock }, delta) => {
    if (!turntable.current || reducedMotion) return
    if (highlighted) {
      turntable.current.rotation.y += Math.min(delta, 0.1) * 0.55
      turntable.current.position.y = Math.sin(clock.elapsedTime * 2.4) * 0.012
    } else {
      turntable.current.rotation.y = MathUtils.damp(turntable.current.rotation.y, 0, 6, delta)
      turntable.current.position.y = MathUtils.damp(turntable.current.position.y, 0, 8, delta)
    }
  })
  const accent = highlighted ? '#ffd48d' : '#c8c3b3'
  if (path === 'sl18') {
    return (
      <group ref={turntable} scale={0.62}>
        <CflLampModel cutaway reducedMotion={reducedMotion} />
      </group>
    )
  }
  if (path === 'econ-nova') {
    return (
      <group ref={turntable} scale={0.76}>
        <LampCap selected={highlighted} />
        <mesh position-y={0.21}>
          <cylinderGeometry args={[0.095, 0.072, 0.16, 20]} />
          <meshStandardMaterial color={accent} roughness={0.5} />
        </mesh>
        <mesh position-y={0.295}>
          <cylinderGeometry args={[0.076, 0.076, 0.022, 18]} />
          <meshStandardMaterial color="#3c4246" roughness={0.55} />
        </mesh>
        <mesh geometry={ECON_HOOK}>
          <meshStandardMaterial color="#f2ede0" roughness={0.42} />
        </mesh>
        <mesh geometry={ECON_HOOK_BACK}>
          <meshStandardMaterial color="#f2ede0" roughness={0.42} />
        </mesh>
      </group>
    )
  }
  return (
    <group ref={turntable} scale={0.76}>
      <mesh position-y={0.11}>
        <cylinderGeometry args={[0.068, 0.068, 0.16, 20]} />
        <meshStandardMaterial color={highlighted ? '#dcb97a' : '#7b7c77'} metalness={0.65} roughness={0.38} />
      </mesh>
      <mesh geometry={HAMMER_SPIRAL}>
        <meshPhysicalMaterial
          color="#dce9e7"
          roughness={0.16}
          clearcoat={0.8}
          onBeforeCompile={glassEdges}
          transparent
          opacity={0.68}
        />
      </mesh>
    </group>
  )
}

export function CflJobPiece({
  part,
  slot,
  coated,
  wired,
  based,
  action,
  fraction,
  reducedMotion,
}: PieceProps & {
  coated: boolean
  wired: boolean
  based: boolean
  action: Action | null
  fraction: RefObject<number>
  reducedMotion: boolean
}) {
  const piece = useRef<Group>(null)
  const coatMesh = useRef<Mesh>(null)
  const dummyRun = useMemo<CflRun>(
    () => ({
      power: false,
      starterPhase: 'off',
      elapsed: 0,
      warmth: 0,
      show100Hz: false,
      variant: 'uk-1980-prismatic',
    }),
    [],
  )

  useFrame(() => {
    const t = reducedMotion ? 1 : MathUtils.smoothstep(fraction.current, 0.1, 0.92)
    if (coatMesh.current && action?.effect === 'coat') {
      coatMesh.current.scale.set(1, Math.max(0.05, t), 1)
    }
    if (!piece.current || reducedMotion) return
    if (action?.slot === 'cflTubeJig' && action.effect === 'coat') {
      piece.current.rotation.z = Math.sin(t * Math.PI) * 0.18
      piece.current.position.y = -0.25 + Math.sin(t * Math.PI) * 0.04
    } else if (slot === 'cflCapJig' && action?.effect === 'solder') {
      piece.current.position.set(0.45 * t, 0.09 * Math.sin(t * Math.PI), -0.12 * t)
      piece.current.rotation.y = t * Math.PI * 3
    } else if (slot === 'cflGearJig' && action?.effect === 'fit') {
      piece.current.position.set(0, -0.15 + 0.14 * (1 - t), 0)
    } else if (slot === 'cflHousingJig' && action?.effect === 'seal') {
      piece.current.position.set(0, -0.14 + 0.16 * (1 - t), 0)
    }
  })

  if (part === 'lamp') {
    return <CflLampModel run={dummyRun} based={based} reducedMotion={reducedMotion} />
  }
  if (part === 'cflCap') {
    return (
      <group ref={piece}>
        <LampCap />
      </group>
    )
  }
  if (part === 'cflHousing') {
    return (
      <group ref={piece} position={[0, -0.14, 0]}>
        <GearHousing cutaway />
        <OuterDiffuser output={0} />
      </group>
    )
  }
  if (part === 'cflGear') {
    return (
      <group ref={piece} position={[0, -0.15, 0]}>
        <GearHousing cutaway />
        <ControlGear preheat={false} magneticHum={false} reducedMotion={reducedMotion} />
      </group>
    )
  }
  if (part === 'cflSubassembly' || (wired && slot === 'cflGearJig')) {
    return (
      <group ref={piece} position={[0, -0.15, 0]}>
        <GearHousing cutaway />
        <ControlGear preheat={false} magneticHum={false} reducedMotion={reducedMotion} />
        <mesh geometry={FOLDED_TUBE_PHOSPHOR}>
          <meshStandardMaterial color="#f4efe2" roughness={0.6} />
        </mesh>
      </group>
    )
  }
  const hasPhosphor = part === 'cflPhosphorTube' || coated || action?.effect === 'coat'
  return (
    <group ref={piece} position={[0, -0.25, 0]}>
      {hasPhosphor && (
        <mesh ref={coatMesh} geometry={FOLDED_TUBE_PHOSPHOR}>
          <meshStandardMaterial color="#f4efe2" roughness={0.62} />
        </mesh>
      )}
      <mesh geometry={FOLDED_TUBE_OUTER}>
        <meshPhysicalMaterial
          color="#d6e7e5"
          roughness={0.14}
          onBeforeCompile={glassEdges}
          transparent
          opacity={0.42}
          depthWrite={false}
        />
      </mesh>
    </group>
  )
}
