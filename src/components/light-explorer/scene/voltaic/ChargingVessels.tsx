import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { DoubleSide, Group, MathUtils, Mesh, Vector2 } from 'three'
import { Pick, Pin } from '../davy/DavyParts'
import { Plaque } from '../davy/DavyPlaque'
import { APPARATUS_DETAIL, type DetailProps } from './apparatus-detail'
import { canMeasure, MEASURE_LABEL, RECIPES, reserve, type BatteryCharge, type BatteryDesign, type ChargeAction, type Measure } from './battery-charge'

const profile = (points: number[][]) => points.map(([r,y]) => new Vector2(r,y))
const jug = profile([[0,0],[0.047,0],[0.067,0.014],[0.081,0.062],[0.077,0.124],[0.059,0.16],
  [0.064,0.19],[0.057,0.19],[0.052,0.16],[0.069,0.123],[0.073,0.065],[0.054,0.022],[0,0.015]])
const bowl = profile([[0,0],[0.078,0],[0.105,0.017],[0.132,0.12],[0.138,0.128],[0.138,0.138],
  [0.126,0.138],[0.121,0.122],[0.096,0.026],[0,0.018]])
const bottle = profile([[0,0],[0.037,0],[0.042,0.009],[0.042,0.103],[0.039,0.115],[0.019,0.129],
  [0.017,0.153],[0.021,0.155],[0.021,0.163],[0.015,0.163],[0.014,0.145]])

export function ChargingJug({ level, quality, draw }: { level: number; quality: DetailProps['quality']; draw?: () => void }) {
  const { radial } = APPARATUS_DETAIL[quality]
  return <group name="Earthenware pouring jug">
    <mesh><latheGeometry args={[jug,radial]} /><meshStandardMaterial color="#aa6943" roughness={0.31} side={DoubleSide} /></mesh>
    <mesh position={[-0.078,0.103,0]} scale={[0.72,1,1]}><torusGeometry args={[0.057,0.012,7,radial]} /><meshStandardMaterial color="#945332" /></mesh>
    <mesh position={[0.089,0.146,0]} rotation-z={-1}><cylinderGeometry args={[0.021,0.030,0.104,radial,1,true]} />
      <meshStandardMaterial color="#b67b51" side={DoubleSide} /></mesh>
    <mesh position-y={0.182}><cylinderGeometry args={[0.064, 0.061, 0.012, radial, 1, true]} />
      <meshStandardMaterial color="#70452f" roughness={0.25} /></mesh>
    {level > 0 && <mesh position-y={0.027+0.137*level} rotation-x={-Math.PI/2}>
      <circleGeometry args={[0.055+0.018*Math.sin(Math.PI*level),radial]} /><meshStandardMaterial color="#acc7b7" roughness={0.18} />
    </mesh>}
    {draw && <Pick name="Fill pouring jug" at={[0,0.105,0]} size={[0.21,0.22,0.18]} operate={draw} />}
  </group>
}

function SupplyMeasure({ measure, x, used, surface, add, quality, reduced }: DetailProps & {
  measure: Measure; x: number; used: boolean; surface: number; add?: () => void
}) {
  const vessel = useRef<Group>(null), stream = useRef<Mesh>(null)
  const progress = useRef(used ? 1 : 0)
  const { radial } = APPARATUS_DETAIL[quality]
  useFrame((_, dt) => {
    const flask = vessel.current, flow = stream.current
    if (!flask || !flow || !used || progress.current === 1) return
    const t = reduced || quality === 'low' ? 1 : Math.min(1, progress.current + dt / 0.95)
    progress.current = t
    const travel = MathUtils.smoothstep(t, 0, 0.40) * (1 - MathUtils.smoothstep(t, 0.64, 1))
    const lift = MathUtils.smoothstep(t, 0, 0.22) * (1 - MathUtils.smoothstep(t, 0.81, 1))
    const angle = travel * 2.23
    flask.position.set(MathUtils.lerp(x, 0.18, travel), 0.27 * lift, 0)
    flask.rotation.z = angle
    flow.visible = angle > 1.86
    if (flow.visible) {
      const lipY = flask.position.y + Math.cos(angle) * 0.163
      flow.position.set(flask.position.x - Math.sin(angle) * 0.163, (lipY + surface) / 2, 0)
      flow.scale.y = Math.max(0.001, lipY - surface)
    }
  })
  return <>
    <group ref={vessel} position-x={x} name={MEASURE_LABEL[measure] + ' measure'}>
      <mesh><latheGeometry args={[bottle, radial]} /><meshStandardMaterial color={measure === 'water' ? '#a9bbb0' : '#82684b'}
        side={DoubleSide} roughness={0.27} transparent opacity={0.78} depthWrite={false} /></mesh>
      <Plaque at={[0, 0.064, 0.043]} width={0.099} text={MEASURE_LABEL[measure]} />
      {add && <Pick name={'Measure ' + MEASURE_LABEL[measure]} at={[0, 0.083, 0]} size={[0.105, 0.175, 0.10]} operate={add} />}
    </group>
    <Pin at={used ? [x + 0.045, 0.012, 0.037] : [x, 0.165, 0]} radius={0.015} height={0.022} color="#947456" />
    <mesh ref={stream} visible={false}><cylinderGeometry args={[0.0025, 0.003, 1, 6]} />
      <meshStandardMaterial color="#c2d5c7" transparent opacity={0.8} roughness={0.16} /></mesh>
  </>
}

export function ChargingVessels({ run, design, prepare, quality, reduced }: DetailProps & {
  run: BatteryCharge; design: BatteryDesign; prepare: (a: ChargeAction) => void
}) {
  const { radial } = APPARATUS_DETAIL[quality]
  const level = reserve(run, design) / 4
  return <group name="Charging fluid and supplied measures">
    <mesh><latheGeometry args={[bowl,radial]} /><meshStandardMaterial color="#b48b63" side={DoubleSide} roughness={0.52} /></mesh>
    {level > 0 && <mesh position-y={0.025+0.096*level} rotation-x={-Math.PI/2}>
      <circleGeometry args={[0.095+0.026*level,radial]} /><meshStandardMaterial color="#b0c4b7" roughness={0.15} /></mesh>}
    {RECIPES[design].map((measure, i) => <SupplyMeasure key={measure} x={0.23 + i * 0.157}
      used={run.measures.includes(measure)} surface={0.025 + 0.096 * level} {...{ measure, quality, reduced }}
      add={canMeasure(run, design, measure) ? () => prepare({ type: 'measure', measure }) : undefined} />)}
  </group>
}
