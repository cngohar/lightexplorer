import { useMemo, useRef, type ReactNode, type RefObject } from 'react'
import { useFrame } from '@react-three/fiber'
import { CatmullRomCurve3, Color, DataTexture, DoubleSide, Group, InstancedMesh, LinearFilter, MathUtils, Matrix4, Mesh, MeshBasicMaterial, MeshPhysicalMaterial, SphereGeometry, SplineCurve, SpriteMaterial, TubeGeometry, Vector2, Vector3 } from 'three'
import type { HidLamp, HidPart } from '@/data/hid-era'
import { makeSinteredAluminaTexture, makeSoftDiscTexture } from '@/lib/scene-textures'
import { useQualityRank } from '@/lib/explorer-quality'
import { getMoteGeometry, stepConvectionBody, type GasBody } from '@/lib/particle-physics'
import type { PieceProps } from '../campus/CampusWork'
import type { Action } from '../edison/factory-work'
import { brassTexture, steelTexture } from '../tungsten/period-textures'
import { HID_MODEL, type HidRun } from './hid-simulation'

function profile(points: number[][]) {
  return new SplineCurve(points.map(([x, y]) => new Vector2(x, y)))
    .getPoints(36).map(({ x, y }) => new Vector2(Math.max(0, x), y))
}

const JACKET = {
  mh: profile([[0.08, 0.17], [0.095, 0.29], [0.205, 0.42], [0.32, 0.56], [0.35, 0.74], [0.31, 0.95], [0.2, 1.11], [0.08, 1.166], [0.022, 1.166], [0, 1.153]]),
  hps: profile([[0.08, 0.17], [0.095, 0.27], [0.17, 0.42], [0.235, 0.61], [0.24, 0.79], [0.195, 1.02], [0.105, 1.154], [0.02, 1.178], [0, 1.166]]),
}
const TUBE = {
  mh: profile([[0.034, -0.25], [0.041, -0.215], [0.072, -0.178], [0.083, -0.116], [0.085, 0.11], [0.075, 0.177], [0.041, 0.215], [0.034, 0.25]]),
  hps: [new Vector2(0.031, -0.303), ...Array.from({ length: 15 }, (_, i) => new Vector2(0.034, MathUtils.lerp(-0.295, 0.295, i / 14))),
    new Vector2(0.031, 0.303), ...Array.from({ length: 17 }, (_, i) => new Vector2(0.024, MathUtils.lerp(0.303, -0.303, i / 16))), new Vector2(0.031, -0.303)],
}
const ARC_END = { mh: 0.185, hps: 0.224 }
const CAP_Y = { mh: 0.25, hps: 0.302 }
const WALL_GLOW = new DataTexture(new Uint8Array(Array.from({ length: 64 }, (_, i) => {
  const heat = 50 + 205 * Math.abs(Math.sin(i / 63 * Math.PI * 2)) ** 0.7
  return [heat, heat, heat, 255]
}).flat()), 1, 64)
WALL_GLOW.magFilter = WALL_GLOW.minFilter = LinearFilter
WALL_GLOW.needsUpdate = true

function wire(points: [number, number, number][], radius: number, segments = 24) {
  return new TubeGeometry(new CatmullRomCurve3(points.map((point) => new Vector3(...point))), segments, radius, 6)
}

function helix(radius: number, height: number, turns: number, thickness: number) {
  return wire(Array.from({ length: 73 }, (_, i) => {
    const t = i / 72
    const angle = t * Math.PI * 2 * turns
    return [Math.cos(angle) * radius, t * height, Math.sin(angle) * radius]
  }), thickness, 72)
}

const THREAD = helix(0.103, 0.147, 4.4, 0.009)
const COILS = { mh: helix(0.013, 0.04, 5, 0.0028), hps: helix(0.009, 0.034, 6, 0.0023) }
const FRAME = wire([[0.038, 0.217, 0], [0.129, 0.346, -0.022], [0.151, 0.48, -0.022], [0.147, 0.88, -0.015], [0.11, 1.012, 0], [0, 1.025, 0]], 0.007)
const RETURN_LEAD = wire([[-0.035, 0.217, 0], [-0.067, 0.288, 0], [-0.049, 0.34, 0], [0, 0.382, 0]], 0.0055)
const SODIUM_RETURN = wire([[-0.035, 0.217, 0], [-0.073, 0.282, -0.008], [-0.073, 0.349, 0], [-0.023, 0.348, 0]], 0.0055)
const QUARTZ_TOP_LEAD = wire([[0, 0.959, 0], [0, 0.996, 0], [0, 1.025, 0]], 0.004)
const RESISTOR_LEAD = wire([[-0.035, 0.231, 0.018], [-0.093, 0.279, 0.032], [-0.093, 0.353, 0.032], [-0.049, 0.365, 0.032]], 0.003)
const WELD = new SphereGeometry(1, 10, 6)
const STARTER = wire([[0.036, -0.187, 0.014], [0.025, -0.177, 0.012], [0.011, -0.174, 0.006], [0, -0.185, 0]], 0.003)

function arcShape(lamp: HidLamp, radius: number) {
  const end = ARC_END[lamp]
  const bow = lamp === 'mh' ? 0.014 : 0.004
  return wire([[0, -end, 0], [bow * 0.66, -end * 0.56, 0], [bow, 0, 0.004], [bow * 0.56, end * 0.54, 0.002], [0, end, 0]], radius)
}
const ARCS = {
  mh: { core: arcShape('mh', 0.0045), sheath: arcShape('mh', 0.014) },
  hps: { core: arcShape('hps', 0.008), sheath: arcShape('hps', 0.020) },
}

const glassEdges: MeshPhysicalMaterial['onBeforeCompile'] = (shader) => {
  shader.fragmentShader = shader.fragmentShader.replace('#include <opaque_fragment>', `
    float rim = pow(1.0 - clamp(dot(normal, normalize(vViewPosition)), 0.0, 1.0), 2.0);
    diffuseColor.a *= 0.40 + 1.42 * rim;
    #include <opaque_fragment>
  `)
}

export function useHidColor(run: HidRun) {
  const { start, middle, steady } = HID_MODEL[run.lamp]
  return useMemo(() => run.heat < 0.4
    ? new Color(start).lerp(new Color(middle), run.heat / 0.4)
    : new Color(middle).lerp(new Color(steady), (run.heat - 0.4) / 0.6), [middle, run.heat, start, steady])
}

type Select = (part: HidPart) => void

function LampPart({ id, pick, children }: { id: HidPart; pick?: Select; children: ReactNode }) {
  return <group name={id} onClick={pick && ((event) => { event.stopPropagation(); pick(id) })}>{children}</group>
}

function ArcTube({ lamp, cutaway, selected, output = 0, color }: {
  lamp: HidLamp; cutaway?: boolean; selected?: boolean; output?: number; color?: Color
}) {
  const quality = useQualityRank()
  const ceramic = lamp === 'hps'
  const aluminaTexture = useMemo(() => ceramic ? makeSinteredAluminaTexture(quality === 0 ? 64 : quality === 1 ? 128 : 256) : null, [ceramic, quality])
  return <mesh>
    <latheGeometry args={[TUBE[lamp], quality === 0 ? 24 : quality === 1 ? 36 : 48, cutaway ? Math.PI / 2 : 0, cutaway ? Math.PI : Math.PI * 2]} />
    {ceramic ? <meshPhysicalMaterial key="alumina" color={selected ? '#efd695' : '#e8dec6'} bumpMap={aluminaTexture ?? undefined} bumpScale={quality === 0 ? 0.0015 : quality === 1 ? 0.0025 : 0.0035}
      roughness={0.5} clearcoat={0.21} side={DoubleSide} emissive={color} emissiveMap={WALL_GLOW} emissiveIntensity={output * 1.1} />
      : <meshPhysicalMaterial key="quartz" color={selected ? '#f7d89c' : '#d8e8e6'} roughness={0.14} clearcoat={0.6} onBeforeCompile={glassEdges}
        transparent opacity={selected ? 0.49 : 0.36} side={DoubleSide} depthWrite={false}
        emissive={color} emissiveIntensity={output * 0.21} />}
  </mesh>
}

function Electrodes({ lamp, selected, heat = 0 }: { lamp: HidLamp; selected?: boolean; heat?: number }) {
  const ceramic = lamp === 'hps'
  const seal = selected ? '#d6a35f' : '#879094'
  return <>
    {[-1, 1].map((end) => <group key={end} position-y={end * CAP_Y[lamp]} rotation-z={end < 0 ? Math.PI : 0}>
      {ceramic ? <group name="Niobium cap and frit joint">
        <mesh position-y={0.009}>
          <cylinderGeometry args={[0.023, 0.034, 0.023, 28]} />
          <meshStandardMaterial color={seal} metalness={0.77} roughness={0.29} bumpMap={steelTexture()} bumpScale={0.0015} />
        </mesh>
        <mesh position-y={-0.006} rotation-x={Math.PI / 2}>
          <torusGeometry args={[0.031, 0.0028, 8, 32]} />
          <meshStandardMaterial color="#dfd0a6" roughness={0.6} />
        </mesh>
        <mesh position-y={0.022} rotation-x={Math.PI / 2}>
          <torusGeometry args={[0.011, 0.0024, 6, 20]} />
          <meshStandardMaterial color="#ac8d69" metalness={0.7} roughness={0.28} />
        </mesh>
      </group> : <group name="Quartz pinch seal and foil">
        <mesh position-y={0.017}>
          <boxGeometry args={[end < 0 ? 0.104 : 0.076, 0.071, 0.024]} />
          <meshPhysicalMaterial color={selected ? '#efcf91' : '#cce0de'} onBeforeCompile={glassEdges} roughness={0.22}
            clearcoat={0.65} transparent depthWrite={false} opacity={0.56} />
        </mesh>
        <mesh position-y={0.017}>
          <boxGeometry args={[0.021, 0.050, 0.0025]} />
          <meshStandardMaterial color="#a29d8a" metalness={0.67} roughness={0.32} />
        </mesh>
        {end < 0 && <mesh position={[-0.036, 0.014, 0.008]}>
          <boxGeometry args={[0.009, 0.050, 0.0025]} />
          <meshStandardMaterial color="#bc9a71" metalness={0.67} roughness={0.34} />
        </mesh>}
      </group>}
      <mesh position-y={-0.007}>
        <cylinderGeometry args={[0.0045, 0.0045, 2 * (CAP_Y[lamp] - ARC_END[lamp] - 0.007), 12]} />
        <meshStandardMaterial color="#8e8b81" metalness={0.72} roughness={0.39} />
      </mesh>
      <mesh geometry={COILS[lamp]} position-y={ARC_END[lamp] - CAP_Y[lamp]}>
        <meshStandardMaterial color={selected ? '#bd9964' : '#5a6164'} metalness={0.75} roughness={0.37}
          emissive="#e36335" emissiveIntensity={heat ** 2 * 0.83} />
      </mesh>
      <mesh geometry={WELD} position-y={ceramic ? 0.025 : 0.049} scale={ceramic ? [0.009, 0.007, 0.008] : [0.006, 0.009, 0.006]}>
        <meshStandardMaterial color="#b0aa96" metalness={0.72} roughness={0.31} />
      </mesh>
    </group>)}
    {!ceramic && <group name="Auxiliary starter electrode" position={[0.036, -0.242, 0.014]}>
      <mesh><cylinderGeometry args={[0.0036, 0.004, 0.111, 10]} /><meshStandardMaterial color="#b5996e" metalness={0.67} /></mesh>
      <mesh geometry={WELD} position-y={0.055} scale={[0.0055, 0.008, 0.0055]}><meshStandardMaterial color="#918575" metalness={0.72} /></mesh>
    </group>}
  </>
}

function Dosage({ heat = 0, selected }: { heat?: number; selected?: boolean }) {
  return <group name="Condensed metal-halide fill" position={[0.019, -0.183, 0.032]} scale={MathUtils.lerp(1, 0.34, heat)}>
    <mesh geometry={WELD} position-y={-0.012} scale={[0.018, 0.008, 0.017]}>
      <meshStandardMaterial color="#a7b1ae" metalness={0.95} roughness={0.15} />
    </mesh>
    {[[-0.022, 0.005, -0.009], [0.016, 0.001, 0.003], [-0.012, -0.009, 0.015]].map(([x, y, z], i) =>
      <mesh key={x} position={[x, y, z]} rotation-y={i * 1.1} scale={[1, 0.56, 0.74]}>
        <icosahedronGeometry args={[0.0105 - i * 0.0017, 0]} />
        <meshStandardMaterial color={selected ? '#f1be65' : '#c1aa6a'} roughness={0.61} />
      </mesh>)}
  </group>
}

const APPENDAGE = [[0, -0.097], [0.007, -0.097], [0.011, -0.088], [0.012, -0.051], [0.014, -0.046], [0.014, 0], [0.008, 0], [0.008, -0.085], [0, -0.089]]
  .map(([x, y]) => new Vector2(x, y))

function Reservoir({ open, selected, charged, heat }: { open?: boolean; selected?: boolean; charged: boolean; heat: number }) {
  const quality = useQualityRank()
  return <group name="Sealed exhaust appendage" position-y={-CAP_Y.hps - 0.021}>
    <mesh>
      <latheGeometry args={[APPENDAGE, quality === 0 ? 12 : quality === 1 ? 24 : 32, open ? Math.PI / 2 : 0, open ? Math.PI : 2 * Math.PI]} />
      <meshStandardMaterial color={selected ? '#c6a16b' : '#8b9292'} metalness={0.78} roughness={0.32} side={DoubleSide} />
    </mesh>
    {[-0.046, -0.014].map((y) => <mesh key={y} position-y={y} rotation-x={-Math.PI / 2}>
      <torusGeometry args={[0.013, 0.0017, 6, 18, open ? Math.PI : 2 * Math.PI]} />
      <meshStandardMaterial color="#96a19b" metalness={0.74} roughness={0.3} />
    </mesh>)}
    {charged && open && <mesh name="Condensed amalgam" geometry={WELD} position={[0, -0.081, 0.005]}
      scale={[0.0083, 0.008 - heat * 0.005, 0.0083]}>
      <meshStandardMaterial color={selected ? '#e9d4a7' : '#b8c3c0'} metalness={0.93} roughness={0.15} />
    </mesh>}
  </group>
}

function Jacket({ lamp, selected, cutaway, reducedMotion }: { lamp: HidLamp; selected?: boolean; cutaway?: boolean; reducedMotion?: boolean }) {
  const quality = useQualityRank()
  const glass = useRef<Mesh>(null)
  const surface = useRef<MeshPhysicalMaterial>(null)
  const lift = useRef(0)
  const opacity = selected ? 0.58 : 0.41
  useFrame((_, delta) => {
    if (!glass.current || cutaway === undefined) return
    const target = cutaway ? 1 : 0
    lift.current = reducedMotion ? target : MathUtils.damp(lift.current, target, 12, delta)
    glass.current.visible = lift.current < 0.995
    glass.current.position.set(lift.current * -0.09, lift.current * 0.36, lift.current * 0.05)
    glass.current.rotation.z = lift.current * -0.16
    if (surface.current) surface.current.opacity = opacity * (1 - lift.current)
  })
  return <mesh ref={glass} name="Glass jacket" renderOrder={3}>
    <latheGeometry args={[JACKET[lamp], quality === 0 ? 32 : quality === 1 ? 52 : 72]} />
    <meshPhysicalMaterial ref={surface} color={selected ? '#ffe1a7' : '#d1e2df'} roughness={0.14} clearcoat={0.85}
      clearcoatRoughness={0.12} onBeforeCompile={glassEdges} transparent opacity={opacity} depthWrite={false} />
  </mesh>
}

function ScrewBase() {
  const quality = useQualityRank()
  const segs = quality === 2 ? 40 : quality === 1 ? 32 : 20
  return <>
    <mesh position-y={0.094}>
      <cylinderGeometry args={[0.105, 0.105, 0.163, segs]} />
      <meshStandardMaterial color="#a3a39b" metalness={0.79} roughness={0.34} bumpMap={quality > 0 ? steelTexture() : undefined} bumpScale={quality === 2 ? 0.0055 : 0.004} />
    </mesh>
    <mesh geometry={THREAD} position-y={0.027}>
      <meshStandardMaterial color="#c2bcac" metalness={0.76} roughness={0.28} />
    </mesh>
    <mesh position-y={0.173} rotation-x={Math.PI / 2}>
      <torusGeometry args={[0.099, 0.009, quality === 2 ? 10 : 8, segs]} />
      <meshStandardMaterial color="#a7acaa" metalness={0.81} roughness={0.24} />
    </mesh>
    {[0.35, 2.43, 4.55].map((angle) => <mesh key={angle} geometry={WELD} position={[0.103 * Math.sin(angle), 0.160, 0.103 * Math.cos(angle)]}
      rotation-y={angle} scale={[0.010, 0.005, 0.003]}>
      <meshStandardMaterial color="#797a71" metalness={0.58} roughness={0.37} />
    </mesh>)}
    <mesh position-y={0.017}>
      <cylinderGeometry args={[0.088, 0.051, 0.029, 22]} />
      <meshStandardMaterial color="#312c2c" roughness={0.77} />
    </mesh>
    <mesh position-y={0.004}>
      <cylinderGeometry args={[0.034, 0.034, 0.011, 16]} />
      <meshStandardMaterial color="#c6a159" bumpMap={quality > 0 ? brassTexture() : undefined} bumpScale={quality === 2 ? 0.0045 : 0.003} metalness={0.7} roughness={0.29} />
    </mesh>
  </>
}

function SupportFrame({ lamp }: { lamp: HidLamp }) {
  const ceramic = lamp === 'hps'
  const leads = ceramic ? [FRAME, SODIUM_RETURN] : [FRAME, RETURN_LEAD, QUARTZ_TOP_LEAD]
  return <group name="Welded burner support frame">
    {leads.map((geometry) => <mesh key={geometry.uuid} geometry={geometry}>
      <meshStandardMaterial color="#a9aaa0" metalness={0.77} roughness={0.34} />
    </mesh>)}
    {[-1, 1].map((end) => <group key={end} position-y={0.662 + end * (ceramic ? 0.314 : 0.218)}>
      <mesh rotation-x={Math.PI / 2}>
        <torusGeometry args={[ceramic ? 0.026 : 0.044, ceramic ? 0.003 : 0.005, 8, 24]} />
        <meshStandardMaterial color="#989a8c" metalness={0.69} roughness={0.36} />
      </mesh>
      <mesh position-x={ceramic && end < 0 ? -0.051 : 0.096}>
        <boxGeometry args={[ceramic ? end < 0 ? 0.055 : 0.145 : 0.108, 0.018, 0.006]} />
        <meshStandardMaterial color="#9d9e96" metalness={0.71} roughness={0.31} />
      </mesh>
      <mesh geometry={WELD} position={[ceramic && end < 0 ? -0.074 : 0.146, 0, 0]} scale={[0.010, 0.012, 0.007]}>
        <meshStandardMaterial color="#a19a82" metalness={0.64} roughness={0.36} />
      </mesh>
    </group>)}
    {!ceramic && <group name="Starter resistor and lead">
      <mesh geometry={RESISTOR_LEAD}><meshStandardMaterial color="#c5a277" metalness={0.7} roughness={0.38} /></mesh>
      <mesh position={[-0.093, 0.315, 0.032]}>
        <cylinderGeometry args={[0.013, 0.013, 0.049, 16]} />
        <meshStandardMaterial color="#51413b" roughness={0.56} />
      </mesh>
      {[-0.009, 0.003, 0.013].map((y, i) => <mesh key={y} position={[-0.093, 0.315 + y, 0.032]}>
        <cylinderGeometry args={[0.0134, 0.0134, 0.003, 16]} />
        <meshStandardMaterial color={['#9c582f', '#788174', '#bea369'][i]} roughness={0.55} />
      </mesh>)}
    </group>}
  </group>
}

const HID_VAPOR_CAP = 18
const hidDummy = new Matrix4()

function Discharge({ lamp, color, output, reducedMotion }: { lamp: HidLamp; color: Color; output: number; reducedMotion: boolean }) {
  const quality = useQualityRank()
  const core = useRef<Group>(null)
  const sheathMat = useRef<MeshBasicMaterial>(null)
  const halo = useRef<SpriteMaterial>(null)
  const strike = useRef<MeshBasicMaterial>(null)
  const vaporRef = useRef<InstancedMesh>(null)
  const age = useRef(0)
  const glow = useMemo(() => makeSoftDiscTexture(), [])
  const vaporGeo = useMemo(() => getMoteGeometry(quality), [quality])
  const vaporPool = useMemo<GasBody[]>(() => Array.from({ length: HID_VAPOR_CAP }, (_, i) => {
    const a = (i / HID_VAPOR_CAP) * Math.PI * 2
    const r = 0.014 + (i % 3) * 0.01
    return { x: Math.cos(a) * r, y: -0.14 + (i / HID_VAPOR_CAP) * 0.28, z: Math.sin(a) * r, vx: 0, vy: 0, vz: 0 }
  }), [])
  const vaporCount = quality === 2 ? HID_VAPOR_CAP : quality === 1 ? 8 : 0
  const { core: coreGeometry, sheath } = ARCS[lamp]
  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 0.06)
    age.current += dt
    const t = clock.elapsedTime
    const pulse = reducedMotion ? 0 : Math.max(0, 1 - age.current / 0.42) ** 2
    const drift = reducedMotion || quality === 0 ? 0 : Math.sin(t * 4.8) * (0.05 + (1 - output) * 0.46)
    if (core.current) core.current.rotation.y = drift
    if (sheathMat.current) {
      const shimmer = quality === 2 && !reducedMotion ? 1 + 0.08 * Math.sin(t * 19) : 1
      sheathMat.current.opacity = (0.24 + output * 0.57) * shimmer
    }
    if (strike.current) strike.current.opacity = pulse * 0.64
    if (halo.current) halo.current.opacity = 0.05 + 0.19 * output + pulse * 0.1

    // Simulated halide sublimation / sodium plasma convection tracers inside the arc chamber.
    if (vaporRef.current) {
      if (vaporCount === 0 || reducedMotion || output <= 0.02) {
        vaporRef.current.count = 0
      } else {
        vaporRef.current.count = vaporCount
        const maxR = lamp === 'hps' ? 0.022 : 0.052
        const maxY = lamp === 'hps' ? 0.21 : 0.17
        for (let i = 0; i < vaporCount; i++) {
          const b = vaporPool[i]
          stepConvectionBody(b, dt, t, i * 1.9, {
            heat: 0.25 + output * 0.9,
            minY: -maxY,
            maxY,
            maxRadius: maxR,
            buoyancy: lamp === 'hps' ? 0.52 : 0.38,
            drag: 4.1,
            swirl: lamp === 'mh' ? 0.42 : 0.25,
          })
          const r = lamp === 'hps' ? 0.0028 : 0.0042
          hidDummy.makeScale(r, r * (1.2 + (i % 3) * 0.25), r)
          hidDummy.setPosition(b.x, b.y, b.z)
          vaporRef.current.setMatrixAt(i, hidDummy)
        }
        vaporRef.current.instanceMatrix.needsUpdate = true
      }
    }
  })
  return <>
    <group ref={core} name="Arc column">
      <mesh geometry={sheath} raycast={() => null}>
        <meshBasicMaterial ref={sheathMat} color={color} transparent opacity={0.24 + output * 0.57} depthWrite={false} toneMapped={false} />
      </mesh>
      <mesh geometry={coreGeometry} raycast={() => null}>
        <meshBasicMaterial color={output < 0.36 ? color : '#fff4e4'} toneMapped={false} transparent opacity={0.45 + output * 0.52} depthWrite={false} />
      </mesh>
    </group>
    <instancedMesh ref={vaporRef} args={[vaporGeo, undefined, HID_VAPOR_CAP]} count={0} frustumCulled={false} raycast={() => null}>
      <meshBasicMaterial color={color} transparent opacity={0.65} depthWrite={false} toneMapped={false} />
    </instancedMesh>
    <mesh geometry={lamp === 'hps' ? coreGeometry : STARTER} raycast={() => null}>
      <meshBasicMaterial ref={strike} color={lamp === 'hps' ? '#f2c8ff' : '#c0d2ff'} transparent opacity={0} depthWrite={false} toneMapped={false} />
    </mesh>
    <sprite scale={lamp === 'hps' ? [0.26, 0.76, 1] : [0.30, 0.62, 1]} renderOrder={5} raycast={() => null}>
      <spriteMaterial ref={halo} map={glow} color={color} transparent opacity={0} depthWrite={false} toneMapped={false} />
    </sprite>
  </>
}

export function HidLampModel({ lamp, color, output = 0, heat = 0, cutaway, selected, pick, based = true, reducedMotion = false }: {
  lamp: HidLamp; color?: Color; output?: number; heat?: number; cutaway?: boolean; selected?: HidPart; pick?: Select
  based?: boolean; reducedMotion?: boolean
}) {
  const ceramic = lamp === 'hps'
  return <>
    {based && <ScrewBase />}
    <mesh position-y={0.211}>
      <cylinderGeometry args={[0.039, 0.08, 0.09, 28]} />
      <meshPhysicalMaterial color="#a8c0b8" transparent opacity={0.54} roughness={0.26} clearcoat={0.46} />
    </mesh>
    <SupportFrame lamp={lamp} />
    <group position-y={0.662}>
      <LampPart id="tube" pick={pick}><ArcTube lamp={lamp} output={output} color={color} cutaway={cutaway} selected={selected === 'tube'} /></LampPart>
      <LampPart id="seals" pick={pick}><Electrodes lamp={lamp} heat={heat} selected={selected === 'seals'} /></LampPart>
      <LampPart id="fill" pick={pick}>
        {!ceramic && <Dosage heat={heat} selected={selected === 'fill'} />}
        {selected === 'fill' && !output && <mesh>
          <capsuleGeometry args={[ceramic ? 0.019 : 0.037, 0.34, 4, 18]} />
          <meshBasicMaterial color="#f7b967" transparent opacity={0.16} depthWrite={false} />
        </mesh>}
      </LampPart>
      {ceramic && <LampPart id="reservoir" pick={pick}>
        <Reservoir open={cutaway} selected={selected === 'reservoir' || selected === 'fill'} charged heat={heat} />
      </LampPart>}
      {output > 0 && color && <Discharge lamp={lamp} color={color} output={output} reducedMotion={reducedMotion} />}
    </group>
    <LampPart id="jacket" pick={cutaway ? undefined : pick}>
      <Jacket lamp={lamp} cutaway={cutaway} selected={selected === 'jacket'} reducedMotion={reducedMotion} />
    </LampPart>
  </>
}

export function HidJobPiece({ part, slot, lamp, fitted, charged, supported, based, action, fraction, reducedMotion }: PieceProps & {
  lamp: HidLamp; fitted: boolean; charged: boolean; supported: boolean; based: boolean
  action: Action | null; fraction: RefObject<number>; reducedMotion: boolean
}) {
  const piece = useRef<Group>(null)
  useFrame(() => {
    if (!piece.current || reducedMotion) return
    const t = MathUtils.smoothstep(fraction.current, 0.15, 0.92)
    if (slot === 'hidSealJig') {
      const fitting = action?.slot === 'hidTubeJig' && action.effect === 'fit' ? t : 0
      const jacket = action?.slot === 'hidJacketJig' && action.effect === 'seal' ? t : 0
      piece.current.position.set(0, 0.21 * jacket + 0.09 * Math.sin(fitting * Math.PI), 0.65 * jacket - 0.56 * fitting)
    } else if (slot === 'hidCapJig') {
      const basing = action?.effect === 'solder' ? t : 0
      piece.current.position.set(0.48 * basing, 0.05 * Math.sin(basing * Math.PI), -0.14 * basing)
      piece.current.rotation.y = basing * Math.PI * 2
    }
  })
  if (part === 'lamp') return <HidLampModel lamp={lamp} based={based} />
  if (part === 'hidCap') return <group ref={piece}><ScrewBase /></group>
  if (part === 'hidJacket') return <group position={[-0.62, 0.31, 0]} rotation-z={-Math.PI / 2}><Jacket lamp={lamp} /></group>
  const assembly = part === 'hidBurner' || (fitted && slot === 'hidTubeJig')
  return <group ref={piece}>
    <group position-y={0.091} rotation-z={-Math.PI / 2}>
      {part !== 'hidSeals' && <ArcTube lamp={lamp} cutaway={part === 'hidTube'} />}
      {(part === 'hidSeals' || assembly) && <Electrodes lamp={lamp} />}
      {lamp === 'hps' && assembly && <Reservoir open={charged} charged={charged} heat={0} />}
      {lamp === 'mh' && charged && assembly && <Dosage />}
    </group>
    {part === 'hidBurner' && supported && <group position={[-0.662, 0.091, 0]} rotation-z={-Math.PI / 2}><SupportFrame lamp={lamp} /></group>}
  </group>
}
