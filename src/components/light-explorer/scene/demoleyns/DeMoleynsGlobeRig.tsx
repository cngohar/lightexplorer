import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { CatmullRomCurve3, DoubleSide, Group, Vector3 } from 'three'
import { makeSoftDiscTexture } from '@/lib/scene-textures'
import { GLOBE, THERMAL } from '@/data/demoleyns-era'
import { Piece, Pick, Pin } from '../davy/DavyParts'
import { Plaque } from '../davy/DavyPlaque'
import { FahrenheitDial } from '../delarue/DeLaRuePump'
import type { Inspection } from '../delarue/DeLaRueTubeRig'
import type { VisitorWork } from '../campus/visitor-work'
import { Glow } from '../voltaic/VoltaicParts'
import { Cable } from './CheltenhamWorkshop'
import type { Vec } from '../davy/DavyParts'
import { GLOBE_X, spiralSeat, spiralTray } from './demoleyns-layout'
import { transmittedLumens, type Feed, type Spiral, type ToolAction, type Trial } from './demoleyns-simulation'

const upperLead: Vec[] = [[GLOBE_X + 0.045, 0.957, 0], [GLOBE_X + 0.08, 1.00, -0.04], [0.71, 0.79, -0.16],
  [0.78, 0.17, -0.18], [0.93, 0.07, -0.13], [1.10, 0.14, 0.257]]
const lowerLead: Vec[] = [[GLOBE_X + 0.045, 0.19, 0], [0.36, 0.094, -0.09], [0.58, 0.034, -0.14], [1.23, 0.04, -0.25], [1.32, 0.095, -0.04]]

const helix = new CatmullRomCurve3(Array.from({ length: 81 }, (_, i) => {
  const a = i / 80 * Math.PI * 8
  return new Vector3(0.045 * Math.cos(a), 0.058 * (i / 80 - 0.5), 0.045 * Math.sin(a))
}))
function PlatinumSpiral({ spiral, installed, work, hot, color, fit }: {
  spiral: Spiral; installed: boolean; work: VisitorWork; hot: number; color: string; fit: () => void
}) {
  const part = useRef<Group>(null)
  useFrame(() => {
    const g = part.current
    if (!g?.parent) return
    if (work.part === spiral) g.parent.worldToLocal(g.position.copy(work.hand))
    else g.position.set(...(installed ? spiralSeat(spiral) : spiralTray(spiral)))
  })
  return <group ref={part} position={installed ? spiralSeat(spiral) : spiralTray(spiral)} name={spiral + ' platinum spiral'}>
    <mesh><tubeGeometry args={[helix, 80, 0.005, 6, false]} />
      <meshStandardMaterial color="#ced1ca" metalness={0.45} roughness={0.29}
        emissive={color} emissiveIntensity={installed ? hot * 2.8 : 0} toneMapped={false} /></mesh>
    {!installed && <Pick name={'Fit ' + spiral + ' spiral'} at={[0, 0, 0]} size={[0.17, 0.09, 0.11]} operate={fit} />}
  </group>
}

// Short reflections of the workshop sash on the front quadrant of the glass.
const reflections = [-0.11, -0.145].map(x => new CatmullRomCurve3(Array.from({ length: 13 }, (_, i) => {
  const y = 0.078 + i * 0.008
  return new Vector3(x, 0.459 + y, Math.sqrt(0.246 ** 2 - x ** 2 - y ** 2))
})))

function OxidationSmoke({ opacity, reduced }: { opacity: number; reduced: boolean }) {
  const plume = useRef<Group>(null)
  useFrame((_, dt) => {
    if (reduced || !plume.current || !opacity) return
    for (const puff of plume.current.children) {
      puff.position.y += Math.min(0.1, dt) * 0.095
      if (puff.position.y > 0.65) puff.position.y -= 0.17
    }
  })
  return <group ref={plume} name="Carbon smoke in residual air" visible={opacity > 0.01}>
    {[0, 1, 2, 3].map(i => <sprite key={i} position={[0.045 + i * 0.012, 0.48 + 0.042 * i, 0.035]}
      scale={[0.105 + i * 0.012, 0.12, 1]}>
      <spriteMaterial map={makeSoftDiscTexture()} color="#433b32" transparent opacity={opacity * 0.58} depthWrite={false} />
    </sprite>)}
  </group>
}

function FallingPowder({ feed, reduced }: { feed: Feed; reduced: boolean }) {
  const grains = useRef<Group>(null)
  useFrame((_, dt) => {
    if (reduced || !grains.current || feed === 'off') return
    for (const grain of grains.current.children) {
      grain.position.y -= Math.min(dt, 0.1) * (feed === 'flood' ? 0.23 : 0.13)
      if (grain.position.y < 0.445) grain.position.y += 0.114
    }
  })
  return <group ref={grains} name="Falling carbon grains" visible={feed !== 'off'}>
    {Array.from({ length: feed === 'flood' ? 16 : 5 }, (_, i) => <mesh key={i}
      position={[0.017 * Math.cos(i * 2.4), 0.445 + ((i * 0.023) % 0.114), 0.018 * Math.sin(i * 2.4)]}>
      <icosahedronGeometry args={[0.005, 0]} /><meshStandardMaterial color="#342f29" /></mesh>)}
  </group>
}

export function DeMoleynsGlobeRig({ run, inspection, work, reduced, act }: {
  run: Trial; inspection: Inspection; work: VisitorWork; reduced: boolean; act: (action: ToolAction) => void
}) {
  const cut = inspection === 'Cutaway', ghost = inspection === 'X-ray'
  const hot = Math.max(0, Math.min(1, (run.kelvin - 950) / (THERMAL.glowHigh - 950)))
  const color = hot > 0.80 ? '#ffe3a1' : hot > 0.5 ? '#ff9c4d' : '#d74c27'
  const light = transmittedLumens(run)
  const grainColor = run.powder === 'plumbago' ? '#504e4a' : '#322a23'
  const glassArc = cut ? Math.PI : Math.PI * 2
  const fill = run.hopper * 0.355
  const bridge = run.feed !== 'off' && run.hopper > 0 && run.upper && run.lower
  const smoke = run.closed && run.feed !== 'off' ? hot * run.mmHg / GLOBE.air : 0
  // Keep the transparent envelope behind the soot layer in the draw order.
  const globeShape = useMemo(() => [0.246, 40, 28, cut ? Math.PI : 0, glassArc] as const, [cut, glassArc])
  return <group name="BP 9053 gravity-feed lamp">
    <Piece at={[GLOBE_X, 0.032, 0]} size={[0.69, 0.064, 0.49]} color="#604431" />
    <Pin at={[GLOBE_X, 0.09, 0]} radius={0.12} height={0.065} />
    <Pin at={[GLOBE_X, 0.171, 0]} radius={0.055} height={0.115} color="#9b8568" />
    <Piece at={[GLOBE_X, 0.036, 0.34]} size={[0.58, 0.052, 0.17]} color="#74634a" />
    {run.upper && <Cable points={upperLead} color="#81786b" radius={0.005} />}
    {run.lower && <Cable points={lowerLead} color="#696561" radius={0.006} />}
    <group position-x={GLOBE_X}>
      <mesh position-y={0.459} renderOrder={3} name="Spherical glass globe">
        <sphereGeometry args={globeShape} />
        <meshPhysicalMaterial color="#bbd8d5" transparent opacity={ghost ? 0.065 : 0.19} roughness={0.14}
          metalness={0.13} clearcoat={1} depthWrite={false} side={DoubleSide} />
      </mesh>
      {!cut && !ghost && reflections.map((path, i) => <mesh key={i} renderOrder={5}>
        <tubeGeometry args={[path, 12, i === 0 ? 0.004 : 0.002, 6, false]} />
        <meshBasicMaterial color="#ffffe7" transparent opacity={0.53} depthWrite={false} />
      </mesh>)}
      {run.soot > 0 && <mesh position-y={0.459} renderOrder={4} name="Carbon soot on the inner glass">
        <sphereGeometry args={[0.242, 36, 24, cut ? Math.PI : 0, glassArc]} />
        <meshStandardMaterial color="#211c19" transparent opacity={run.soot * (ghost ? 0.30 : 1)} depthWrite={false} />
      </mesh>}
      <mesh position-y={0.742} renderOrder={2} name="Glass powder feed tube">
        <cylinderGeometry args={[0.056, 0.045, 0.40, 24, 1, true, cut ? Math.PI / 2 : 0, glassArc]} />
        <meshStandardMaterial color="#a5c6c4" transparent opacity={ghost ? 0.13 : 0.33} side={DoubleSide} depthWrite={false} />
      </mesh>
      {fill > 0 && <mesh position-y={0.55 + fill / 2} name="Powder in the hopper">
        <cylinderGeometry args={[0.043, 0.036, fill, 20]} /><meshStandardMaterial color={grainColor} roughness={1} />
      </mesh>}
      <Pin at={[0, 0.705, 0]} radius={0.060} height={0.024} color="#9f876d" />
      <Pin at={[0, 0.944, 0]} radius={0.053} height={0.023} color="#937451" />
      {run.upper && <Pin at={[0.045, 0.74, 0]} height={0.46} radius={0.004} color="#bcbab0" />}
      {run.lower && <Pin at={[0.045, 0.283, 0]} height={0.197} radius={0.005} color="#bcbab0" />}
      <OxidationSmoke opacity={smoke} reduced={reduced} />
      <FallingPowder feed={run.feed} reduced={reduced} />
      {bridge && <mesh position={[0.013, 0.446, 0]} scale={[1, 0.55, 0.9]}>
        <icosahedronGeometry args={[run.feed === 'flood' ? 0.083 : 0.045, 1]} />
        <meshStandardMaterial color={grainColor} emissive={color} emissiveIntensity={hot * 3} toneMapped={false} />
      </mesh>}
      <Glow at={[0, 0.447, 0]} width={0.56} height={0.56} color={color} opacity={Math.min(0.8, light / 50)} />
      <pointLight position={[0, 0.45, 0]} color={color} intensity={light * 0.042} distance={3.6} />
    </group>
    {(['upper', 'lower'] as const).map(spiral => <PlatinumSpiral key={spiral} installed={run[spiral]}
      {...{ spiral, work, hot, color }} fit={() => act({ type: 'fit', spiral })} />)}
    <group position={[1.07, 0.215, -0.105]}><FahrenheitDial kelvin={run.kelvin} /></group>
    <Piece at={[1.07, 0.058, -0.12]} size={[0.32, 0.115, 0.18]} color="#786042" />
    <group position={[1.21, 0.046, 0.257]} name="Brass circuit contact">
      <Piece at={[0, 0, 0]} size={[0.36, 0.09, 0.18]} color="#604c39" />
      {[-0.11, 0.11].map(x => <Pin key={x} at={[x, 0.078, 0]} height={0.075} radius={0.024} />)}
      <group position={[-0.11, 0.117, 0]} rotation-z={run.closed ? 0 : 0.66}>
        <Piece at={[0.115, 0, 0]} size={[0.23, 0.02, 0.045]} color="#bc9c56" metal={0.55} />
        <Piece at={[0.234, 0.01, 0]} size={[0.084, 0.052, 0.063]} color="#4c4033" />
      </group>
      <Pick at={[0, 0.15, 0]} size={[0.37, 0.28, 0.2]} name="Throw contact" operate={() => act({ type: 'switch' })} />
    </group>
    <Plaque at={[1.07, 0.05, 0.02]} width={0.35} text="HEAT  ·  °F" />
  </group>
}
