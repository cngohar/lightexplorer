import { useMemo, useRef, type ReactNode } from 'react'
import { RoundedBox } from '@react-three/drei'
import { useFrame, type ThreeEvent } from '@react-three/fiber'
import { CatmullRomCurve3, Color, Group, MathUtils, MeshStandardMaterial, TubeGeometry, Vector3 } from 'three'
import { HID_LAMPS } from '@/data/hid-era'
import { setSceneCursor } from '@/lib/safe-canvas-events'
import { FactorySign } from '../edison/FactoryProps'
import { steelTexture } from '../tungsten/period-textures'
import { Block } from '../WorkshopAvatar'
import { Dial, HidPhotometer } from './HidInstruments'
import { HidLampModel, useHidColor } from './HidLamp'
import { HID_TARGETS, hidTargetLight, type HidCheck, type HidComparison, type HidFault } from './hid-experiments'
import { hidOutput, type HidRun } from './hid-simulation'

function BenchControl({ at, name, press, children }: { at: [number, number, number]; name: string; press?: () => void; children: ReactNode }) {
  return <group position={at} name={name} onClick={press && ((event: ThreeEvent<MouseEvent>) => { event.stopPropagation(); press() })}
    onPointerOver={press && ((event) => setSceneCursor(event, 'pointer'))} onPointerOut={press && ((event) => setSceneCursor(event, 'grab'))}>
    {children}
  </group>
}

function PilotLens({ lit, color = '#dfa14d' }: { lit: boolean; color?: string }) {
  return <>
    <mesh rotation-x={Math.PI / 2}>
      <cylinderGeometry args={[0.030, 0.030, 0.018, 16]} /><meshStandardMaterial color="#302e28" roughness={0.44} />
    </mesh>
    <mesh position-z={0.014} scale={[0.021, 0.021, 0.012]}>
      <sphereGeometry args={[1, 14, 8]} />
      <meshPhysicalMaterial color={lit ? color : '#544136'} roughness={0.27} clearcoat={0.75} emissive={color} emissiveIntensity={lit ? 0.64 : 0} />
    </mesh>
  </>
}

function LampLane({ run, distance, move, reducedMotion }: { run: HidRun; distance: number; move?: (value: number) => void; reducedMotion: boolean }) {
  const color = useHidColor(run)
  const light = useMemo(() => hidTargetLight(run), [run])
  const output = hidOutput(run)
  return <group name={HID_LAMPS[run.lamp].name + ' comparison lane'}>
    <RoundedBox args={[1.22, 0.036, 1.64]} radius={0.017} smoothness={2} position={[0, 0.022, -0.15]}>
      <meshStandardMaterial color="#33423e" bumpMap={steelTexture()} bumpScale={0.005} roughness={0.57} />
    </RoundedBox>
    <group position={[-0.29, 0.056, -0.55]}>
      <mesh position-y={0.025}>
        <cylinderGeometry args={[0.11, 0.13, 0.05, 24]} /><meshPhysicalMaterial color="#c9bea2" roughness={0.54} clearcoat={0.44} />
      </mesh>
      <group scale={0.60} position-y={0.047}>
        <HidLampModel lamp={run.lamp} color={color} heat={run.heat} output={output} reducedMotion={reducedMotion} />
      </group>
      <pointLight color={color} position={[0, 0.425, 0.022]} intensity={output * 0.48} distance={1.35} />
      <group scale={0.79} position-y={0.012}><HidPhotometer distance={distance} move={move} reducedMotion={reducedMotion} /></group>
    </group>
    <group position={[0.218, 0.355, -0.65]}>
      <RoundedBox args={[0.635, 0.535, 0.067]} radius={0.017} smoothness={2}>
        <meshStandardMaterial color="#3d4139" roughness={0.77} />
      </RoundedBox>
      <Block at={[0, 0.265, 0.092]} size={[0.665, 0.035, 0.24]} color="#353e36" />
      {HID_TARGETS.map(({ name, reflectance }, i) => <mesh key={name} name={name + ' comparison chip'}
        position={[(i % 2 - 0.5) * 0.278, (0.5 - Math.floor(i / 2)) * 0.192 - 0.028, 0.038]}>
        <planeGeometry args={[0.246, 0.161]} />
        <meshBasicMaterial color={new Color().setRGB(reflectance[0] * light[0], reflectance[1] * light[1], reflectance[2] * light[2])} toneMapped={false} />
      </mesh>)}
      <FactorySign name={HID_LAMPS[run.lamp].name.toUpperCase()} color="#d3ba85" at={[0, 0.192, 0.038]} size={[0.52, 0.065]} />
    </group>
  </group>
}

export function HidComparisonRig({ pair, distance, reducedMotion, onPower, onDistance }: {
  pair: HidComparison; distance: number; reducedMotion: boolean; onPower?: () => void; onDistance?: (value: number) => void
}) {
  return <>
    {(['mh', 'hps'] as const).map((lamp, i) => <group key={lamp} position-x={i === 0 ? -0.692 : 0.692}>
      <LampLane run={pair[lamp]} distance={distance} move={onDistance} reducedMotion={reducedMotion} />
    </group>)}
    <Block at={[0, 0.29, -0.589]} size={[0.06, 0.55, 0.50]} color="#48534b" />
    <BenchControl at={[0.04, 0, 0.604]} name="Comparison supply switch" press={onPower}>
      <RoundedBox args={[0.455, 0.135, 0.27]} position-y={0.076} radius={0.014} smoothness={2}>
        <meshStandardMaterial color="#515d53" bumpMap={steelTexture()} bumpScale={0.005} metalness={0.35} roughness={0.46} />
      </RoundedBox>
      <FactorySign name="PAIR SUPPLY" color="#c9b88a" at={[0, 0.07, 0.137]} size={[0.341, 0.065]} />
      <group position={[-0.136, 0.148, 0.027]} rotation-x={-Math.PI / 2}><PilotLens lit={pair.mh.power} /></group>
      <mesh position={[0.108, 0.172, 0.026]} rotation-x={pair.mh.power ? -0.43 : 0.43}>
        <capsuleGeometry args={[0.018, 0.052, 5, 12]} /><meshStandardMaterial color="#a89b7b" metalness={0.73} roughness={0.33} />
      </mesh>
    </BenchControl>
  </>
}

const FAULT_LEAD = new TubeGeometry(new CatmullRomCurve3([
  new Vector3(-0.17, 0.08, 0.183), new Vector3(0.016, 0.024, 0.231), new Vector3(0.42, 0.019, 0.168), new Vector3(0.74, 0.044, 0.081),
]), 26, 0.012, 8)

export function HidFaultRig({ fault, reducedMotion, onPower, onCheck }: {
  fault: HidFault; reducedMotion: boolean; onPower?: () => void; onCheck?: (check: HidCheck) => void
}) {
  const indicator = useRef<MeshStandardMaterial>(null)
  const toggle = useRef<Group>(null)
  const color = useHidColor(fault.run)
  const output = hidOutput(fault.run)
  const checked = fault.diagnosis !== 'starter' && fault.run.power ? onCheck : undefined
  useFrame((_, delta) => {
    if (indicator.current) {
      const age = fault.pulseAt === null ? Infinity : (performance.now() - fault.pulseAt) / 1000
      indicator.current.emissiveIntensity = age < 0.66 ? (reducedMotion ? 0.82 : 1.62 * (1 - age / 0.66)) : 0
    }
    if (toggle.current) {
      const angle = fault.run.power ? 0.58 : -0.56
      toggle.current.rotation.x = reducedMotion ? angle : MathUtils.damp(toggle.current.rotation.x, angle, 18, delta)
    }
  })
  return <>
    <mesh geometry={FAULT_LEAD}><meshStandardMaterial color="#3d382e" roughness={0.76} /></mesh>
    <group position-x={-0.64}>
      <RoundedBox args={[0.81, 0.506, 0.47]} position={[0, 0.26, -0.062]} radius={0.022} smoothness={2}>
        <meshStandardMaterial color="#4d6059" bumpMap={steelTexture()} bumpScale={0.006} metalness={0.28} roughness={0.48} />
      </RoundedBox>
      <BenchControl at={[-0.10, 0.298, 0.183]} name="Fault supply meter" press={checked && (() => checked('meter'))}>
        <Dial label="REL. SUPPLY" scale={1} reading={fault.run.power ? 1 : 0} reducedMotion={reducedMotion} />
      </BenchControl>
      <BenchControl at={[0.255, 0.365, 0.187]} name="Fault supply pilot" press={checked && (() => checked('pilot'))}>
        <PilotLens lit={fault.run.power} />
        {checked && <mesh><boxGeometry args={[0.094, 0.096, 0.08]} /><meshBasicMaterial visible={false} /></mesh>}
      </BenchControl>
      <BenchControl at={[0.255, 0.187, 0.185]} name="Fault circuit switch" press={onPower}>
        <mesh rotation-x={Math.PI / 2}>
          <cylinderGeometry args={[0.036, 0.036, 0.021, 10]} /><meshStandardMaterial color="#b3a078" metalness={0.71} roughness={0.37} />
        </mesh>
        <group ref={toggle}><Block at={[0, 0, 0.053]} size={[0.022, 0.027, 0.104]} color="#a8aa9c" /></group>
        {onPower && <mesh><boxGeometry args={[0.098, 0.13, 0.14]} /><meshBasicMaterial visible={false} /></mesh>}
      </BenchControl>
      <FactorySign name="SUPPLY" color="#c9b88a" at={[0.252, 0.437, 0.18]} size={[0.22, 0.053]} />
    </group>
    <BenchControl at={[0.158, 0, 0.104]} name="Starter path tester" press={checked && (() => checked('starter'))}>
      <RoundedBox args={[0.57, 0.236, 0.243]} radius={0.014} smoothness={2} position={[0, 0.122, -0.063]}>
        <meshStandardMaterial color="#526763" bumpMap={steelTexture()} bumpScale={0.006} metalness={0.32} roughness={0.52} />
      </RoundedBox>
      <FactorySign name="STARTER  /  SOCKET" color="#c9b88a" at={[0, 0.195, 0.063]} size={[0.50, 0.061]} />
      <mesh position={[-0.123, 0.104, 0.072]} scale={[0.030, 0.021, 0.014]} name="Starter pulse indicator">
        <sphereGeometry args={[1, 16, 8]} /><meshStandardMaterial ref={indicator} color="#73553b" emissive="#ffb265" emissiveIntensity={0} />
      </mesh>
      <group position={[0.124, 0.104, 0.062]}><PilotLens lit={false} /></group>
    </BenchControl>
    <group position={[0.82, 0.072, -0.077]}>
      <mesh position-y={-0.035}>
        <cylinderGeometry args={[0.126, 0.148, 0.073, 22]} /><meshStandardMaterial color="#cbbb94" roughness={0.51} />
      </mesh>
      <group scale={0.65}><HidLampModel lamp="hps" color={color} output={output} heat={fault.run.heat} reducedMotion={reducedMotion} /></group>
      <pointLight color={color} position-y={0.474} intensity={output * 1.5} distance={1.9} />
    </group>
  </>
}
