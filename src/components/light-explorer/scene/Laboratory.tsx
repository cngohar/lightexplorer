'use client'

import { useEffect, useMemo, useRef, type RefObject, type ReactNode } from 'react'
import { useFrame } from '@react-three/fiber'
import { Html } from '@react-three/drei'
import { MathUtils, type Group, type MeshStandardMaterial, type PointLight } from 'three'
import { liveTrials, useExplorer } from '@/lib/explorer-store'
import { glowColorAt } from '@/lib/explorer-physics'
import { motionPref } from '@/lib/motion-preference'
import { makePlankGrainTexture } from '@/lib/scene-textures'
import { setSceneCursor } from '@/lib/safe-canvas-events'
import type { MenloProp } from './menlo/menlo-evidence'
import { TRIAL_CATEGORIES, type TrialCandidate } from '@/data/trial-candidates'
import { Block } from './WorkshopAvatar'
import EdisonLamp, { LampGlowLight, ScrewBaseGhost } from './lamp/EdisonLamp'
import { makeFilamentGeometry } from './lamp/filament-geometry'
import { BenchWear, Books, Glassware, HandTools, Inkwell, Matchbox1879, NightMoth, NotebookProp, OpenBook, PocketWatch, SpentLamp, TrialBasket, WireCoil } from './BenchDressing'
import { BatteryBox, Cords, CurrentPath, Galvanometer, KnifeSwitch, SealFlame, SprengelTubes, VacuumHose, VacuumPump } from './BenchEquipment'
import { Stove } from './Stove'

export function BenchProp({ inspect, children }: { inspect: () => void; children: ReactNode }) {
  return <group onClick={(e) => { e.stopPropagation(); if (e.delta <= 2) inspect() }}
    onPointerOver={(e) => setSceneCursor(e, 'pointer')} onPointerOut={(e) => setSceneCursor(e, 'grab')}>{children}</group>
}

export function LampBench({ showLamp, benchZ, visit, jobSwitch, platinumTest, recordedDeflection, pins, inspect, watchSet, matchStrike, screwGhost }: {
  showLamp: boolean; benchZ: number; visit: () => void; jobSwitch?: RefObject<number>;
  platinumTest?: RefObject<number>;
  recordedDeflection?: Parameters<typeof Galvanometer>[0]['recordedDeflection'];
  pins: boolean; inspect: (id: MenloProp) => void; watchSet: boolean; matchStrike: RefObject<number>
  screwGhost?: boolean
}) {
  const build = useExplorer((s) => s.buildActive)
  const october = useExplorer((s) => s.menloSpecimen === 'october')
  const flash = useRef<PointLight>(null)
  useFrame(() => {
    if (flash.current) flash.current.intensity = Math.max(0, 1 - (performance.now() - matchStrike.current) / 1100) * 5
  })
  const grain = useMemo(() => makePlankGrainTexture(), [])
  return <>
    <group onClick={(e) => { e.stopPropagation(); if (e.delta <= 2) visit() }}>
      {['#8b6242', '#956b47', '#896347'].map((color, i) => <mesh key={color} position={[-0.14, 0.93, (i - 1) * 0.51]} rotation-y={Math.PI / 2}>
        <boxGeometry args={[0.506, 0.14, 2.67]} /><meshStandardMaterial map={grain} color={color} roughness={0.85} />
      </mesh>)}
      {[-1.32, 1.04].flatMap((x) => [-0.59, 0.59].map((z) => <Block key={x + ':' + z} at={[x, 0.44, z]} size={[0.15, 0.88, 0.15]} color="#513a29" />))}
      {[-0.59, 0.59].map((z) => <Block key={z} at={[-0.14, 0.81, z]} size={[2.23, 0.14, 0.086]} color="#60422b" />)}
      <Block at={[-0.14, 0.29, -0.59]} size={[2.27, 0.08, 0.085]} color="#654831" />
      <KnifeSwitch jobSwitch={jobSwitch} />
      <BenchProp inspect={() => inspect('battery')}><BatteryBox /></BenchProp>
      <BenchProp inspect={() => inspect('galvanometer')}><Galvanometer platinumTest={platinumTest} recordedDeflection={recordedDeflection} /></BenchProp>
      <Cords /><CurrentPath /><Books /><OpenBook />
      <BenchProp inspect={() => inspect('spent')}><SpentLamp /></BenchProp>
      <NotebookProp /><Inkwell /><WireCoil />
      <BenchProp inspect={() => inspect('watch')}><PocketWatch octoberTime={watchSet && october} /></BenchProp>
      <BenchProp inspect={() => inspect('match')}><Matchbox1879 /></BenchProp>
      <pointLight ref={flash} position={[-0.55, 1.17, -0.48]} color="#ffd18b" intensity={0} distance={2.5} />
      <BenchWear />
    </group>
    {showLamp && <group onClick={(e) => { e.stopPropagation(); if (e.delta <= 2 && !useExplorer.getState().menloFocus) visit() }}><EdisonLamp benchZ={benchZ} pins={pins} /><LampGlowLight /><NightMoth /></group>}
    {screwGhost && <ScrewBaseGhost />}
    {build && <><VacuumPump /><VacuumHose /><SealFlame /></>}
  </>
}

export function VacuumApparatus({ visit, highlightTip }: { visit: () => void; highlightTip?: boolean }) {
  const sealed = useExplorer((s) => s.sealed)
  const level = useExplorer((s) => s.vacuumLevel)
  const filament = useRef<MeshStandardMaterial>(null)
  useFrame((_, delta) => {
    if (!filament.current) return
    const target = useExplorer.getState().warmingVacuum ? 2.6 : 0
    filament.current.emissiveIntensity = motionPref.reduced ? target : MathUtils.damp(filament.current.emissiveIntensity, target, 3.7, Math.min(delta, 0.1))
  })
  return <group onClick={(e) => { e.stopPropagation(); visit() }}>
    <VacuumPump /><SprengelTubes /><VacuumHose fixedTip /><SealFlame fixedTip />
    <Block at={[0, 1.09, 0]} size={[0.49, 0.13, 0.47]} color="#5a4030" />
    <mesh position={[0, 1.24, 0]}>
      <cylinderGeometry args={[0.061, 0.088, 0.16, 14]} /><meshStandardMaterial color="#a7bcb0" transparent opacity={0.5} depthWrite={false} />
    </mesh>
    {[-0.075, 0.075].map((x) => <mesh key={x} position={[x, 1.3, 0]}>
      <cylinderGeometry args={[0.004, 0.004, 0.22, 6]} /><meshStandardMaterial color="#8e8e7d" metalness={0.73} />
    </mesh>)}
    <mesh position={[0, 1.41, 0]}>
      <torusGeometry args={[0.075, 0.006, 7, 20, Math.PI]} />
      <meshStandardMaterial ref={filament} color="#31261c" emissive="#eb641d" emissiveIntensity={0} />
    </mesh>
    <mesh position={[0, 1.47, 0]} scale={[0.24, 0.33, 0.24]}>
      <sphereGeometry args={[1, 24, 16]} />
      <meshPhysicalMaterial color="#bfdde0" transparent opacity={0.41 - level * 0.19} roughness={0.12} metalness={0.22} depthWrite={false} />
    </mesh>
    <mesh position={[0, sealed ? 1.801 : 1.84, 0]}>
      <cylinderGeometry args={[0.018, 0.025, sealed ? 0.038 : 0.13, 12]} />
      <meshStandardMaterial color="#a4bdb6" emissive={highlightTip ? '#ffb559' : '#000000'} transparent opacity={0.8} />
    </mesh>
    {highlightTip && <Html center position={[0.16, 1.88, 0]} zIndexRange={[28, 8]} style={{ pointerEvents: 'none' }}>
      <span className="whitespace-nowrap rounded border border-[#d8c9a8] bg-[#fffaf0] px-1.5 py-0.5 text-[10px] font-semibold text-[#503821]">Glass exhaust tip</span>
    </Html>}
  </group>
}

export function MaterialApparatus() {
  return <><Glassware /><HandTools /></>
}

export function TrialApparatus({ inspectBasket, candidate }: { inspectBasket: () => void; candidate: TrialCandidate | null }) {
  const material = useRef<MeshStandardMaterial>(null!)
  const glow = useRef<PointLight>(null!)
  const spark = useRef<Group>(null)
  const leads = useRef<Group>(null)
  const flakes = useRef<Group>(null)
  const shape = candidate?.profile === 'oxide' ? 'oxide' : candidate?.id === 'platinum-wire' ? 'platinum'
    : candidate?.id === 'tar-lampblack' ? 'spiral' : candidate?.category === TRIAL_CATEGORIES[1] ? 'ribbon'
      : candidate?.id === 'bamboo-splint' ? 'bamboo' : 'thread'
  const geometry = useMemo(() => makeFilamentGeometry(shape, 0.108), [shape])
  useEffect(() => () => geometry.dispose(), [geometry])
  useFrame(() => {
    const [r, g, b] = glowColorAt(liveTrials.heat)
    material.current.emissive.setRGB(r, g, b)
    material.current.emissiveIntensity = liveTrials.glow * 4
    if (spark.current) spark.current.visible = liveTrials.flash > 0
    if (leads.current) leads.current.visible = liveTrials.failure === 'burnt-leads' || liveTrials.failure === 'mica'
    if (flakes.current) flakes.current.visible = liveTrials.failure === 'oxide' || liveTrials.failure === 'bake-break'
    glow.current.color.setRGB(r + liveTrials.flash * 0.5, g + liveTrials.flash * 0.7, b + liveTrials.flash)
    glow.current.intensity = liveTrials.glow * 4 + liveTrials.flash * 5
  })
  return <>
    <group position={[-0.42, 0, -2.25]}>
      <Block at={[0, 1.08, 0]} size={[0.49, 0.12, 0.37]} color="#5a4030" />
      <mesh position={[0, 1.41, 0]} geometry={geometry}><meshStandardMaterial ref={material} color={shape === 'oxide' || shape === 'platinum' ? candidate?.accent : '#2b1b12'} /></mesh>
      {[-0.108, 0.108].map((x) => <Block key={x} at={[x, 1.295, 0]} size={[0.012, 0.23, 0.012]} color="#9d9686" />)}
      <group ref={spark} visible={false} position={[0, 1.43, 0.012]}>
        <mesh rotation-z={0.7}><boxGeometry args={[0.12, 0.011, 0.01]} /><meshBasicMaterial color="#bbe9ff" /></mesh>
        <mesh position={[-0.05, -0.039, 0]} rotation-z={-0.4}><boxGeometry args={[0.038, 0.01, 0.01]} /><meshBasicMaterial color="#ecf9ff" /></mesh>
      </group>
      <group ref={leads} visible={false}>
        <Block at={[0.108, 1.36, 0.007]} size={[0.031, 0.085, 0.02]} color="#31211a" />
        <Block at={[-0.108, 1.345, 0.007]} size={[0.022, 0.088, 0.018]} color="#4a3020" />
      </group>
      <group ref={flakes} visible={false}>
        {[-0.07, 0.01, 0.06].map((x, i) => <mesh key={x} position={[x, 1.23 + i * 0.017, 0.03]} rotation-z={i * 0.8}>
          <boxGeometry args={[0.024, 0.008, 0.015]} /><meshStandardMaterial color={liveTrials.failure === 'bake-break' ? '#433229' : candidate?.accent} />
        </mesh>)}
      </group>
      <mesh position={[0, 1.46, 0]} scale={[0.25, 0.34, 0.25]}><sphereGeometry args={[1, 20, 16]} /><meshPhysicalMaterial color="#ccddcf" roughness={0.17} transparent opacity={0.26} depthWrite={false} /></mesh>
      <pointLight ref={glow} position={[0, 1.48, 0]} intensity={0} distance={3.5} />
      <BenchProp inspect={inspectBasket}><TrialBasket /></BenchProp>
    </group>
    <Stove />
  </>
}
