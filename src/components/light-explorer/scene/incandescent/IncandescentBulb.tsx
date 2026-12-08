import { useMemo, useRef, type ReactNode } from 'react'
import { useFrame } from '@react-three/fiber'
import {
  CatmullRomCurve3,
  DoubleSide,
  type Group,
  MathUtils,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  PointLight,
  SplineCurve,
  TubeGeometry,
  Vector2,
  Vector3,
} from 'three'
import { SAFE_OPERATING_HEAT } from '@/lib/explorer-physics'
import type { IncandescentPart } from '@/data/incandescent-era'
import { coiledCoilPath } from '@/lib/coiled-coil'
import { makePipkinEtchTexture, makeSoftDiscTexture } from '@/lib/scene-textures'
import { useQualityRank } from '@/lib/explorer-quality'
import { motionPref } from '@/lib/motion-preference'
import type { PieceProps } from '../campus/CampusWork'
import { Block } from '../WorkshopAvatar'
import { brassTexture } from '../tungsten/period-textures'
import { type IncRun } from './incandescent-simulation'

function profile(points: number[][], steps = 36) {
  return new SplineCurve(points.map(([x, y]) => new Vector2(x, y)))
    .getPoints(steps)
    .map(({ x, y }) => new Vector2(Math.max(0, x), y))
}

function wire(points: [number, number, number][], radius: number, segments = 32) {
  return new TubeGeometry(new CatmullRomCurve3(points.map((p) => new Vector3(...p))), segments, radius, 10)
}

const frostedRimShader: MeshPhysicalMaterial['onBeforeCompile'] = (shader) => {
  shader.fragmentShader = shader.fragmentShader.replace(
    '#include <opaque_fragment>',
    `
    float rim = pow(1.0 - clamp(dot(normal, normalize(vViewPosition)), 0.0, 1.0), 1.8);
    diffuseColor.a = clamp(diffuseColor.a * (0.65 + 0.72 * rim), 0.14, 0.96);
    #include <opaque_fragment>
  `,
  )
}

// Smooth tipless A-19 profile (top crown has zero exhaust tip per US 1,423,956).
const A19_OUTER_PROFILE = profile([
  [0.058, 0.13],
  [0.064, 0.21],
  [0.105, 0.30],
  [0.142, 0.41],
  [0.145, 0.50],
  [0.122, 0.60],
  [0.068, 0.655],
  [0.0, 0.67],
])

// Flared stem + pinch press profile sitting inside neck.
const TIPLESS_STEM_PROFILE = profile([
  [0.056, 0.14],
  [0.044, 0.21],
  [0.024, 0.31],
  [0.011, 0.39],
  [0.004, 0.42],
  [0.0, 0.425],
])

// Screw base brass threads & collar
const EDISON_CAP_PROFILE = profile([
  [0.0, 0.0],
  [0.036, 0.014],
  [0.054, 0.035],
  [0.055, 0.06],
  [0.059, 0.08],
  [0.055, 0.10],
  [0.061, 0.125],
  [0.061, 0.155],
])

const LEAD_LEFT = wire([[-0.018, 0.16, 0], [-0.022, 0.27, 0], [-0.038, 0.36, 0], [-0.044, 0.435, 0]], 0.0028)
const LEAD_RIGHT = wire([[0.018, 0.16, 0], [0.022, 0.27, 0], [0.038, 0.36, 0], [0.044, 0.435, 0]], 0.0028)
const DUMET_LEFT = wire([[-0.019, 0.24, 0], [-0.021, 0.29, 0]], 0.0038, 12)
const DUMET_RIGHT = wire([[0.019, 0.24, 0], [0.021, 0.29, 0]], 0.0038, 12)
const SUPPORT_CANE = wire([[0, 0.31, 0], [0, 0.47, 0]], 0.0032, 12)
const SUPPORT_HOOK_A = wire([[0, 0.46, 0], [-0.024, 0.48, 0.018], [-0.016, 0.468, 0.012]], 0.0017, 14)
const SUPPORT_HOOK_B = wire([[0, 0.46, 0], [0.024, 0.48, -0.018], [0.016, 0.468, -0.012]], 0.0017, 14)

// Single-coil arch curve (for 1918–1933 comparison)
function singleCoilCurve(start: Vector3, end: Vector3, radius: number, turns: number) {
  const axis = end.clone().sub(start).normalize()
  const perp = Math.abs(axis.z) > 0.9 ? new Vector3(1, 0, 0) : new Vector3(0, 0, 1)
  const radial = perp.cross(axis).normalize()
  const lateral = axis.clone().cross(radial)
  const points = Array.from({ length: 161 }, (_, i) => {
    const f = i / 160
    const a = f * Math.PI * 2 * turns
    const taper = Math.min(1, f * 16, (1 - f) * 16)
    return start.clone().lerp(end, f)
      .addScaledVector(radial, taper * radius * Math.cos(a))
      .addScaledVector(lateral, taper * radius * Math.sin(a))
  })
  return new CatmullRomCurve3(points)
}

const DOUBLE_COIL_LEFT = new TubeGeometry(
  coiledCoilPath(new Vector3(-0.044, 0.435, 0), new Vector3(-0.014, 0.472, 0.012), 0.009, 0.0028),
  140,
  0.0016,
  6,
)
const DOUBLE_COIL_RIGHT = new TubeGeometry(
  coiledCoilPath(new Vector3(0.014, 0.472, -0.012), new Vector3(0.044, 0.435, 0), 0.009, 0.0028),
  140,
  0.0016,
  6,
)
const DOUBLE_COIL_ARCH = new TubeGeometry(
  coiledCoilPath(new Vector3(-0.014, 0.472, 0.012), new Vector3(0.014, 0.472, -0.012), 0.009, 0.0028),
  100,
  0.0016,
  6,
)

const SINGLE_COIL_LEFT = new TubeGeometry(
  singleCoilCurve(new Vector3(-0.044, 0.435, 0), new Vector3(0, 0.515, 0), 0.006, 22),
  96,
  0.0015,
  6,
)
const SINGLE_COIL_RIGHT = new TubeGeometry(
  singleCoilCurve(new Vector3(0, 0.515, 0), new Vector3(0.044, 0.435, 0), 0.006, 22),
  96,
  0.0015,
  6,
)

function PartTap({
  part,
  onSelect,
  children,
}: {
  part: IncandescentPart
  onSelect?: (part: IncandescentPart) => void
  children: ReactNode
}) {
  return (
    <group
      onClick={
        onSelect
          ? (event) => {
              event.stopPropagation()
              onSelect(part)
            }
          : undefined
      }
    >
      {children}
    </group>
  )
}

/** Authentic 1936 Tipless Inside-Frosted A-19 Coiled-Coil Incandescent Bulb */
export function IncandescentBulbModel({
  run,
  selected,
  cutaway,
  scale = 1,
  onSelect,
}: {
  run: IncRun
  selected?: IncandescentPart
  cutaway?: boolean
  scale?: number
  onSelect?: (part: IncandescentPart) => void
}) {
  const brass = useMemo(() => brassTexture(), [])
  const haloTex = useMemo(() => makeSoftDiscTexture(), [])
  const quality = useQualityRank()
  const etch = useMemo(() => quality === 0 ? undefined : makePipkinEtchTexture(quality === 2 ? 256 : 128), [quality])
  const coilMat = useRef<MeshStandardMaterial>(null)
  const glassMat = useRef<MeshPhysicalMaterial>(null)
  const light = useRef<PointLight>(null)
  const gasTracers = useRef<(Group | null)[]>([])
  const gasFlowTime = useRef(0)
  const tracerCount = quality === 2 ? 8 : quality === 1 ? 4 : 1
  const heatNorm = run.broken ? 0 : MathUtils.clamp(run.heat / SAFE_OPERATING_HEAT, 0, 1.35)
  const traceGas = run.power && run.gasFill > 0.5 && heatNorm > 0.08 && !run.broken && (cutaway || selected === 'inc-gas-fill')

  const focus = (part: IncandescentPart) => !selected || selected === part
  const tint = (part: IncandescentPart) => (selected === part ? '#ffcf86' : '#000000')

  useFrame((_, delta) => {
    const lum = Math.pow(heatNorm, 2.6)
    if (traceGas && quality > 0 && !motionPref.reduced) gasFlowTime.current += Math.min(delta, 0.06)
    if (coilMat.current) {
      coilMat.current.emissive.setRGB(1.0, MathUtils.lerp(0.32, 0.88, Math.min(1, heatNorm)), MathUtils.lerp(0.06, 0.62, Math.max(0, heatNorm - 0.35)))
      coilMat.current.emissiveIntensity = run.broken ? 0 : lum * 5.8
    }
    if (glassMat.current) {
      const dark = run.blackening
      const baseLum = run.insideFrost ? lum * 0.65 : lum * 0.25
      glassMat.current.emissive.set('#ffcf84')
      glassMat.current.emissiveIntensity = Math.max(0, baseLum * (1 - dark * 0.7))
      glassMat.current.color.setRGB(
        MathUtils.lerp(run.insideFrost ? 0.94 : 0.88, 0.24, dark),
        MathUtils.lerp(run.insideFrost ? 0.93 : 0.92, 0.21, dark),
        MathUtils.lerp(run.insideFrost ? 0.9 : 0.94, 0.19, dark),
      )
    }
    if (light.current) {
      light.current.intensity = lum * (run.watts / 60) * 3.8 * (1 - run.blackening * 0.55)
    }
    if (quality > 0) {
      gasTracers.current.forEach((tracer, index) => {
        if (!tracer) return
        tracer.visible = traceGas
        if (!traceGas) return
        const phase = (motionPref.reduced ? 0 : gasFlowTime.current * (0.06 + Math.min(heatNorm, 1) * 0.025)) + index / tracerCount
        const angle = phase * Math.PI * 2
        const radius = 0.028 + 0.04 * (0.5 - 0.5 * Math.cos(angle))
        const around = angle * 0.45 + index * 2.4
        tracer.position.set(Math.cos(around) * radius, 0.485 + 0.09 * Math.sin(angle), Math.sin(around) * radius)
        tracer.scale.setScalar(MathUtils.lerp(0.78, 1, Math.min(heatNorm, 1)))
      })
    }
  })

  const showGlass = !cutaway || selected === 'inc-frost-envelope' || selected === 'inc-gas-fill'
  const frostedOpacity = cutaway ? 0.24 : run.insideFrost ? 0.76 : 0.22

  return (
    <group scale={scale}>
      <pointLight ref={light} position={[0, 0.47, 0]} color="#ffd593" distance={5.2} intensity={0} />

      {/* 1. Brass Edison screw cap & phenolic cement neck */}
      {focus('inc-base') && (
        <PartTap part="inc-base" onSelect={onSelect}>
          <mesh>
            <latheGeometry args={[EDISON_CAP_PROFILE, quality === 2 ? 40 : quality === 1 ? 28 : 16]} />
            <meshStandardMaterial
              color="#cda456"
              map={brass}
              metalness={0.82}
              roughness={0.34}
              emissive={tint('inc-base')}
              emissiveIntensity={0.45}
            />
          </mesh>
          <mesh position-y={0.145}>
            <cylinderGeometry args={[0.062, 0.061, 0.028, 24]} />
            <meshStandardMaterial color="#3c261c" roughness={0.62} />
          </mesh>
          <mesh position-y={0.008}>
            <cylinderGeometry args={[0.022, 0.018, 0.014, 16]} />
            <meshStandardMaterial color="#252321" roughness={0.5} />
          </mesh>
        </PartTap>
      )}

      {/* 2. Tipless flared stem & internal central exhaust stub (no crown tip!) */}
      {focus('inc-tipless-stem') && (
        <PartTap part="inc-tipless-stem" onSelect={onSelect}>
          <mesh>
            <latheGeometry args={[TIPLESS_STEM_PROFILE, quality === 2 ? 36 : quality === 1 ? 24 : 14]} />
            <meshPhysicalMaterial
              color="#c8e2ea"
              roughness={0.16}
              transparent
              opacity={0.58}
              emissive={tint('inc-tipless-stem')}
              emissiveIntensity={0.55}
            />
          </mesh>
          {/* Central internal exhaust bore sealed flush at press */}
          <mesh position-y={0.28}>
            <cylinderGeometry args={[0.0055, 0.007, 0.26, 10]} />
            <meshPhysicalMaterial color="#b4d5de" transparent opacity={0.48} roughness={0.2} />
          </mesh>
        </PartTap>
      )}

      {/* 3. Dumet copper-clad nickel-iron hermetic lead wires */}
      {focus('inc-dumet-leads') && (
        <PartTap part="inc-dumet-leads" onSelect={onSelect}>
          <mesh geometry={LEAD_LEFT}>
            <meshStandardMaterial color="#b4bcc2" metalness={0.65} roughness={0.35} emissive={tint('inc-dumet-leads')} emissiveIntensity={0.5} />
          </mesh>
          <mesh geometry={LEAD_RIGHT}>
            <meshStandardMaterial color="#b4bcc2" metalness={0.65} roughness={0.35} emissive={tint('inc-dumet-leads')} emissiveIntensity={0.5} />
          </mesh>
          <mesh geometry={DUMET_LEFT}>
            <meshStandardMaterial color="#c46b42" metalness={0.74} roughness={0.32} emissive={tint('inc-dumet-leads')} emissiveIntensity={0.55} />
          </mesh>
          <mesh geometry={DUMET_RIGHT}>
            <meshStandardMaterial color="#c46b42" metalness={0.74} roughness={0.32} emissive={tint('inc-dumet-leads')} emissiveIntensity={0.55} />
          </mesh>
        </PartTap>
      )}

      {/* 4. Central glass arbor cane & molybdenum support hooks */}
      {focus('inc-supports') && (
        <PartTap part="inc-supports" onSelect={onSelect}>
          <mesh geometry={SUPPORT_CANE}>
            <meshPhysicalMaterial color="#d2e7ec" transparent opacity={0.65} roughness={0.15} />
          </mesh>
          <mesh position-y={0.468}>
            <sphereGeometry args={[0.007, 10, 8]} />
            <meshPhysicalMaterial color="#d2e7ec" transparent opacity={0.78} roughness={0.15} />
          </mesh>
          <mesh geometry={SUPPORT_HOOK_A}>
            <meshStandardMaterial color="#a8b4be" metalness={0.72} roughness={0.35} emissive={tint('inc-supports')} emissiveIntensity={0.55} />
          </mesh>
          <mesh geometry={SUPPORT_HOOK_B}>
            <meshStandardMaterial color="#a8b4be" metalness={0.72} roughness={0.35} emissive={tint('inc-supports')} emissiveIntensity={0.55} />
          </mesh>
        </PartTap>
      )}

      {/* 5. Coiled-coil OR single-coil non-sag tungsten filament */}
      {focus('inc-coiled-coil') && !run.broken && (
        <PartTap part="inc-coiled-coil" onSelect={onSelect}>
          {run.coil === 'double-coil' ? (
            <>
              <mesh geometry={DOUBLE_COIL_LEFT}>
                <meshStandardMaterial ref={coilMat} color="#969ea6" metalness={0.72} roughness={0.32} />
              </mesh>
              <mesh geometry={DOUBLE_COIL_ARCH}>
                <meshStandardMaterial color="#969ea6" emissive={run.power ? '#ffbe66' : '#000000'} emissiveIntensity={run.power ? Math.pow(Math.max(0, run.heat / SAFE_OPERATING_HEAT), 2.5) * 5.2 : 0} metalness={0.72} roughness={0.32} />
              </mesh>
              <mesh geometry={DOUBLE_COIL_RIGHT}>
                <meshStandardMaterial color="#969ea6" emissive={run.power ? '#ffbe66' : '#000000'} emissiveIntensity={run.power ? Math.pow(Math.max(0, run.heat / SAFE_OPERATING_HEAT), 2.5) * 5.2 : 0} metalness={0.72} roughness={0.32} />
              </mesh>
            </>
          ) : (
            <>
              <mesh geometry={SINGLE_COIL_LEFT}>
                <meshStandardMaterial ref={coilMat} color="#969ea6" metalness={0.72} roughness={0.32} />
              </mesh>
              <mesh geometry={SINGLE_COIL_RIGHT}>
                <meshStandardMaterial color="#969ea6" emissive={run.power ? '#ffbe66' : '#000000'} emissiveIntensity={run.power ? Math.pow(Math.max(0, run.heat / SAFE_OPERATING_HEAT), 2.5) * 4.4 : 0} metalness={0.72} roughness={0.32} />
              </mesh>
            </>
          )}
        </PartTap>
      )}

      {/* 6. Invisible argon-rich fill; selected-part tint only */}
      {focus('inc-gas-fill') && (
        <PartTap part="inc-gas-fill" onSelect={onSelect}>
          <sprite position={[0, 0.48, 0]} scale={[0.26, 0.26, 1]}>
            <spriteMaterial
              map={haloTex}
              color={run.gasFill > 0.5 ? '#c6dced' : '#585860'}
              transparent
              opacity={selected === 'inc-gas-fill' ? 0.52 : 0}
              depthWrite={false}
            />
          </sprite>
          {Array.from({ length: tracerCount }, (_, index) => (
            <group
              key={index}
              ref={(group) => { gasTracers.current[index] = group }}
              position={quality === 0 ? [0, 0.485, 0.028] : undefined}
              visible={quality === 0 ? traceGas : false}
            >
              <sprite scale={[quality === 2 ? 0.026 : 0.032, quality === 2 ? 0.026 : 0.032, 1]}>
                <spriteMaterial map={haloTex} color="#c6dced" transparent opacity={selected === 'inc-gas-fill' ? 0.68 : 0.42} depthWrite={false} />
              </sprite>
              <mesh>
                <sphereGeometry args={[quality === 2 ? 0.0028 : 0.0035, quality === 2 ? 8 : 6, quality === 2 ? 6 : 4]} />
                <meshBasicMaterial color="#eaf6fa" toneMapped={false} />
              </mesh>
            </group>
          ))}
        </PartTap>
      )}

      {/* 7. Smooth tipless A-19 Pipkin inside-frosted envelope */}
      {showGlass && focus('inc-frost-envelope') && (
        <PartTap part="inc-frost-envelope" onSelect={onSelect}>
          <mesh>
            <latheGeometry args={[A19_OUTER_PROFILE, quality === 2 ? 64 : quality === 1 ? 36 : 24]} />
            <meshPhysicalMaterial
              ref={glassMat}
              color={run.insideFrost ? '#f0ede5' : '#deedf2'}
              roughness={run.insideFrost && !cutaway ? 0.42 : 0.09}
              bumpMap={run.insideFrost ? etch : undefined}
              bumpScale={quality === 2 ? 0.0025 : 0.0015}
              metalness={0.02}
              clearcoat={0.85}
              clearcoatRoughness={0.08}
              transparent
              opacity={frostedOpacity}
              side={DoubleSide}
              depthWrite={false}
              onBeforeCompile={frostedRimShader}
            />
          </mesh>
        </PartTap>
      )}
    </group>
  )
}

/** Bench/carried job piece models for the 1936 guided shift */
export function IncandescentJobPiece({ part, lit }: PieceProps) {
  switch (part) {
    case 'incWireSpool':
      return (
        <group rotation-x={Math.PI / 2} position-y={0.07}>
          <mesh>
            <cylinderGeometry args={[0.06, 0.06, 0.15, 14]} />
            <meshStandardMaterial color="#8f98a0" metalness={0.62} roughness={0.38} />
          </mesh>
          {[-0.08, 0.08].map((y) => (
            <mesh key={y} position-y={y}>
              <cylinderGeometry args={[0.072, 0.072, 0.014, 14]} />
              <meshStandardMaterial color="#4a392c" />
            </mesh>
          ))}
        </group>
      )
    case 'incWoundCoil':
    case 'incAnnealedCoil':
    case 'incEtchedCoil':
      return (
        <group position-y={0.06} scale={1.8}>
          <mesh geometry={DOUBLE_COIL_ARCH} position-y={-0.44}>
            <meshStandardMaterial
              color={part === 'incEtchedCoil' ? '#c8cdd4' : '#b8946e'}
              emissive={part === 'incAnnealedCoil' ? '#7a3514' : '#000000'}
              emissiveIntensity={part === 'incAnnealedCoil' ? 0.4 : 0}
              metalness={0.78}
              roughness={0.28}
            />
          </mesh>
        </group>
      )
    case 'incClearBlank':
    case 'incFrostedBulb':
      return (
        <mesh position-y={-0.08} scale={0.78}>
          <latheGeometry args={[A19_OUTER_PROFILE, 24]} />
          <meshPhysicalMaterial
            color={part === 'incFrostedBulb' ? '#efeae0' : '#d6ecf2'}
            roughness={part === 'incFrostedBulb' ? 0.45 : 0.1}
            transparent
            opacity={part === 'incFrostedBulb' ? 0.82 : 0.42}
            side={DoubleSide}
          />
        </mesh>
      )
    case 'incFlareStock':
    case 'incFlareStem':
      return (
        <group position-y={-0.09} scale={0.85}>
          <mesh>
            <latheGeometry args={[TIPLESS_STEM_PROFILE, 18]} />
            <meshPhysicalMaterial color="#c4e1ea" transparent opacity={0.68} roughness={0.14} />
          </mesh>
          <mesh geometry={DUMET_LEFT}>
            <meshStandardMaterial color="#c46b42" metalness={0.72} roughness={0.32} />
          </mesh>
          <mesh geometry={DUMET_RIGHT}>
            <meshStandardMaterial color="#c46b42" metalness={0.72} roughness={0.32} />
          </mesh>
        </group>
      )
    case 'incMount':
      return (
        <group position-y={-0.08} scale={0.85}>
          <mesh>
            <latheGeometry args={[TIPLESS_STEM_PROFILE, 18]} />
            <meshPhysicalMaterial color="#c4e1ea" transparent opacity={0.68} roughness={0.14} />
          </mesh>
          <mesh geometry={DUMET_LEFT}><meshStandardMaterial color="#c46b42" metalness={0.72} /></mesh>
          <mesh geometry={DUMET_RIGHT}><meshStandardMaterial color="#c46b42" metalness={0.72} /></mesh>
          <mesh geometry={DOUBLE_COIL_LEFT}><meshStandardMaterial color="#acb4bc" metalness={0.72} /></mesh>
          <mesh geometry={DOUBLE_COIL_ARCH}><meshStandardMaterial color="#acb4bc" metalness={0.72} /></mesh>
          <mesh geometry={DOUBLE_COIL_RIGHT}><meshStandardMaterial color="#acb4bc" metalness={0.72} /></mesh>
        </group>
      )
    case 'incSealedBulb':
    case 'lamp': {
      const miniRun: IncRun = {
        power: Boolean(lit),
        coil: 'double-coil',
        watts: 60,
        voltage: 120,
        gasFill: 1,
        insideFrost: true,
        heat: lit ? 0.88 : 0,
        blackening: 0,
        broken: false,
      }
      return (
        <group position-y={-0.08} scale={0.78}>
          <IncandescentBulbModel run={miniRun} cutaway={part === 'incSealedBulb'} />
        </group>
      )
    }
    case 'incBrassBase':
      return (
        <group position-y={0.02} scale={1.1}>
          <mesh>
            <latheGeometry args={[EDISON_CAP_PROFILE, 20]} />
            <meshStandardMaterial color="#cda456" metalness={0.82} roughness={0.32} />
          </mesh>
          <Block at={[0, 0.145, 0]} size={[0.11, 0.026, 0.11]} color="#3c261c" />
        </group>
      )
    default:
      return null
  }
}
