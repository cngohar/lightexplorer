'use client'

import { useRef, type RefObject } from 'react'
import { useFrame } from '@react-three/fiber'
import type { MeshStandardMaterial, PointLight } from 'three'
import { liveTrials, useExplorer } from '@/lib/explorer-store'
import { glowColorAt } from '@/lib/explorer-physics'
import { Block } from './WorkshopAvatar'
import EdisonLamp, { LampGlowLight } from './lamp/EdisonLamp'
import { BenchWear, Books, Glassware, HandTools, Inkwell, Matchbox1879, NightMoth, NotebookProp, OpenBook, PocketWatch, SpentLamp, TrialBasket, WireCoil } from './BenchDressing'
import { BatteryBox, Cords, CurrentPath, Galvanometer, KnifeSwitch, SealFlame, VacuumHose, VacuumPump } from './BenchEquipment'
import { Stove } from './Stove'

export function LampBench({ showLamp, benchZ, visit, jobSwitch }: { showLamp: boolean; benchZ: number; visit: () => void; jobSwitch?: RefObject<number> }) {
  const build = useExplorer((s) => s.buildActive)
  return <>
    <group onClick={(e) => { e.stopPropagation(); visit() }}>
      <Block at={[-0.14, 0.95, 0]} size={[2.67, 0.18, 1.53]} color="#65462f" />
      {[-1.32, 1.04].flatMap((x) => [-0.59, 0.59].map((z) => <Block key={x + ':' + z} at={[x, 0.44, z]} size={[0.15, 0.88, 0.15]} color="#513a29" />))}
      <KnifeSwitch jobSwitch={jobSwitch} /><BatteryBox /><Galvanometer /><Cords /><CurrentPath />
      <Books /><OpenBook /><SpentLamp /><NotebookProp /><Inkwell /><WireCoil /><PocketWatch /><Matchbox1879 /><BenchWear />
    </group>
    {showLamp && <group onClick={(e) => { e.stopPropagation(); if (!useExplorer.getState().menloFocus) visit() }}><EdisonLamp benchZ={benchZ} /><LampGlowLight /><NightMoth /></group>}
    {build && <><VacuumPump /><VacuumHose /><SealFlame /></>}
  </>
}

export function VacuumApparatus({ visit }: { visit: () => void }) {
  const sealed = useExplorer((s) => s.sealed)
  const level = useExplorer((s) => s.vacuumLevel)
  return <group onClick={(e) => { e.stopPropagation(); visit() }}>
    <VacuumPump /><VacuumHose /><SealFlame fixedTip />
    <Block at={[0, 1.09, 0]} size={[0.49, 0.13, 0.47]} color="#5a4030" />
    <mesh position={[0, 1.47, 0]} scale={[0.24, 0.33, 0.24]}>
      <sphereGeometry args={[1, 24, 16]} />
      <meshPhysicalMaterial color="#bfdde0" transparent opacity={0.41 - level * 0.19} roughness={0.12} metalness={0.22} depthWrite={false} />
    </mesh>
    <mesh position={[0, sealed ? 1.801 : 1.84, 0]}>
      <cylinderGeometry args={[0.018, 0.025, sealed ? 0.038 : 0.13, 12]} />
      <meshStandardMaterial color="#a4bdb6" transparent opacity={0.66} />
    </mesh>
  </group>
}

export function MaterialApparatus() {
  return <><Glassware /><HandTools /></>
}

export function TrialApparatus() {
  const material = useRef<MeshStandardMaterial>(null!)
  const glow = useRef<PointLight>(null!)
  useFrame(() => {
    const [r, g, b] = glowColorAt(liveTrials.heat)
    material.current.emissive.setRGB(r, g, b)
    material.current.emissiveIntensity = liveTrials.glow * 4
    glow.current.color.copy(material.current.emissive)
    glow.current.intensity = liveTrials.glow * 4
  })
  return <>
    <group position={[-0.42, 0, -2.25]}>
      <Block at={[0, 1.08, 0]} size={[0.49, 0.12, 0.37]} color="#5a4030" />
      <mesh position={[0, 1.41, 0]}><torusGeometry args={[0.108, 0.013, 9, 24, Math.PI]} /><meshStandardMaterial ref={material} color="#2b1b12" /></mesh>
      <mesh position={[0, 1.46, 0]} scale={[0.25, 0.34, 0.25]}><sphereGeometry args={[1, 20, 16]} /><meshPhysicalMaterial color="#ccddcf" roughness={0.17} transparent opacity={0.26} depthWrite={false} /></mesh>
      <pointLight ref={glow} position={[0, 1.48, 0]} intensity={0} distance={3.5} />
      <TrialBasket />
    </group>
    <Stove />
  </>
}
