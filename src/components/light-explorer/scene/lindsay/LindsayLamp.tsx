import { useCallback, useLayoutEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { CatmullRomCurve3, Color, DoubleSide, Group, InstancedMesh, MathUtils, Matrix4, ShaderMaterial, Vector2, Vector3 } from 'three'
import { BURNERS, type Burner } from '@/data/lindsay-era'
import { makeBrushedMetalTexture } from '@/lib/scene-textures'
import { Pin, type Vec } from '../davy/DavyParts'
import { woodTexture } from '../tungsten/period-textures'
import { APPARATUS_DETAIL, type DetailProps } from '../voltaic/apparatus-detail'
import { CurrentTrace } from '../voltaic/VoltaicParticles'
import { BindingPost, Glow } from '../voltaic/VoltaicParts'
import type { Inspection } from './LindsayBattery'
import { circuit, lightAtPage, type LindsayRun } from './lindsay-simulation'

function path(points: Vec[]) {
  return new CatmullRomCurve3(points.map(p => new Vector3(...p)))
}
const bridge = path([[-0.057,0.14,0],[-0.024,0.162,0],[0,0.168,0],[0.024,0.162,0],[0.057,0.14,0]])
const sliver = path([[-0.057,0.14,0],[0,0.143,0.001],[0.057,0.14,0]])
const wires = [
  path([[-0.98,0.105,-0.03],[-1.00,0.018,-0.18],[-0.73,0.012,-0.25],[-0.24,0.012,-0.18],[-0.057,0.042,0]]),
  path([[-0.56,0.105,-0.03],[-0.52,0.015,-0.16],[-0.32,0.012,-0.22],[0.10,0.012,-0.16],[0.057,0.042,0]]),
]
const branchLeads = [0.17, 0.35].map(x => [-1, 1].map(s => path([
  [0.057*s,0.042,0],[0.065*s,0.012,-0.15],[x+0.057*0.76*s,0.042*0.76,-0.265],
])))
const coverProfile = [[0.088,0],[0.09,0.008],[0.085,0.016],[0.082,0.165],[0.078,0.188],
  [0.063,0.206],[0.041,0.218],[0,0.225]].map(([r,y]) => new Vector2(r,y))
const airPaths = [-1,1].map(s => path([[s*0.049,0.154,0.012],[s*0.034,0.18,0.014],[s*0.043,0.213,0.014],[s*0.026,0.241,0.012]]))
type LampProps = DetailProps & { run: LindsayRun; view: Inspection }

// The ends lose heat into the posts. Across a single continuous wire, draw
// the cooler shoulders, the incandescent centre, and expansion between them.
const emitterVertex = `
  uniform float kelvin, remaining, radius, carbon;
  varying float along, facing;
  void main() {
    along = uv.x;
    float middle = sin(3.141593 * along);
    float warm = clamp((kelvin - 293.) / 1750., 0., 1.);
    vec3 p = position - normal * radius * (1. - sqrt(max(0.09, remaining))) * middle;
    p.y -= warm * middle * mix(0.010, 0.002, carbon);
    facing = abs(normalize(normalMatrix * normal).z);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.);
  }
`
const emitterFragment = `
  uniform vec3 cold;
  uniform float kelvin, remaining;
  varying float along, facing;
  void main() {
    if (remaining <= 0. && abs(along - 0.5) < 0.24) discard;
    float t = 293. + (kelvin - 293.) * (0.49 + 0.51 * pow(max(0.,sin(3.141593*along)),0.8));
    vec3 glow = mix(vec3(.48,.023,.003),vec3(1.,.25,.027),smoothstep(880.,1450.,t));
    glow = mix(glow,vec3(1.,.84,.53),smoothstep(1430.,2050.,t));
    vec3 surface = cold * (0.44 + 0.56 * facing);
    gl_FragColor = vec4(mix(surface, glow * (0.84 + 0.16*facing), smoothstep(700.,1080.,t)),1.);
    #include <colorspace_fragment>
  }
`

function Emitter({ burner, kelvin, remaining, quality }: Pick<LampProps, 'quality'> & { burner: Burner; kelvin: number; remaining: number }) {
  const mat = useRef<ShaderMaterial>(null)
  const carbon = burner === 'carbon', radius = carbon ? 0.0041 : 0.0016
  const uniforms = useMemo(() => ({ kelvin: { value: 293 }, remaining: { value: 1 }, radius: { value: radius },
    cold: { value: new Color(BURNERS[burner].color) }, carbon: { value: Number(carbon) } }), [burner, radius, carbon])
  useLayoutEffect(() => {
    if (!mat.current) return
    mat.current.uniforms.kelvin.value = kelvin
    mat.current.uniforms.remaining.value = remaining
  }, [kelvin, remaining, burner, quality])
  const { radial, arcSegments } = APPARATUS_DETAIL[quality]
  return <mesh name={BURNERS[burner].name}><tubeGeometry args={[carbon ? sliver : bridge, arcSegments, radius, Math.ceil(radial/2), false]} />
    <shaderMaterial ref={mat} uniforms={uniforms} vertexShader={emitterVertex} fragmentShader={emitterFragment} toneMapped={false} /></mesh>
}

function GlassCover({ run, view, secondary, quality, reduced, glow }: LampProps & { secondary: boolean; glow: number }) {
  const cover = useRef<Group>(null)
  const travel = useRef(Number(run.glass))
  const targetY = view === 'Disassembly' ? 0.265 : 0.04
  const { radial } = APPARATUS_DETAIL[quality]
  useFrame((_, dt) => {
    if (!cover.current) return
    const goal = Number(run.glass)
    const t = reduced || quality === 'low' ? goal : MathUtils.damp(travel.current, goal, 10, dt)
    travel.current = t
    cover.current.visible = t > 0.001 || (!secondary && view !== 'Disassembly')
    // Lift the mouth clear of both posts before carrying the tube sideways.
    const sideways = MathUtils.smoothstep(t, 0.27, 0.73)
    cover.current.position.set(0, targetY * t + 0.22 * Math.sin(Math.PI * t), -0.29 * (1-sideways))
  })
  const half = view === 'Cutaway', start = half ? Math.PI / 2 : 0, sweep = half ? Math.PI : Math.PI * 2
  return <group ref={cover} name="Glass tube">
    <mesh renderOrder={2}><latheGeometry args={[coverProfile, radial + 4, start, sweep]} />
      <meshStandardMaterial color="#bbded7" roughness={quality === 'high' ? 0.11 : 0.2} transparent
        opacity={view === 'X-Ray' ? 0.08 : 0.17} depthWrite={false} side={DoubleSide} /></mesh>
    <mesh rotation-x={Math.PI / 2} position-y={0.006}><torusGeometry args={[0.088,0.003,6,radial+6]} />
      <meshStandardMaterial color="#c4d7ca" roughness={0.19} /></mesh>
    {run.glass && glow > 0 && quality !== 'low' && [-1,1].map(s => <Glow key={s} at={[s*0.079,0.115,0.013]}
      width={0.013} height={0.06} color="#ffc180" opacity={glow * 0.25} />)}
  </group>
}

function Lamp({ run, view, quality, reduced, secondary = false }: LampProps & { secondary?: boolean }) {
  const exploded = view === 'Disassembly', { radial, texture } = APPARATUS_DETAIL[quality]
  const glow = MathUtils.smoothstep(run.kelvin, 780, 1910) * Number(run.remaining > 0)
  const center = run.burner === 'carbon' ? 0.142 : 0.162
  const seeFlow = run.kelvin > 740 && (view === 'Cutaway' || view === 'X-Ray')
  return <group>
    <mesh position-y={0.016}><cylinderGeometry args={[0.096,0.101,0.032,radial+4]} />
      <meshStandardMaterial map={woodTexture('#94734e','#725238',24)} roughness={0.65} /></mesh>
    <mesh position-y={0.035}><cylinderGeometry args={[0.092,0.098,0.009,radial+4]} />
      <meshStandardMaterial color="#b69c65" metalness={0.55} roughness={0.39} bumpMap={texture ? makeBrushedMetalTexture(texture) : null} bumpScale={0.0002} /></mesh>
    <group position-y={exploded ? 0.036 : 0}>
      {[-1,1].map(s => <group key={s} position-x={s*0.057}>
        <Pin at={[0,0.053,0]} radius={0.015} height={0.028} color="#d0c8ac" />
        <BindingPost at={[0,0.066,0]} radius={0.0098} height={0.078} quality={quality} />
      </group>)}
      {run.burner && <group position-y={exploded ? 0.036 : 0}>
        <Emitter burner={run.burner} kelvin={run.kelvin} remaining={run.remaining} quality={quality} />
        {glow > 0 && <Glow at={[0,center,0]} width={0.12+0.11*glow} height={0.07+0.09*glow}
          color={run.kelvin < 1450 ? '#ff702b' : '#ffd79a'} opacity={0.73*glow} />}
      </group>}
    </group>
    <GlassCover {...{ run, view, secondary, quality, reduced, glow }} />
    {seeFlow && airPaths.map((curve,i) => <group key={i}>
      <mesh><tubeGeometry args={[curve,12,0.0007,5,false]} /><meshBasicMaterial color={run.glass ? '#c6ad71' : '#8acacd'} transparent opacity={0.5} /></mesh>
      <ThermalMotes curve={curve} glass={run.glass} heat={glow} {...{ quality, reduced }} />
    </group>)}
  </group>
}

function ThermalMotes({ curve, glass, heat, quality, reduced }: DetailProps & { curve: CatmullRomCurve3; glass: boolean; heat: number }) {
  const motes = useRef<InstancedMesh>(null), phase = useRef(0)
  const count = glass ? APPARATUS_DETAIL[quality].stems : APPARATUS_DETAIL[quality].stems + 1
  const pose = useMemo(() => new Matrix4(), []), point = useMemo(() => new Vector3(), [])
  const write = useCallback((phase: number) => {
    const batch = motes.current
    if (!batch) return
    for (let i = 0; i < count; i++) {
      curve.getPointAt(((i + 0.5) / count + phase) % 1, point)
      batch.setMatrixAt(i, pose.makeTranslation(point.x, point.y, point.z))
    }
    batch.instanceMatrix.needsUpdate = true
  }, [count, curve, point, pose])
  useLayoutEffect(() => { write(0) }, [write, reduced, quality])
  useFrame((_, dt) => {
    if (reduced || quality === 'low') return
    phase.current = (phase.current + Math.min(dt, 0.12) * (0.25 + heat * 0.65)) % 1
    write(phase.current)
  })
  return <instancedMesh ref={motes} args={[undefined, undefined, count]} frustumCulled={false} name="Thermal tracers">
    <octahedronGeometry args={[0.0019]} /><meshBasicMaterial color={glass ? '#e6c78b' : '#b9eeea'} /></instancedMesh>
}

export function DemonstrationLamps(props: LampProps) {
  const { run, view, quality, reduced } = props
  const { lumens } = lightAtPage(run), { amps, branchA } = circuit(run)
  const trace = (view === 'Cutaway' || view === 'X-Ray') && amps > 0
  const lead = (curve: CatmullRomCurve3, i: number, branch: boolean) => <group key={i}>
    <mesh><tubeGeometry args={[curve,quality === 'high' ? 32 : 18,branch ? 0.0028 : 0.004,6,false]} />
      <meshStandardMaterial color={i ? '#975737' : '#554b3c'} roughness={0.57} /></mesh>
    {trace && <CurrentTrace {...{ curve, reduced, quality }} reverse={i === 0} amps={branch ? branchA : amps} radius={branch ? 0.0043 : 0.006} />}
  </group>
  return <group name="Portable electric light">
    {wires.map((curve,i) => lead(curve,i,false))}
    <Lamp {...props} />
    {branchLeads.slice(0,run.branches-1).map((pair,i) => <group key={i}>
      {pair.map((curve,j) => lead(curve,j,true))}
      <group position={[i === 0 ? 0.17 : 0.35,0,-0.265]} scale={0.76}><Lamp {...props} secondary /></group>
    </group>)}
    <pointLight position={[0,0.19,0]} intensity={Math.min(2,lumens*0.085)} color="#ffd5a3" distance={2.6} />
  </group>
}
