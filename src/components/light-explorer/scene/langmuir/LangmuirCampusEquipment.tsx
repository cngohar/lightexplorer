'use client'

import { Block } from '../WorkshopAvatar'
import { Bench } from '../tungsten/workshop/Bench'
import { CurvedWire, useMetal } from '../tungsten/workshop/shared'
import { FactorySign } from '../edison/FactoryProps'
import { PeriodPiece } from '../edison/PeriodEquipment'
import type { CampusArea } from '../edison/campus-layout'
import GasLamp, { LangmuirLampGlowLight } from './GasLamp'
import { CurvesChart } from './Room'
import { CompareBench, GasStation, LampHolder, MeasureDesk, MeteringPanel, TestSwitch, TestWiring } from './Stations'
import { WindingBench } from './WindingBench'
import { LANGMUIR_INSPECTIONS, LANGMUIR_STOPS, type LangmuirInspection } from './langmuir-campus'

const METAL = '#585e5a'

function ExhaustGlassware() {
  const rubber = useMetal('#575047', 0.12, 0.8)
  return (
    <group position={[0.73, 0.79, -0.36]}>
      <FactorySign name="McLeod gauge" at={[-0.08, 0.67, 0.03]} size={[0.43, 0.11]} color="#d8bd8c" />
      <Block at={[-0.08, 0.28, -0.065]} size={[0.3, 0.59, 0.045]} color="#70583d" />
      {[-0.16, 0.01].map((x) => <mesh key={x} position={[x, 0.29, 0]}>
        <cylinderGeometry args={[0.016, 0.016, 0.55, 10]} />
        <meshStandardMaterial color="#c8e1d8" transparent opacity={0.58} />
      </mesh>)}
      <mesh position={[-0.16, 0.24, 0]}><sphereGeometry args={[0.068, 16, 12]} /><meshStandardMaterial color="#bed8d2" transparent opacity={0.54} /></mesh>
      <mesh position={[-0.16, 0.11, 0]}><cylinderGeometry args={[0.011, 0.011, 0.17]} /><meshStandardMaterial color="#949a96" metalness={0.55} /></mesh>
      <FactorySign name="Liquid-air trap" at={[0.27, 0.13, 0.18]} size={[0.29, 0.095]} color="#d8bd8c" />
      <mesh position={[0.27, 0.16, 0]}><cylinderGeometry args={[0.104, 0.091, 0.32]} /><meshStandardMaterial color="#77857c" metalness={0.45} /></mesh>
      <mesh position={[0.27, 0.36, 0]} rotation-x={Math.PI / 2}><torusGeometry args={[0.057, 0.012, 8, 22]} /><meshStandardMaterial color="#b3d6d1" /></mesh>
      <Block at={[0.27, 0.365, 0]} size={[0.012, 0.09, 0.012]} color="#b3d6d1" />
      <Block at={[0.25, 0.41, 0]} size={[0.48, 0.018, 0.018]} color="#b3d6d1" />
      <CurvedWire material={rubber} radius={0.012} points={[[0.49, 0.41, 0], [0.5, 0.18, 0.04], [0.26, 0.028, 0.38], [-0.23, 0.037, 0.6], [-0.38, 0.08, 0.66]]} />
      <FactorySign name="Nitrogen dryer" at={[-0.34, 0.11, 0.32]} size={[0.31, 0.095]} color="#d8bd8c" />
      <mesh position={[-0.34, 0.145, 0.18]} rotation-z={Math.PI / 2}>
        <cylinderGeometry args={[0.048, 0.048, 0.31]} />
        <meshStandardMaterial color="#e3e6cd" transparent opacity={0.7} />
      </mesh>
    </group>
  )
}

function MazdaPole({ night }: { night: boolean }) {
  return (
    <>
      <Block at={[0, 0.09, 0]} size={[1.84, 0.18, 0.55]} color="#796f60" />
      <Block at={[0, 1.22, 0]} size={[0.11, 2.43, 0.11]} color={METAL} />
      <Block at={[0, 2.42, 0]} size={[2.0, 0.12, 0.13]} color={METAL} />
      {[-0.64, 0.64].map((x) => (
        <group key={x} position-x={x}>
          <group position={[0, 2.37, 0]} rotation-z={Math.PI} scale={x > 0 ? 0.94 : 0.78}>
            <PeriodPiece part="lamp" gas doubleCoil={false} sealed lit={night} bound />
          </group>
          <FactorySign name={x < 0 ? '750 W' : '1,000 W'} at={[0, 1.21, 0.18]} size={[0.55, 0.19]} color="#edca89" />
        </group>
      ))}
      <FactorySign name="MAZDA C · 1913 · N₂" at={[0, 0.68, 0.18]} size={[1.75, 0.26]} color="#edca89" />
    </>
  )
}

function ArchiveDisplay() {
  return (
    <>
      <Bench position={[0, 0, 0]} w={1.7} d={0.72} />
      <group position={[-0.48, 0.79, 0]}>
        <Block at={[0, 0.17, 0]} size={[0.51, 0.34, 0.39]} color="#805743" />
        {[-1, 1].map((side) => <group key={side} position={[side * 0.143, 0.385, 0]} rotation-z={-side * 0.49}>
          <Block at={[0, 0, 0]} size={[0.32, 0.055, 0.47]} color="#5b4636" />
        </group>)}
        <Block at={[0.04, 0.12, 0.2]} size={[0.18, 0.24, 0.02]} color="#483d31" />
      </group>
      <FactorySign name="1900 · Steinmetz’s barn" at={[0.33, 0.99, -0.06]} size={[0.68, 0.32]} color="#ebcd99" />
      <FactorySign name="GE RESEARCH · 1900–1955" at={[0, 1.56, -0.32]} size={[1.65, 0.29]} color="#ebcd99" />
    </>
  )
}

export default function LangmuirCampusEquipment({ room, night, onVisit, onPower }: {
  room: CampusArea; night: boolean; onVisit: (id: LangmuirInspection) => void; onPower: () => void
}) {
  return LANGMUIR_STOPS.filter((id) => LANGMUIR_INSPECTIONS[id].room === room).map((id) => {
    const { anchor, label } = LANGMUIR_INSPECTIONS[id]
    return <group key={id} name={label} position={anchor}>
      {id === 'test' && <>
        <Bench position={[0, 0, 0.35]} w={2.6} d={1.1} />
        <LampHolder /><MeteringPanel /><TestWiring />
        <group position-z={0.35}><GasLamp /><LangmuirLampGlowLight /></group>
        <group onClick={(event) => { event.stopPropagation(); onPower() }}><TestSwitch /></group>
      </>}
      {id === 'gas' && <>
        <Bench position={[0, 0, 0]} w={2.45} d={1.12} />
        <GasStation /><ExhaustGlassware />
        <group name="Glass envelope at the exhaust line" position={[0.15, 0.79, -0.2]} scale={0.57}>
          <PeriodPiece part="globe" gas doubleCoil={false} sealed={false} lit={false} />
        </group>
      </>}
      {id === 'winding' && <>
        <Bench position={[0, 0, 0]} w={2.15} d={0.93} />
        <WindingBench />
        <group position={[-0.67, 0.785, -0.12]}>
          <PeriodPiece part="wire" gas doubleCoil={false} sealed={false} lit={false} />
          <Block at={[-0.17, 0.054, 0.19]} size={[0.25, 0.035, 0.025]} color="#76726c" />
          <Block at={[-0.04, 0.054, 0.19]} size={[0.08, 0.08, 0.081]} color="#9e805b" />
        </group>
        <FactorySign name="COOLIDGE · US 1,082,933" at={[-0.68, 1.4, -0.4]} size={[0.96, 0.17]} color="#ebcd99" />
      </>}
      {id === 'life' && <>
        <Bench position={[0, 0, 0]} w={2.2} d={1.05} />
        <CompareBench />
      </>}
      {id === 'plots' && <group position={[1, 0, 2.5]}><MeasureDesk /><CurvesChart /></group>}
      {id === 'archive' && <ArchiveDisplay />}
      {id === 'mazda' && <MazdaPole night={night} />}
      <group onClick={(event) => { event.stopPropagation(); onVisit(id) }}>
        <FactorySign name={id === 'gas' ? 'Gas & exhaust' : label} at={[0, id === 'mazda' ? 2.68 : 1.94, -0.29]} size={[id === 'life' ? 2.05 : 1.7, 0.22]} color="#e5c494" />
      </group>
    </group>
  })
}
