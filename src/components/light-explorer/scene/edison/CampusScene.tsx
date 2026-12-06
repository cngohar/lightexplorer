'use client'

import { useEffect, useMemo, useRef, type ReactNode, type RefObject } from 'react'
import { useFrame } from '@react-three/fiber'
import { Group, MathUtils, RepeatWrapping, Shape } from 'three'
import { Block } from '../WorkshopAvatar'
import { brickTexture, groundGrainTexture } from '../tungsten/period-textures'
import { FactoryFloorboards, FactoryLighting } from './FactoryDressing'
import { FactorySign } from './FactoryProps'
import { BUILDING_IDS, DOOR_Z, STAIR_FOOT, STAIR_STEPS, TOP_STEP, UPPER_FLOOR, indoorPoint, yardPoint, type Building, type CampusArea, type CampusPoint } from './campus-layout'

import type { CampusScenario } from './campus-scenarios'

const BOARDS = ['#826e59', '#8b745c', '#87725b']
const GROUND = '#756847'
const DOOR_WIDTH = 1.84
const GABLE = new Shape().moveTo(-6.12, 0).lineTo(0, 0.96).lineTo(6.12, 0).closePath()

function BrickFront({ height, tint, seed, yellow }: { height: number; tint: string; seed: number; yellow: boolean }) {
  const map = useMemo(() => {
    const texture = brickTexture(seed, yellow).clone()
    if (yellow) texture.wrapS = texture.wrapT = RepeatWrapping
    texture.repeat.set(3.2, height * 0.74)
    return texture
  }, [height, seed, yellow])
  useEffect(() => () => map.dispose(), [map])
  return <>
    {[-3.47, 3.47].map((x) => <mesh key={x} position={[x, height / 2, 6.11]}>
      <planeGeometry args={[5.06, height]} /><meshStandardMaterial map={map} color={tint} roughness={0.91} />
    </mesh>)}
  </>
}

function Window({ x, y, z, wall = false, industrial = false, metalLintel = false }: { x: number; y: number; z: number; wall?: boolean; industrial?: boolean; metalLintel?: boolean }) {
  return (
    <group position={[x, y, z]}>
      <Block at={[0, 0, 0]} size={[1.44, 1.54, 0.12]} color="#524131" />
      <Block at={[0, 0, 0.075]} size={[1.25, 1.35, 0.04]} color={wall ? '#c8a970' : '#ddc391'} glow />
      <Block at={[0, 0, 0.105]} size={[0.07, 1.4, 0.04]} color="#695843" />
      <Block at={[0, 0, 0.105]} size={[1.27, 0.065, 0.04]} color="#695843" />
      {industrial && <>
        {[-0.41, 0.41].map((y) => <Block key={y} at={[0, y, 0.106]} size={[1.27, 0.034, 0.042]} color="#5c564b" />)}
        <Block at={[0, 0.79, 0.075]} size={[1.72, 0.16, 0.14]} color={metalLintel ? '#625d54' : '#ac9277'} />
      </>}
      <Block at={[0, -0.765, 0.1]} size={[1.62, 0.09, 0.2]} color="#795a3d" />
    </group>
  )
}

function Exterior({ scenario, id, inside, position, reducedMotion, onDoor }: {
  scenario: CampusScenario; id: Building; inside: boolean; position: RefObject<CampusPoint>; reducedMotion: boolean; onDoor: (id: Building) => void
}) {
  const door = useRef<Group>(null)
  const { x, z, name, wall, trim } = scenario.buildings[id]
  const tall = id === 'lab'
  const industrial = !scenario.upstairs
  const american = scenario.era === 'langmuir'
  const height = american ? (tall ? 5.95 : id === 'glass' ? 4.2 : 4.65) : tall ? 5.6 : industrial ? (id === 'shop' ? 4.28 : 3.8) : 3.35
  const tungsten = scenario.era === 'tungsten'
  const parapet = industrial && (american || tall || tungsten)
  const nameplateWidth = industrial ? 4.18 : 3.52
  const entranceHeight = 2.42
  useFrame((_, delta) => {
    if (!door.current) return
    const p = position.current
    const near = Math.abs(p.x - x) < 1.9 && Math.abs(p.z - z - DOOR_Z) < 2.1
    const angle = near ? 1.64 : 0
    door.current.rotation.y = reducedMotion ? angle : MathUtils.damp(door.current.rotation.y, angle, 12, Math.min(delta, 0.1))
  })
  return (
    <group name={name} position={[x, 0, z]}>
      {!inside && (
        <>
          {[-3.47, 3.47].map((side) => (
            <group key={side}>
              <Block at={[side, height / 2, 5.93]} size={[5.06, height, 0.32]} color={wall} />
              <Block at={[side, height / 2, -5.92]} size={[5.08, height, 0.28]} color={wall} />
            </group>
          ))}
          <Block at={[0, (height + entranceHeight) / 2, 5.93]} size={[1.86, height - entranceHeight, 0.32]} color={wall} />
          {(industrial || id === 'shop') && <BrickFront height={height} seed={scenario.year} yellow={tungsten} tint={tungsten || !industrial ? '#ffffff' : wall} />}
          {tall && !industrial && Array.from({ length: 20 }, (_, row) => {
            const y = (row + 1) * 0.265
            return [-3.46, 3.46].map((side) => <Block key={`${row}:${side}`} at={[side, y, 6.104]} size={[5.05, 0.015, 0.022]} color="#aa936f" />)
          })}
          {id === 'glass' && !industrial && Array.from({ length: 12 }, (_, i) => i < 6 ? -5.75 + i * 0.79 : 1.8 + (i - 6) * 0.79).map((line) => (
            <Block key={line} at={[line, height / 2, 6.101]} size={[0.019, height, 0.017]} color="#8d6b4d" />
          ))}
          {[-5.98, 5.98].map((side) => <Block key={side} at={[side, height / 2, 0]} size={[0.29, height, 12]} color={wall} />)}
          {parapet ? <>
            <Block at={[0, height + 0.03, 0]} size={[12.3, 0.22, 12.28]} color="#55514b" />
            <Block at={[0, height + 0.36, 6.05]} size={[12.3, 0.48, 0.34]} color={wall} />
            <Block at={[0, height + 0.61, 6.05]} size={[12.42, 0.13, 0.49]} color="#b19b81" />
          </> : <>
            <mesh position={[0, height, 6.1]}>
              <shapeGeometry args={[GABLE]} /><meshStandardMaterial color={wall} />
            </mesh>
            {[-1, 1].map((side) => (
              <group key={side} position={[side * 3.11, height + 0.49, 0]} rotation-z={-side * 0.154}>
                <Block at={[0, 0, 0]} size={[6.5, 0.19, 12.68]} color={id === 'shop' ? '#473b33' : '#52453a'} />
              </group>
            ))}
          </>}
          {industrial && [-5.73, -1.94, 1.94, 5.73].map((x) => <Block key={x} at={[x, height / 2, 6.12]} size={[0.28, height, 0.20]} color={wall} />)}
          {american && <Block at={[0, height - 0.32, 6.15]} size={[12.18, 0.14, 0.24]} color="#a17a5f" />}
          {(id === 'glass' ? [-2.45, 2.45] : [-4.28, -2.48, 2.48, 4.28]).map((localX) => (
            <group key={localX}>
              <Window x={localX} y={1.54} z={6.16} wall industrial={industrial} metalLintel={tungsten} />
              {tall && <Window x={localX} y={4.04} z={6.16} wall industrial={industrial} metalLintel={tungsten} />}
            </group>
          ))}
          {id === 'glass' && <Block at={[4.1, 3.96, -2.2]} size={[0.61, 1.55, 0.67]} color="#815143" />}
        </>
      )}
      <group onClick={(event) => { event.stopPropagation(); onDoor(id) }}>
        <Block at={[0, 0.013, DOOR_Z]} size={[2.03, 0.058, 0.46]} color="#8f7655" />
        <FactorySign name={name} color="#e2ba83" at={[0, 2.76, 6.15]} size={[nameplateWidth, 0.52]} />
        {[-1, 1].map((side) => <Block key={side} at={[side * 0.98, 1.22, DOOR_Z]} size={[0.14, 2.44, 0.31]} color={trim} />)}
        <Block at={[0, entranceHeight, DOOR_Z]} size={[2.12, 0.14, 0.33]} color={trim} />
        <mesh position={[0, 1.14, DOOR_Z + 0.2]}>
          <planeGeometry args={[2.07, 2.5]} />
          <meshBasicMaterial visible={false} side={2} />
        </mesh>
        <group ref={door} name={`${name} door`} position={[-DOOR_WIDTH / 2, 0, DOOR_Z]}>
          <Block at={[DOOR_WIDTH / 2, 1.2, 0]} size={[DOOR_WIDTH, 2.4, 0.085]} color={trim} />
          <Block at={[DOOR_WIDTH / 2, 1.65, 0.052]} size={[1.5, 0.76, 0.03]} color="#9e855c" />
          <Block at={[DOOR_WIDTH / 2, 0.585, 0.053]} size={[1.51, 0.83, 0.035]} color="#806044" />
          <Block at={[1.63, 1.14, 0.08]} size={[0.085, 0.105, 0.095]} color="#b49655" />
          {[0.54, 1.87].map((y) => <Block key={y} at={[0.11, y, 0.054]} size={[0.25, 0.064, 0.027]} color="#51473c" />)}
        </group>
      </group>
    </group>
  )
}

function Interior({ scenario, id, night, reducedMotion, walk, children }: {
  scenario: CampusScenario; id: Building; night: boolean; reducedMotion: boolean; walk: (p: CampusPoint) => void; children: ReactNode
}) {
  const lab = scenario.upstairs && id === 'lab'
  const x = scenario.buildings[id].x
  const height = lab ? UPPER_FLOOR : 0
  const walkInside = (point: { x: number; z: number }) => walk(indoorPoint(id, point.x, point.z, scenario.upstairs))
  return (
    <group position={[x, 0, scenario.buildings[id].z]}>
      <group position-y={height}>
        <mesh name={`${id} floor`} position={[0, -0.035, lab ? -1.64 : 0]} rotation-x={-Math.PI / 2}
          onClick={(event) => { event.stopPropagation(); walkInside(event.point) }}>
          <planeGeometry args={[12, lab ? 8.72 : 12.1]} />
          <meshStandardMaterial color="#594432" />
        </mesh>
        <group position-z={lab ? -1.64 : 0} scale-z={lab ? 0.727 : 1}><FactoryFloorboards /></group>
        <Block at={[0, 1.61, -5.91]} size={[12, 3.22, 0.22]} color={scenario.era === 'langmuir' ? '#7c8276' : '#685947'} />
        {[-3.95, 3.95].map((side) => <Window key={side} x={side} y={1.97} z={-5.79} />)}
        {[-5.9, 5.9].map((side) => (
          <group key={side} position-x={side}>
            <Block at={[0, 1.58, lab ? -1.12 : 0]} size={[0.22, 3.17, lab ? 9.61 : 12]} color={scenario.era === 'langmuir' ? '#737d74' : '#645241'} />
            <Block at={[0, 0.51, lab ? -1.12 : 0]} size={[0.27, 1, lab ? 9.61 : 12]} color="#503e30" />
            <group rotation-y={side > 0 ? -Math.PI / 2 : Math.PI / 2}>
              <Window x={-2.1} y={1.97} z={0.17} />
              <Window x={1.1} y={1.97} z={0.17} />
            </group>
          </group>
        ))}
        {!scenario.upstairs && [-2.6, 1.7].map((z) => <group key={z}>
          <Block at={[0, 3.02, z]} size={[11.7, 0.22, 0.20]} color="#5b574f" />
          <Block at={[-5.67, 2.52, z]} size={[0.17, 0.93, 0.17]} color="#5b574f" />
          <Block at={[5.67, 2.52, z]} size={[0.17, 0.93, 0.17]} color="#5b574f" />
        </group>)}
        <FactoryLighting electric={!scenario.upstairs} night={night} reducedMotion={reducedMotion} />
        {children}
      </group>
      {lab && (
        <group name="Main Laboratory stairs" onClick={(event) => { event.stopPropagation(); walkInside(event.point) }}>
          {Array.from({ length: STAIR_STEPS }, (_, i) => {
            const depth = (STAIR_FOOT - TOP_STEP) / STAIR_STEPS
            const top = UPPER_FLOOR * (i + 1) / STAIR_STEPS
            return <Block key={i} at={[0, top / 2, STAIR_FOOT - depth * (i + 0.5)]} size={[2.24, top, depth + 0.025]} color={BOARDS[i % BOARDS.length]} />
          })}
          {[-1.18, 1.18].map((side) => (
            <group key={side} position-x={side}>
              <group position={[0, 2.05, (STAIR_FOOT + TOP_STEP) / 2]} rotation-x={0.679}>
                <Block at={[0, 0, 0]} size={[0.085, 0.085, 3.77]} color="#5d4431" />
              </group>
              {[3.12, 5.44].map((z, i) => <Block key={z} at={[0, i ? 0.53 : 1.42, z]} size={[0.11, i ? 1.06 : 2.84, 0.12]} color="#654c35" />)}
            </group>
          ))}
        </group>
      )}
    </group>
  )
}

export default function CampusScene({ scenario, area, position, night, reducedMotion, onDoor, onRecords, walk, yard, children }: {
  scenario: CampusScenario; area: CampusArea; position: RefObject<CampusPoint>; night: boolean; reducedMotion: boolean
  onDoor: (building: Building) => void; onRecords: () => void; walk: (point: CampusPoint) => void; yard?: ReactNode; children: ReactNode
}) {
  const industry = !scenario.upstairs
  const tungsten = scenario.era === 'tungsten'
  const american = scenario.era === 'langmuir'
  const sky = american ? '#adb6b9' : industry ? '#c1ad98' : '#c4baa3'
  const ground = useMemo(() => groundGrainTexture(scenario.year), [scenario.year])
  return (
    <>
      <color attach="background" args={[area === 'yard' ? (night ? '#3d475c' : sky) : '#312b24']} />
      <fog attach="fog" args={[area === 'yard' ? sky : '#312b24', area === 'yard' ? 43 : 25, 100]} />
      <hemisphereLight args={[night ? '#a6adca' : '#fff0d2', '#756057', area === 'yard' ? 2.43 : 1.88]} />
      <directionalLight position={[-6, 12, 6]} color="#ffe2ae" intensity={night ? 0.42 : 1.65} />
      <mesh name="Yard ground" position={[0, -0.05, 8]} rotation-x={-Math.PI / 2}
        onClick={(event) => { event.stopPropagation(); walk(yardPoint(event.point.x, event.point.z)) }}>
        <planeGeometry args={[180, 160]} />
        <meshStandardMaterial color={american ? '#666356' : industry ? '#756358' : GROUND} map={ground} bumpMap={ground} bumpScale={0.012} roughness={0.96} />
      </mesh>
      {area === 'yard' && (
        <>
          <Block at={[0, -0.042, 8.36]} size={[42.7, 0.065, 3.7]} color="#968266" />
          {BUILDING_IDS.map((id) => {
            const front = scenario.buildings[id].z + DOOR_Z
            return <Block key={id} at={[scenario.buildings[id].x, -0.036, (front + 8.03) / 2]} size={[3.02, 0.07, 8.11 - front]} color="#a99573" />
          })}
          {tungsten ? <UjpestYard onRecords={onRecords} /> : industry ? <IndustrialYard american={american} /> : [-22.8, -11.5, -5, 5.6, 11.8, 22.6].map((x, i) => (
            <group key={x} position={[x, 0, -9.5 - (i % 3) * 2.4]}>
              <Block at={[0, 1.38, 0]} size={[0.35, 2.76, 0.34]} color="#574b3b" />
              <mesh position-y={3.17} scale={[1.1, 1.35, 0.93]}>
                <icosahedronGeometry args={[1.65, 1]} />
                <meshStandardMaterial color={i % 2 ? '#575941' : '#696c49'} flatShading />
              </mesh>
            </group>
          ))}
          {american && <SchenectadyRail />}
          {yard}
        </>
      )}
      {(area === 'yard' ? BUILDING_IDS : [area]).map((id) => (
        <Exterior key={id} scenario={scenario} id={id} inside={area === id} position={position} reducedMotion={reducedMotion} onDoor={onDoor} />
      ))}
      {area !== 'yard' && <Interior scenario={scenario} id={area} night={night} reducedMotion={reducedMotion} walk={walk}>{children}</Interior>}
    </>
  )
}

function SchenectadyRail() {
  return <>
    <Block at={[0, -0.014, 16.6]} size={[46, 0.075, 1.7]} color="#514b43" />
    {Array.from({ length: 63 }, (_, i) => <Block key={i} at={[(i - 31) * 0.72, 0.03, 16.6]} size={[0.16, 0.08, 1.55]} color="#554035" />)}
    {[16.08, 17.12].map((z) => <Block key={z} at={[0, 0.087, z]} size={[46, 0.085, 0.075]} color="#7f7b70" />)}
    {[-7.25, 6.08].map((x) => <group key={x} position={[x, 0, -7.46]}>
      <Block at={[0, 1.67, 0]} size={[2.0, 3.34, 2.35]} color="#815c49" />
      <Block at={[0, 3.38, 0]} size={[2.26, 0.19, 2.59]} color="#584e46" />
    </group>)}
  </>
}

function IndustrialYard({ american }: { american: boolean }) {
  return <>
    {[-22, -10, 1.3, 13.8, 23].map((x, i) => (
      <group key={x} position={[x, 0, -17 + i % 2 * 1.95]}>
        <Block at={[0, 2.36, 0]} size={[10.75, 4.72, 3.1]} color={american ? '#6d6e68' : '#8f7565'} />
        <Block at={[0, 4.76, 0]} size={[11.02, 0.2, 3.26]} color="#5b574e" />
        {[-3.8, -1.9, 0, 1.9, 3.8].map((offset) => <Window key={offset} x={offset} y={2.5} z={1.6} industrial />)}
      </group>
    ))}
    {(american ? [-17.7, 20.5] : [-6.7, 16.8]).map((x, i) => (
      <group key={x} position={[x, 0, -12.5 - i * 3.5]}>
        <mesh position-y={4.63}><cylinderGeometry args={[0.39, 0.69, 9.26, 12]} />
          <meshStandardMaterial color={american ? '#695954' : '#835a4a'} roughness={0.9} />
        </mesh>
        {[2.5, 6.65, 8.93, 9.28].map((y, n) => <mesh key={y} position-y={y}>
          <cylinderGeometry args={[0.66 - n * 0.068, 0.68 - n * 0.068, 0.12, 12]} /><meshStandardMaterial color="#6a574c" />
        </mesh>)}
      </group>
    ))}
    {american ? [-9.2, 9.4].map((x) => <group key={x} position={[x, 0, 4.9]}>
      <Block at={[0, 1.85, 0]} size={[0.105, 3.7, 0.105]} color="#524a3c" />
      <Block at={[0.26, 3.58, 0]} size={[0.63, 0.085, 0.085]} color="#524a3c" />
      <Block at={[0.54, 3.5, 0]} size={[0.19, 0.14, 0.22]} color="#ceb383" glow />
    </group>) : [-0.47, 0.47].map((offset) => <Block key={offset} at={[0, -0.008, offset + 10.75]} size={[42.8, 0.046, 0.081]} color="#7c7469" />)}
  </>
}

function UjpestYard({ onRecords }: { onRecords: () => void }) {
  return <group name="Reconstructed Váci út courtyard">
    <group name="Industrial tramway spur">
      {Array.from({ length: 44 }, (_, i) => <Block key={i} at={[-21.5 + i, -0.022, 11.05]} size={[0.13, 0.039, 1.52]} color="#615348" />)}
      {[10.56, 11.54].map((z) => <Block key={z} at={[0, 0.005, z]} size={[44, 0.03, 0.055]} color="#504d47" />)}
    </group>
    <group name="Administration and Váci út gate" position={[-10.4, 0, 1.8]} onClick={(event) => { event.stopPropagation(); onRecords() }}>
      <Block at={[-4, 1.42, 16.15]} size={[0.66, 2.84, 0.68]} color="#bf9f68" />
      <Block at={[4, 1.42, 16.15]} size={[0.66, 2.84, 0.68]} color="#bf9f68" />
      <Block at={[0, 2.77, 16.15]} size={[7.6, 0.16, 0.2]} color="#4d4a40" />
      <FactorySign name="Egyesült Villamossági Rt." color="#f5d499" at={[0, 3, 16.29]} size={[4.2, 0.46]} />
      <Block at={[-6.1, 1.28, 16.2]} size={[3.6, 2.56, 2.8]} color="#c3a570" />
      <Block at={[-6.1, 2.7, 16.2]} size={[3.84, 0.25, 3.08]} color="#605446" />
      <Window x={-6.1} y={1.39} z={17.65} />
      <FactorySign name="Administration · Records" color="#f5d499" at={[-6.1, 2.36, 17.65]} size={[2.8, 0.29]} />
    </group>
    <group name="Director’s villa" position={[-22.9, 0, 0.2]}>
      <Block at={[0, 1.76, 0]} size={[4.16, 3.52, 3.65]} color="#c8b28c" />
      {[-1, 1].map((side) => <group key={side} position={[side * 1.06, 3.79, 0]} rotation-z={-side * 0.27}><Block at={[0, 0, 0]} size={[2.37, 0.22, 4.07]} color="#665043" /></group>)}
      <Window x={0} y={1.7} z={1.86} />
      <FactorySign name="Director’s villa" color="#e8c791" at={[0, 2.84, 1.87]} size={[2.44, 0.34]} />
    </group>
    <group name="Engine, boiler and gas works" position={[22.85, 0, -1.2]}>
      <Block at={[0, 1.85, 0]} size={[4.25, 3.7, 5.4]} color="#bca171" />
      <Block at={[0, 3.79, 0]} size={[4.48, 0.23, 5.58]} color="#565046" />
      <Window x={0} y={1.57} z={2.73} industrial />
      <FactorySign name="Mechanical & power works" color="#e8c791" at={[0, 2.84, 2.75]} size={[3.74, 0.36]} />
      <mesh position={[0.7, 4.19, -3.15]}><cylinderGeometry args={[0.34, 0.54, 8.38, 14]} />
        <meshStandardMaterial color="#9c7d52" roughness={0.88} />
      </mesh>
      <mesh position={[-1.2, 1.35, -4.8]}><cylinderGeometry args={[1.2, 1.2, 2.7, 18]} />
        <meshStandardMaterial color="#5e5c53" roughness={0.87} />
      </mesh>
    </group>
  </group>
}
