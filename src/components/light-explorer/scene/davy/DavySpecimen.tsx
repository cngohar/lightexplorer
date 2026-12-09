import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { DoubleSide, Group, Shape } from 'three'
import { SPECIMENS, SPECIMEN_IDS, type Specimen } from '@/data/davy-era'
import { STEEL_LENGTH } from './davy-layout'
import { hotColor } from './davy-simulation'
import { Pick, Piece } from './DavyParts'
import { Plaque } from './DavyPlaque'

function leafShape(burned: boolean) {
  const shape = new Shape()
  const edge = burned
    ? [[-0.051, -0.018], [-0.033, -0.026], [-0.025, -0.012], [-0.011, -0.022], [0.009, -0.010], [0.023, -0.019], [0.038, -0.012], [0.051, -0.021], [0.051, 0.021], [0.025, 0.012], [0.015, 0.023], [0, 0.009], [-0.019, 0.022], [-0.030, 0.014], [-0.051, 0.024]]
    : [[-0.051, -0.029], [0.051, -0.029], [0.051, 0.029], [-0.051, 0.029]]
  shape.moveTo(edge[0][0], edge[0][1])
  for (const [x, y] of edge.slice(1)) shape.lineTo(x, y)
  shape.closePath()
  return shape
}
const freshLeaf = leafShape(false), burnedLeaf = leafShape(true)
function thermalColor(kelvin: number) {
  if (kelvin < 500) return '#344f75'
  if (kelvin < 780) return '#82517e'
  return hotColor(kelvin)
}

export function SpecimenBody({ id, heat = 293, spent = false, contactAge = 0, thermal = false, reduced = false }: {
  id: Specimen; heat?: number; spent?: boolean; contactAge?: number; thermal?: boolean; reduced?: boolean
}) {
  const hot = heat > 780
  const bodyHeat = id === 'steel' || id === 'copper' ? Math.min(heat, 1070) : heat
  const color = thermal ? thermalColor(bodyHeat) : hot ? hotColor(bodyHeat) : SPECIMENS[id].color
  const glow = hot ? Math.min(2, (heat - 780) / 490) : 0
  if (id === 'platinum') {
    const sag = spent ? 0.27 : 0.17 * Math.max(0, (heat - 1180) / 865)
    const half = spent ? 0.062 : 0.074
    return <>{[-1, 1].map((s) => <group key={s} position-x={s * 0.074} rotation-z={s * sag}>
      <Piece at={[-s * half / 2, 0, 0]} size={[half, 0.0025, 0.015]} color={color} metal={0.55} glow={glow} />
      {spent && <mesh position-x={-s * half} scale={[0.007, 0.0045, 0.007]}><sphereGeometry args={[1, 10, 8]} /><meshStandardMaterial color={color} emissive={color} emissiveIntensity={glow} metalness={0.48} roughness={0.35} /></mesh>}
    </group>)}</>
  }
  if (id === 'steel') {
    const length = spent ? STEEL_LENGTH - 0.008 : STEEL_LENGTH
    return <>
      <mesh position-x={(length - STEEL_LENGTH) / 2} rotation-z={Math.PI / 2}>
        <cylinderGeometry args={[0.0015, 0.0015, length, 10]} /><meshStandardMaterial color={color} metalness={0.57} roughness={0.42} emissive={color} emissiveIntensity={glow * 0.6} />
      </mesh>
      {(hot || spent) && <mesh position={[STEEL_LENGTH / 2 - 0.004, 0.002, 0]} scale={[0.007, 0.005, 0.005]}>
        <sphereGeometry args={[1, 12, 8]} /><meshStandardMaterial color={hot ? '#fff4da' : '#4c4743'} emissive="#ffefc4" emissiveIntensity={glow * 2.4} />
      </mesh>}
    </>
  }
  if (id === 'copper') return <>
    <mesh rotation-x={-Math.PI / 2}><shapeGeometry args={[spent ? burnedLeaf : freshLeaf]} /><meshStandardMaterial color={color} side={DoubleSide} metalness={0.56} roughness={0.44} emissive={color} emissiveIntensity={glow * 0.58} /></mesh>
    {heat > 980 && [-1, 1].map((s) => <group key={s} position-z={s * (spent ? 0.018 : 0.028)}>
      {[-1, 0, 1].map((i) => <group key={i} position-x={i * 0.025} rotation-y={spent ? s * i * 0.2 : 0}>
        <Piece at={[0, 0.0015, 0]} size={[0.026, 0.0027, 0.003]} color={thermal ? thermalColor(heat) : '#75d569'} glow={Math.min(1.6, (heat - 980) / 150)} />
      </group>)}
    </group>)}
  </>
  const flash = spent && contactAge < 0.17 && !reduced
  const spread = spent ? Math.min(1, Math.max(0, (contactAge - 0.12) / 0.22)) * 0.010 : 0.005
  const ember = flash ? '#fffadf' : thermal ? thermalColor(heat) : heat > 950 ? '#ec6839' : heat > 600 ? '#a63c25' : '#493c34'
  return <>{[-1, 1].map((s) => <group key={s} position-x={s * (0.075 + spread)} rotation-z={s * Math.PI / 2}>
    <mesh><cylinderGeometry args={[0.016, 0.021, 0.15, 7]} /><meshStandardMaterial color="#34312d" roughness={1} /></mesh>
    <mesh position-y={0.074} scale={[0.015, 0.009, 0.015]}><icosahedronGeometry args={[1, 1]} /><meshStandardMaterial color={spent ? ember : '#332e2a'} emissive={ember} emissiveIntensity={spent ? Math.max(0, (heat - 480) / 390) : 0} /></mesh>
  </group>)}{flash && <mesh><octahedronGeometry args={[0.018]} /><meshBasicMaterial color="#fff9e7" toneMapped={false} /></mesh>}</>
}

export function Tongs() {
  return <group>{[-1, 1].map((s) => <group key={s} position={[s * 0.010, -0.004, 0.065]} rotation-y={-s * 0.15}>
    <Piece at={[0, 0, 0]} size={[0.006, 0.005, 0.135]} color="#6c726c" metal={0.53} />
    <Piece at={[0, 0.002, -0.061]} size={[0.009, 0.010, 0.021]} color="#8c9087" metal={0.40} />
  </group>)}<Piece at={[0, -0.004, 0.138]} size={[0.017, 0.009, 0.018]} color="#726858" metal={0.43} /></group>
}
function TraySample({ id, selected, reduced, choose }: { id: Specimen; selected: boolean; reduced: boolean; choose: () => void }) {
  const lift = useRef<Group>(null)
  useFrame((_, dt) => {
    if (!lift.current) return
    const f = reduced ? 1 : 1 - Math.exp(-9 * dt)
    lift.current.position.y += ((selected ? 0.146 : 0.027) - lift.current.position.y) * f
    lift.current.rotation.z += ((selected ? 0.09 : 0) - lift.current.rotation.z) * f
  })
  return <>
    <Piece at={[0, -0.006, 0]} size={[0.36, 0.017, 0.39]} color={selected ? '#aa8b50' : '#79634d'} />
    <Piece at={[0, 0.005, 0]} size={[0.335, 0.012, 0.36]} color={selected ? '#60775a' : '#3e5248'} />
    <group ref={lift} position-y={0.027}><SpecimenBody id={id} />{selected && <Tongs />}</group>
    <Plaque text={SPECIMENS[id].name} at={[0, 0.019, 0.138]} width={0.31} tilt={-Math.PI / 2} />
    <Pick name={'Specimen · ' + id} at={[0, 0.074, 0]} size={[0.375, 0.18, 0.40]} operate={choose} />
  </>
}
export function SpecimenTray({ specimen, reduced, choose }: { specimen: Specimen | null; reduced: boolean; choose: (id: Specimen) => void }) {
  return <>
    <Piece at={[5.35, 1.0, -7.75]} size={[1.65, 0.042, 0.53]} color="#46574d" />
    {SPECIMEN_IDS.map((id, i) => <group key={id} position={[4.75 + i * 0.40, 1.035, -7.75]}>
      <TraySample id={id} selected={specimen === id} reduced={reduced} choose={() => choose(id)} />
    </group>)}
    <Plaque text="Specimens" width={0.61} at={[5.35, 0.87, -7.21]} />
  </>
}
