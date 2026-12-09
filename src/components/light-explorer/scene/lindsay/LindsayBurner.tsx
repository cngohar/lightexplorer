import { useMemo, useRef, type Dispatch } from 'react'
import { useFrame } from '@react-three/fiber'
import { AdditiveBlending, CatmullRomCurve3, DoubleSide, Group, PointLight, Vector2, Vector3 } from 'three'
import { BURNERS } from '@/data/lindsay-era'
import { makeRadialGlowTexture } from '@/lib/scene-textures'
import { Piece, Pin, Pick, type Vec } from '../davy/DavyParts'
import type { Inspection } from './LindsayBattery'
import { canTry, lightAtPage, type LindsayAction, type LindsayRun } from './lindsay-simulation'

const glassProfile = [[0.088, 0], [0.09, 0.008], [0.085, 0.016], [0.082, 0.165], [0.078, 0.188], [0.063, 0.206], [0.041, 0.218], [0, 0.225]].map(([r, y]) => new Vector2(r, y))
const glowTexture = () => makeRadialGlowTexture('rgba(255,238,171,1)', 'rgba(255,158,53,0.29)', 'rgba(255,156,44,0)')
const BRIDGE: Vec[] = [[-0.057, 0.14, 0], [-0.024, 0.162, 0], [0, 0.168, 0], [0.024, 0.162, 0], [0.057, 0.14, 0]]
const CARBON: Vec[] = [[-0.057, 0.14, 0], [0, 0.143, 0.001], [0.057, 0.14, 0]]
// Flexible leads run from the portable chest to the local lamp terminals.
const WIRES: Vec[][] = [
  [[-0.98, 0.105, -0.03], [-1.00, 0.018, -0.18], [-0.73, 0.012, -0.25], [-0.24, 0.012, -0.18], [-0.057, 0.042, 0]],
  [[-0.56, 0.105, -0.03], [-0.52, 0.015, -0.16], [-0.32, 0.012, -0.22], [0.10, 0.012, -0.16], [0.057, 0.042, 0]],
]
const BRANCH_LEADS = [0.17, 0.35].map((x) => [-1, 1].map((side): Vec[] => [
  [0.057 * side, 0.04, 0], [0.065 * side, 0.012, -0.15], [x + 0.05 * side, 0.028, -0.265],
]))
const FLOW: Vec[][] = [-1, 1].map((s) => [[s * 0.06, 0.086, 0.016], [s * 0.033, 0.125, 0.016], [s * 0.044, 0.17, 0.016], [s * 0.025, 0.20, 0.016]])
export function Cord({ points, radius, color, glow = 0 }: { points: Vec[]; radius: number; color: string; glow?: number }) {
  const curve = useMemo(() => new CatmullRomCurve3(points.map((p) => new Vector3(...p))), [points])
  return <mesh><tubeGeometry args={[curve, 18, radius, 6, false]} />
    <meshStandardMaterial color={color} emissive={color} emissiveIntensity={glow} roughness={0.52} /></mesh>
}
function Lamp({ run, view, secondary = false }: { run: LindsayRun; view: Inspection; secondary?: boolean }) {
  const halo = glowTexture()
  const intensity = Math.max(0, Math.min(1, (run.kelvin - 850) / 1000)) * Number(run.remaining > 0)
  const exploded = view === 'Disassembly'
  const tint = intensity > 0.7 ? '#ffe1aa' : intensity > 0.08 ? '#e46b30' : BURNERS[run.burner ?? 'platinum'].color
  return <group>
    <Pin at={[0, 0.017, 0]} radius={0.098} height={0.033} color="#785137" />
    <Pin at={[0, 0.036, 0]} radius={0.092} height={0.009} color="#b2975d" />
    <group position-y={exploded ? 0.036 : 0}>
      {[-1, 1].map((s) => <group key={s} position-x={s * 0.057}>
        <Pin at={[0, 0.053, 0]} radius={0.015} height={0.028} color="#c8c3a5" />
        <Pin at={[0, 0.10, 0]} radius={0.0062} height={0.086} />
        <Pin at={[0, 0.139, 0]} radius={0.010} height={0.014} />
      </group>)}
      {run.burner && run.remaining > 0 && <group position-y={exploded ? 0.036 : 0}>
        <Cord points={run.burner === 'carbon' ? CARBON : BRIDGE} radius={(run.burner === 'carbon' ? 0.0041 : 0.0016) * Math.sqrt(run.remaining)}
          color={tint} glow={intensity * 4.5} />
        {intensity > 0 && <sprite position={[0, 0.157, 0]} scale={[0.21 * intensity, 0.13 * intensity, 1]}>
          <spriteMaterial map={halo} transparent opacity={intensity * 0.66} blending={AdditiveBlending} depthWrite={false} toneMapped={false} /></sprite>}
      </group>}
    </group>
    {(run.glass || (!secondary && !exploded)) && <group position={[0, run.glass ? exploded ? 0.265 : 0.04 : 0, run.glass ? 0 : -0.29]}>
      <mesh renderOrder={2}><latheGeometry args={[glassProfile, 26, view === 'Cutaway' ? Math.PI / 2 : 0, view === 'Cutaway' ? Math.PI : 2 * Math.PI]} />
        <meshStandardMaterial color="#bbded7" roughness={0.16} transparent opacity={view === 'X-Ray' ? 0.09 : 0.19} depthWrite={false} side={DoubleSide} /></mesh>
      <mesh rotation-x={Math.PI / 2} position-y={0.006}><torusGeometry args={[0.088, 0.0025, 6, 28]} />
        <meshStandardMaterial color="#c4d7ca" /></mesh>
    </group>}
    {(view === 'Cutaway' || view === 'X-Ray') && FLOW.map((points, i) => <group key={i} scale-y={run.glass ? 0.98 : 1.45}>
      <Cord points={points} radius={0.0016} color={run.glass ? '#c6ad71' : '#8acacd'} glow={0.25} />
    </group>)}
  </group>
}

function Candle({ lit, reduced, low }: { lit: boolean; reduced: boolean; low: boolean }) {
  const flame = useRef<Group>(null)
  const light = useRef<PointLight>(null)
  const glow = glowTexture()
  useFrame(({ clock }) => {
    if (!flame.current || reduced || low) return
    const t = clock.elapsedTime
    flame.current.scale.y = 1 + 0.075 * Math.sin(t * 7) + 0.035 * Math.cos(t * 13)
    if (light.current) light.current.intensity = 0.44 * flame.current.scale.y
    flame.current.rotation.z = 0.07 * Math.sin(t * 4)
  })
  return <group position={[-0.405, 0, 0.028]}>
    <Pin at={[0, 0.009, 0]} radius={0.064} height={0.015} />
    <Pin at={[0, 0.046, 0]} radius={0.022} height={0.077} />
    <Pin at={[0, 0.091, 0]} radius={0.033} height={0.021} />
    <Pin at={[0, 0.168, 0]} radius={0.021} height={0.15} color="#d4bd91" />
    <Pin at={[0, 0.247, 0]} radius={0.0025} height={0.013} color="#332921" />
    {lit && <group ref={flame} position-y={0.255}>
      <mesh position-y={0.013} scale={[0.009, 0.024, 0.009]}><sphereGeometry args={[1, 10, 8]} /><meshBasicMaterial color="#ffca6f" toneMapped={false} /></mesh>
      <sprite scale={[0.20, 0.23, 1]}><spriteMaterial map={glow} transparent opacity={0.66} blending={AdditiveBlending} depthWrite={false} /></sprite>
      {!low && !reduced && [0.06, 0.1, 0.14].map((y) => <mesh key={y} position={[y * 0.08, y, 0]} scale={[0.0015, 0.0038, 0.0015]}><sphereGeometry args={[1, 6, 4]} /><meshBasicMaterial color="#473e36" transparent opacity={0.19} /></mesh>)}
    </group>}
    <pointLight ref={light} position={[0, 0.28, 0]} intensity={lit ? 0.44 : 0} distance={3.1} decay={2} color="#ffb65b" />
  </group>
}

export function DemonstrationLamps({ run, view }: { run: LindsayRun; view: Inspection }) {
  const { lumens } = lightAtPage(run)
  return <group name="Portable electric light">
    {WIRES.map((points, i) => <Cord key={i} points={points} radius={0.004} color={i ? '#8f4934' : '#4c4939'} />)}
      <Lamp run={run} view={view} />
      {run.branches >= 2 && <group name="Second branch" position={[0.17, 0, -0.265]} scale={0.76}><Lamp run={run} view={view} secondary /></group>}
      {run.branches === 3 && <group name="Third branch" position={[0.35, 0, -0.265]} scale={0.76}><Lamp run={run} view={view} secondary /></group>}
      <pointLight position={[0, 0.19, 0]} intensity={Math.min(2, lumens * 0.085)} color="#ffd5a3" distance={2.6} />
      {BRANCH_LEADS.slice(0, run.branches - 1).map((pair, i) => <group key={i}>
        {pair.map((points, j) => <Cord key={j} points={points} radius={0.0028} color={j ? '#8a5038' : '#605742'} />)}
      </group>)}
  </group>
}

export function LindsayBurner({ run, view, reduced, low, active, operate }: { active: boolean; run: LindsayRun; view: Inspection; reduced: boolean; low: boolean; operate?: Dispatch<LindsayAction> }) {
  const cardAtCandle = run.trial === 'candle-card', atTube = run.trial === 'glass-card'
  const showingMist = run.trial === 'mist' && run.trialSeconds > 0
  const gust = run.trial === 'draft' && run.trialSeconds > 0
  return <>
    <group name="Reconstructed burner bench">
      {active && <DemonstrationLamps run={run} view={view} />}
      <group name="Battery contact" position={[-0.22, 0.012, 0.03]}>
        <Piece at={[0, 0, 0]} size={[0.119, 0.019, 0.058]} color="#694b36" />
        {[-0.038, 0.038].map((x) => <Pin key={x} at={[x, 0.017, 0]} radius={0.011} height={0.023} />)}
        <group position={[-0.038, 0.032, 0]} rotation-z={run.closed ? 0 : 0.72}>
          <Piece at={[0.044, 0, 0]} size={[0.088, 0.006, 0.012]} color="#b9995c" metal={0.5} />
          <Piece at={[0.083, 0, 0]} size={[0.025, 0.014, 0.019]} color="#483d30" />
        </group>
        {operate && <Pick name="Operate burner contact" at={[0, 0.041, 0]} size={[0.14, 0.09, 0.08]} operate={() => operate({ type: 'switch' })} />}
      </group>
      <Candle lit={run.candle} reduced={reduced} low={low} />
      <group position={[-0.23, 0.021, 0.18]} rotation-y={0.91} rotation-z={gust ? -0.16 : 0}>
        <mesh scale={[0.055, 0.019, 0.081]}><sphereGeometry args={[1, 12, 8]} /><meshStandardMaterial color="#88583a" /></mesh>
        <Piece at={[0, 0, 0.068]} size={[0.024, 0.009, 0.071]} color="#997743" />
        <mesh position-z={-0.081} rotation-x={-Math.PI / 2}><coneGeometry args={[0.011, 0.060, 8]} /><meshStandardMaterial color="#b29b65" /></mesh>
      </group>
      <group position={[-0.25, 0, -0.17]}>
        <Pin at={[0, 0.054, 0]} radius={0.029} height={0.101} color="#648e83" />
        <Pin at={[0, 0.112, 0]} radius={0.014} height={0.025} />
        <Piece at={[0.012, 0.131, 0]} size={[0.044, 0.01, 0.013]} color="#9e8555" />
      </group>
      {operate && <>
        <Pick name="Squeeze bellows" at={[-0.23, 0.025, 0.18]} size={[0.13, 0.05, 0.15]} operate={() => operate({ type: 'trial', trial: 'draft' })} />
        <Pick name="Spray water" at={[-0.25, 0.063, -0.17]} size={[0.065, 0.15, 0.062]} operate={() => operate({ type: 'trial', trial: 'mist' })} />
        <Pick name="Lift or lower glass tube" at={[0, 0.15, run.glass ? 0 : -0.29]} size={[0.175, 0.23, 0.175]} operate={() => operate({ type: 'enclose', glass: !run.glass })} />
        <Pick name="Test paper at candle" at={[-0.405, 0.16, 0.028]} size={[0.06, 0.24, 0.07]} operate={() => operate(canTry(run, 'candle-card') ? { type: 'trial', trial: 'candle-card' } : { type: 'relight' })} />
      </>}
      {showingMist && Array.from({ length: low ? 6 : 16 }, (_, i) => <mesh key={i} position={[-0.2 + i * 0.014, 0.14 + 0.024 * Math.sin(i * 4 + (reduced ? 0 : run.trialSeconds * 8)), -0.13 + i * 0.009]}>
        <sphereGeometry args={[0.0028, 6, 4]} /><meshBasicMaterial color="#b7d9d8" /></mesh>)}
      <group position={cardAtCandle ? [-0.367, 0.25, 0.04] : atTube ? [-0.10, 0.16, 0.012] : [-0.39, 0.012, 0.175]} rotation-z={cardAtCandle || atTube ? 0.65 : -0.03}>
        <Piece at={[0, 0, 0]} size={[0.092, 0.003, 0.058]} color="#d6bd8f" />
        {run.observedTrial['candle-card'] !== undefined && <Piece at={[-0.038, 0.001, 0]} size={[0.016, 0.004, 0.057]} color="#53392a" />}
      </group>
    </group>
  </>
}
