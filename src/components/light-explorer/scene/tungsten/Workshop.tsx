'use client'

import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Color, type Mesh } from 'three'
import { motionPref } from '@/lib/motion-preference'
import { Block } from '../WorkshopAvatar'
import { FactorySign } from '../edison/FactoryProps'
import type { Building } from '../edison/campus-layout'
import JustHanamanLamp, { TungstenLampGlowLight } from './JustHanamanLamp'
import BrittleSample from './BrittleSample'
import { Bench } from './workshop/Bench'
import { Balance, BinderStation, DiePress, MortarPestle, PowderJar, PrepNotebooks, SampleTrays } from './workshop/PrepBench'
import { Furnace, FurnaceScrap } from './workshop/FurnaceStation'
import { ExhaustHose, VacuumStation } from './workshop/VacuumStation'
import { LampHolder, SourceBox, TestMeter, TestNotebook, TestSwitch, TestWiring } from './workshop/TestBench'
import { FireSandBucket, SpareLamps, Stool, TimingWatch } from './workshop/Atmosphere'
import { useQualityAtLeast } from '@/lib/explorer-quality'
import { CurvedWire, useJarGlass, useMetal } from './workshop/shared'
import OsramSign from './workshop/OsramSign'
import DuctileCorner from './workshop/DuctileCorner'
import { TUNGSTEN_ROOM_OFFSET } from './tungsten-campus'

const CARBON = new Color('#303030')
const TUNGSTEN = new Color('#a4abb5')

function DepositionBench({ stage }: { stage: number }) {
  const filament = useMetal(stage === 2 ? '#a4abb5' : '#303030')
  const vapor = useRef<(Mesh | null)[]>([])
  const elapsed = useRef(0)
  const previousStage = useRef(stage)
  const medium = useQualityAtLeast(1)
  const high = useQualityAtLeast(2)
  const particleCount = high ? 12 : medium ? 6 : 0
  const radialSegments = high ? 32 : medium ? 24 : 16
  const chamberGlass = useJarGlass('#b6d6cb')
  useFrame((_, delta) => {
    if (previousStage.current !== stage) {
      previousStage.current = stage
      elapsed.current = 0
    }
    if (stage === 2) {
      filament.emissiveIntensity = 0
      return
    }
    if (!motionPref.reduced) elapsed.current += Math.min(delta, 0.05)
    const deposition = stage === 1 ? (motionPref.reduced ? 0.65 : Math.min(elapsed.current * 0.1, 0.65)) : 0
    filament.color.copy(CARBON).lerp(TUNGSTEN, deposition)
    filament.emissive.set('#f58a4a')
    filament.emissiveIntensity = motionPref.reduced ? 0.55 : stage === 0
      ? Math.min(0.72, 0.25 + elapsed.current * 0.24)
      : 0.69 + Math.sin(elapsed.current * 7) * 0.04
    if (stage !== 1 || !medium || motionPref.reduced) return
    vapor.current.forEach((particle, i) => {
      if (!particle) return
      const phase = (elapsed.current * 0.18 + i / particleCount) % 1
      const angle = i * 2.399963 + phase * Math.PI * 2.4
      const radius = 0.15 * (1 - phase * 0.62)
      particle.position.set(Math.cos(angle) * radius, 1.12 + phase * 0.27, Math.sin(angle) * radius)
      particle.rotation.set(elapsed.current * 1.9 + i, elapsed.current * 1.3 + i * 0.7, i * 0.4)
      particle.scale.setScalar(phase > 0.82 ? (1 - phase) / 0.18 : 1)
    })
  })
  return <group name="1904 vapor deposition exhibit" position-z={2.2}>
    <Bench position={[0, 0, 0]} w={1.58} d={0.77} />
    <Block at={[0, 1.04, 0]} size={[0.72, 0.08, 0.43]} color="#645248" />
    <mesh position={[0, 1.31, 0]}>
      <cylinderGeometry args={[0.19, 0.19, 0.46, radialSegments, 1, true]} />
      <primitive object={chamberGlass} attach="material" />
    </mesh>
    {[1.09, 1.54].map((y) => <mesh key={y} position={[0, y, 0]}>
      <cylinderGeometry args={[0.193, 0.193, 0.028, radialSegments]} />
      <meshStandardMaterial color="#9e8152" metalness={0.65} roughness={0.37} />
    </mesh>)}
    {medium && [-0.095, 0.095].map((x) => (
      <mesh key={x} position={[x, 1.095, 0]}>
        <cylinderGeometry args={[0.024, 0.028, 0.036, high ? 16 : 10]} />
        <meshStandardMaterial color="#b4925e" metalness={0.72} roughness={0.32} />
      </mesh>
    ))}
    {high && (
      <group position={[0, 1.565, 0]}>
        <mesh>
          <cylinderGeometry args={[0.032, 0.036, 0.028, 16]} />
          <meshStandardMaterial color="#9e8152" metalness={0.75} roughness={0.3} />
        </mesh>
        <mesh position={[0, 0.022, 0]}>
          <cylinderGeometry args={[0.012, 0.012, 0.026, 12]} />
          <meshStandardMaterial color="#8f9396" metalness={0.82} roughness={0.28} />
        </mesh>
      </group>
    )}
    <CurvedWire points={[[-0.095, 1.11, 0], [-0.095, 1.36, 0], [0, 1.43, 0], [0.095, 1.36, 0], [0.095, 1.11, 0]]}
      radius={0.014} material={filament} />
    {stage === 1 && medium && <>
      <pointLight position={[0, 1.32, 0.12]} intensity={1.6} distance={1} color="#ff9a54" />
      {Array.from({ length: particleCount }, (_, i) => <mesh key={i} ref={(mesh) => { vapor.current[i] = mesh }} position={[0.15 * Math.cos(i * 2.4), 1.15 + i * 0.025, 0.15 * Math.sin(i * 2.4)]}>
        {high ? <dodecahedronGeometry args={[0.011, 0]} /> : <octahedronGeometry args={[0.011, 0]} />}
        <meshStandardMaterial color="#e6c987" emissive="#ffb058" emissiveIntensity={0.45} roughness={0.35} transparent opacity={0.82} />
      </mesh>)}
    </>}
    <FactorySign name="1904 · Vapor deposition" color="#f1c984" at={[0, 1.78, 0]} size={[1.64, 0.23]} />
  </group>
}

function ArchStudy({ count, x, label }: { count: number; x: number; label: string }) {
  const tungsten = useMetal('#a8a4a0')
  const width = count === 3 ? 0.09 : 0.065
  return <group name={label} position={[x, 0, 0]}>
    <Block at={[0, 1.01, 0]} size={[0.6, 0.07, 0.3]} color="#483b33" />
    {Array.from({ length: count }, (_, i) => {
      const a = (i - count / 2) * width
      return <CurvedWire key={i} points={[[a, 1.05, 0], [a, 1.23, 0], [a + width / 2, 1.28, 0], [a + width, 1.23, 0], [a + width, 1.05, 0]]}
        radius={0.006} material={tungsten} />
    })}
    <FactorySign name={label} color="#e6c897" at={[0, 1.01, 0.18]} size={[0.63, 0.115]} />
  </group>
}

function PhotometryDisplay() {
  return <group position={[2.1, 0, -0.08]}>
    <Bench position={[0, 0, 0]} w={1.74} d={0.75} />
    <ArchStudy count={3} x={-0.42} label="3 · Dr. Just illustration" />
    <ArchStudy count={5} x={0.42} label="5 · GE, c. 1908" />
    <group position={[0, 0, 0.31]} name="Illustrative comparison photometer">
      <Block at={[0, 1.02, 0]} size={[1.34, 0.055, 0.09]} color="#4b4843" />
      <Block at={[0, 1.14, 0]} size={[0.255, 0.2, 0.09]} color="#cbb695" />
      {[-0.56, 0.56].map((x) => <Block key={x} at={[x, 1.11, 0]} size={[0.09, 0.15, 0.085]} color="#9a7650" />)}
    </group>
  </group>
}

export default function TungstenWorkshop({ room, inspection, depositionStage }: {
  room: Building; inspection: boolean; depositionStage: number
}) {
  return <group position={TUNGSTEN_ROOM_OFFSET[room]}>
    {room === 'shop' ? <>
      <Bench position={[-2.75, 0, -0.75]} rotation={0.5} w={2.2} d={0.95} />
      <PowderJar /><BinderStation /><MortarPestle /><Balance /><SampleTrays /><PrepNotebooks /><DiePress />
      <Bench position={[2.85, 0, -0.45]} rotation={-0.35} w={2.2} d={0.95} />
      <Furnace /><FurnaceScrap /><FireSandBucket />
      <DepositionBench stage={depositionStage} />
    </> : <>
      <Bench position={[0, 0, 0.35]} w={room === 'lab' ? 2.6 : 1.7} d={1.1} />
      <LampHolder />
      {(room === 'lab' || inspection) && <JustHanamanLamp />}
      {inspection && <TungstenLampGlowLight />}
      {room === 'glass' ? <>
        <Bench position={[2.85, 0, -0.45]} rotation={-0.35} w={2.2} d={0.95} />
        <VacuumStation /><ExhaustHose />
      </> : <>
        <TestSwitch /><SourceBox /><TestMeter /><TestWiring /><SpareLamps /><TestNotebook /><TimingWatch /><Stool />
        <BrittleSample /><PhotometryDisplay /><DuctileCorner />
        <FactorySign name="Just lamp · c. 1908" color="#e6c897" at={[0, 1.02, 0.91]} size={[1.02, 0.13]} />
        {inspection && <group position={[-0.4, -0.28, 1.3]}>
          <Block at={[-0.14, 2.67, -3.32]} size={[1.64, 0.61, 0.055]} color="#504336" />
          <OsramSign />
          <FactorySign name="German mark · 1906" color="#e6c897" at={[-0.12, 2.5, -3.29]} size={[1.08, 0.15]} />
        </group>}
      </>}
    </>}
  </group>
}
