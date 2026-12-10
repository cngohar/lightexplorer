import { useMemo, useRef, type Dispatch } from 'react'
import { useFrame } from '@react-three/fiber'
import { AdditiveBlending, Group, PointLight, Vector2 } from 'three'
import { makeRadialGlowTexture } from '@/lib/scene-textures'
import { Piece, Pin, Pick } from '../davy/DavyParts'
import { BindingPost, ContactHinge } from '../voltaic/VoltaicParts'
import { APPARATUS_DETAIL, type DetailProps } from '../voltaic/apparatus-detail'
import type { Inspection } from './LindsayBattery'
import { DemonstrationLamps } from './LindsayLamp'
import { WaterMist } from './WaterMist'
import { canTry, type LindsayAction, type LindsayRun } from './lindsay-simulation'

const glowTexture = () => makeRadialGlowTexture('rgba(255,238,171,1)', 'rgba(255,158,53,0.29)', 'rgba(255,156,44,0)')
function Candle({ lit, reduced, quality }: DetailProps & { lit: boolean }) {
  const flame = useRef<Group>(null)
  const light = useRef<PointLight>(null)
  const glow = glowTexture()
  useFrame(({ clock }) => {
    if (!flame.current) return
    if (reduced || quality === 'low') {
      flame.current.scale.y = 1
      flame.current.rotation.z = 0
      if (light.current) light.current.intensity = 0.44
      return
    }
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
    {quality !== 'low' && [0.4,2.5,4.7].map((a,i) => <mesh key={a} position={[0.02*Math.cos(a),0.224-i*0.005,0.02*Math.sin(a)]}
      scale={[0.0038,0.012+i*0.005,0.0038]}><sphereGeometry args={[1,8,6]} /><meshStandardMaterial color="#ddcba8" roughness={0.58}/></mesh>)}
    <Pin at={[0, 0.247, 0]} radius={0.0025} height={0.013} color="#332921" />
    {lit && <group ref={flame} position-y={0.255}>
      <mesh position-y={0.013} scale={[0.009, 0.024, 0.009]}><sphereGeometry args={[1, 10, 8]} /><meshBasicMaterial color="#ffca6f" toneMapped={false} /></mesh>
      <sprite scale={[0.20, 0.23, 1]}><spriteMaterial map={glow} transparent opacity={0.66} blending={AdditiveBlending} depthWrite={false} /></sprite>
      {quality !== 'low' && <mesh position={[0,0.005,0.003]} scale={[0.006,0.012,0.006]}><sphereGeometry args={[1,10,8]} />
        <meshBasicMaterial color="#fff0bc" toneMapped={false} /></mesh>}
    </group>}
    <pointLight ref={light} position={[0, 0.28, 0]} intensity={lit ? 0.44 : 0} distance={3.1} decay={2} color="#ffb65b" />
  </group>
}

function Bellows({ seconds, quality, reduced }: DetailProps & { seconds: number }) {
  const leather = useRef<Group>(null), lid = useRef<Group>(null)
  const folds = quality === 'high' ? 5 : quality === 'medium' ? 3 : 2
  const profile = useMemo(() => Array.from({length:2*folds+1},(_,i) => new Vector2(i%2 ? 1 : 0.87, i/(2*folds))),[folds])
  useFrame(() => {
    if (!leather.current || !lid.current) return
    const squeeze = seconds <= 0 ? 0 : reduced || quality === 'low' ? 0.75 : Math.sin((2.5-seconds)*Math.PI*1.25)**2
    leather.current.scale.y = 0.032 - 0.020*squeeze
    lid.current.position.y = 0.01 + leather.current.scale.y
  })
  return <group position={[-0.23,0,0.18]} rotation-y={-0.91} name="Leather bellows">
    <mesh position-y={0.006} scale={[0.057,0.007,0.082]}><sphereGeometry args={[1,16,8]} /><meshStandardMaterial color="#9e7046" /></mesh>
    <group ref={leather} position-y={0.01} scale={[0.054,0.032,0.077]}><mesh><latheGeometry args={[profile,APPARATUS_DETAIL[quality].radial]} />
      <meshStandardMaterial color="#764630" roughness={0.88} /></mesh></group>
    <group ref={lid} position-y={0.042}>
      <mesh scale={[0.056,0.006,0.081]}><sphereGeometry args={[1,16,8]} /><meshStandardMaterial color="#a2784b" /></mesh>
      <Piece at={[0,0,0.079]} size={[0.024,0.009,0.075]} color="#86613e" />
      {quality !== 'low' && <BindingPost at={[0,0.003,-0.052]} radius={0.005} height={0.004} quality={quality} />}
    </group>
    <mesh position={[0,0.014,-0.086]} rotation-x={-Math.PI/2}><cylinderGeometry args={[0.004,0.012,0.06,10]} />
      <meshStandardMaterial color="#b39765" metalness={0.52} /></mesh>
  </group>
}

export function LindsayBurner({ run, view, reduced, quality, active, operate }: DetailProps & { active: boolean; run: LindsayRun; view: Inspection; operate?: Dispatch<LindsayAction> }) {
  const cardAtCandle = run.trial === 'candle-card', atTube = run.trial === 'glass-card'
  const showingMist = run.trial === 'mist' && run.trialSeconds > 0
  const gust = run.trial === 'draft' && run.trialSeconds > 0
  return <>
    <group name="Reconstructed burner bench">
      {active && <DemonstrationLamps {...{ run, view, quality, reduced }} />}
      <group name="Battery contact" position={[-0.22, 0.012, 0.03]}>
        <Piece at={[0, 0, 0]} size={[0.119, 0.019, 0.058]} color="#694b36" />
        {[-0.038, 0.038].map((x) => <Pin key={x} at={[x, 0.017, 0]} radius={0.011} height={0.023} />)}
        <ContactHinge at={[-0.038, 0.032, 0]} angle={run.closed ? 0 : 0.72} {...{ quality, reduced }}>
          <Piece at={[0.044, 0, 0]} size={[0.088, 0.006, 0.012]} color="#b9995c" metal={0.5} />
          <Piece at={[0.083, 0, 0]} size={[0.025, 0.014, 0.019]} color="#483d30" />
        </ContactHinge>
        {operate && <Pick name="Operate burner contact" at={[0, 0.041, 0]} size={[0.14, 0.09, 0.08]} operate={() => operate({ type: 'switch' })} />}
      </group>
      <Candle lit={run.candle} {...{ quality, reduced }} />
      <Bellows seconds={gust ? run.trialSeconds : 0} {...{ quality, reduced }} />
      <group position={[-0.25, 0, -0.17]} rotation-y={-0.59}>
        <Pin at={[0, 0.054, 0]} radius={0.029} height={0.101} color="#648e83" />
        <Pin at={[0, 0.112, 0]} radius={0.014} height={0.025} />
        <group position-y={showingMist ? (reduced || quality === 'low' ? -0.004 : -0.008*Math.sin((2.5-run.trialSeconds)*Math.PI*1.5)**2) : 0}>
          <Piece at={[0.014, 0.132, 0]} size={[0.060, 0.01, 0.013]} color="#9e8555" />
          <BindingPost at={[0,0.121,0]} radius={0.012} height={0.018} quality={quality} />
        </group>
      </group>
      {operate && <>
        <Pick name="Squeeze bellows" at={[-0.23, 0.025, 0.18]} size={[0.13, 0.05, 0.15]} operate={() => operate({ type: 'trial', trial: 'draft' })} />
        <Pick name="Spray water" at={[-0.25, 0.063, -0.17]} size={[0.065, 0.15, 0.062]} operate={() => operate({ type: 'trial', trial: 'mist' })} />
        <Pick name="Lift or lower glass tube" at={[0, 0.15, run.glass ? 0 : -0.29]} size={[0.175, 0.23, 0.175]} operate={() => operate({ type: 'enclose', glass: !run.glass })} />
        <Pick name="Test paper at candle" at={[-0.405, 0.16, 0.028]} size={[0.06, 0.24, 0.07]} operate={() => operate(canTry(run, 'candle-card') ? { type: 'trial', trial: 'candle-card' } : { type: 'relight' })} />
      </>}
      {showingMist && <WaterMist glass={run.glass} {...{ quality, reduced }} />}
      <group position={cardAtCandle ? [-0.367, 0.25, 0.04] : atTube ? [-0.10, 0.16, 0.012] : [-0.39, 0.012, 0.175]} rotation-z={cardAtCandle || atTube ? 0.65 : -0.03}>
        <Piece at={[0, 0, 0]} size={[0.092, 0.003, 0.058]} color="#d6bd8f" />
        {run.observedTrial['candle-card'] !== undefined && <Piece at={[-0.038, 0.001, 0]} size={[0.016, 0.004, 0.057]} color="#53392a" />}
      </group>
    </group>
  </>
}
