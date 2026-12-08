import { useMemo, useRef, type ReactNode, type RefObject } from 'react'
import { useFrame } from '@react-three/fiber'
import { Group, MathUtils, Vector3 } from 'three'
import { leAudio } from '@/lib/explorer-audio'
import { FactoryPiece, FactoryProcess, SWITCH_CONTACT } from '../edison/FactoryProps'
import FactoryWorker from '../edison/FactoryWorker'
import type { CampusJobScenario } from '../edison/campus-scenarios'
import { demoFor } from '../edison/campus-work'
import { SLOTS, type Action, type Portable, type SlotId, type StationId } from '../edison/factory-work'
import type { CampusPoint } from './campus-position'
import type { CampusJob } from './useCampusJob'
import type { CampusWalker } from './useCampusWalker'

const CARRY_SCALE = 0.82

export type PieceProps = Parameters<typeof FactoryPiece>[0] & {
  preheat?: boolean; mercury?: boolean; coating?: RefObject<number>
}

type WorkVisuals = {
  renderPiece: (props: PieceProps) => ReactNode
  bound: boolean
  fluorescent?: boolean
  twirlTestLamp?: boolean
  showProcess: boolean
}

export function getWorkState(scenario: CampusJobScenario, { shift, animation, action, done, sample, tongs }: CampusJob) {
  const { orders, practices, toolTrial } = scenario
  const active = animation ?? action
  const station = active ? SLOTS[active.slot].station : done ? 'test' : null
  const afterEffect = (effect: Action['effect']) =>
    orders.some((order, index) => (shift.completed ? shift.completed.includes(index) : index < shift.index) && order.kind === 'work' && order.effect === effect)
  const lit = done || (animation?.index !== -1 && animation?.effect === 'light')
  const sealed = afterEffect('seal')
  const held: Portable | null = shift.held ?? (tongs === 'hand' ? 'tongs' : null)
  const demo = demoFor(animation ?? sample, practices, toolTrial)
  const activeDemo = demoFor(animation, practices, toolTrial)
  return { active, station, afterEffect, lit, sealed, held, demo, activeDemo, samplePart: activeDemo ? demo?.input : demo?.output }
}

function WorkMarker({ action, approach, origin, fluorescent, onClick }: {
  action: Action; approach: CampusPoint; origin: [number, number, number]; fluorescent?: boolean; onClick: () => void
}) {
  const [x, y, z] = SLOTS[action.slot].point
  const [ox, , oz] = origin
  const markerY = y + (action.slot === 'testHanging' ? 0.26 : !fluorescent && (action.part === 'lamp' || action.part === 'globe') ? 1.16 : 0.35)
  return (
    <group onClick={(event) => { event.stopPropagation(); onClick() }}>
      <mesh position={[approach.x - ox, 0.012, approach.z - oz]} rotation-x={-Math.PI / 2}>
        <ringGeometry args={[0.44, 0.5, 36]} />
        <meshBasicMaterial color="#ffdd91" transparent opacity={0.88} />
      </mesh>
      <mesh position={[x, markerY, z]} rotation-z={Math.PI}>
        <coneGeometry args={[0.105, 0.19, 4]} />
        <meshBasicMaterial color="#ffd07a" />
      </mesh>
      <mesh position={[x, y + 0.09, z]}>
        <sphereGeometry args={[0.24, 9, 6]} />
        <meshBasicMaterial visible={false} />
      </mesh>
    </group>
  )
}

function WorkAnimation({ action, grip, fraction, sealed, visuals, reducedMotion, onFinish }: {
  action: Action; grip: RefObject<Group | null>; fraction: RefObject<number>; sealed: boolean; visuals: WorkVisuals; reducedMotion: boolean
  onFinish: (action: Action) => void
}) {
  const transfer = useRef<Group>(null)
  const finished = useRef(false)
  const cuePlayed = useRef(false)
  const hand = useMemo(() => new Vector3(), [])
  const bench = useMemo(() => new Vector3(...SLOTS[action.slot].point), [action.slot])
  const duration = reducedMotion ? 0.2 : action.effect ? { blow: 2.6, pump: 2.8, bake: 2.35, cut: 1.65, heat: 1.8, seal: 2, light: 1.9, fit: 1.35, solder: 1.7, mix: 2.2, press: 2.45, sinter: 2.75, wind: 2.7, rewind: 2.7, mount: 2.05, dry: 3.3, fill: 2.65, coat: 2.6, preheat: 1.5, mercury: 1.45, dose: 1.55, etch: 2.3 }[action.effect] : 0.73

  useFrame((_, rawDelta) => {
    fraction.current = Math.min(1, fraction.current + Math.min(0.11, rawDelta) / duration)
  }, -1.5)

  useFrame(() => {
    if (finished.current) return
    const t = fraction.current
    if (!cuePlayed.current) {
      if ((action.effect === 'light' || action.effect === 'preheat') && t >= SWITCH_CONTACT) {
        leAudio.switchClick(action.effect === 'preheat' || !visuals.fluorescent)
        cuePlayed.current = true
      } else if (action.effect === 'fill' && t >= 0.19) {
        leAudio.gasValveHiss()
        cuePlayed.current = true
      } else if (action.effect === 'press' && t >= 0.48) {
        leAudio.buildTick()
        cuePlayed.current = true
      }
    }
    if (transfer.current && grip.current) {
      grip.current.getWorldPosition(hand)
      transfer.current.parent?.worldToLocal(hand)
      const goingToHand = action.verb === 'take'
      const eased = MathUtils.smoothstep(t, goingToHand ? 0.23 : 0.07, goingToHand ? 0.98 : 0.8)
      transfer.current.position.lerpVectors(goingToHand ? bench : hand, goingToHand ? hand : bench, eased)
      if (action.slot === 'testHanging') {
        transfer.current.rotation.set(0, reducedMotion ? 0 : eased * Math.PI * 2,
          (goingToHand ? 1 - eased : eased) * Math.PI, 'ZXY')
      } else if (!reducedMotion && visuals.twirlTestLamp && action.verb === 'place' && (action.slot === 'testHolder' || action.slot === 'hidTestHolder')) {
        transfer.current.rotation.y = eased * Math.PI * 2
      }
      if (!reducedMotion) transfer.current.position.y += Math.sin(Math.PI * eased) * (action.part === 'globe' ? 0.42 : 0.18)
      transfer.current.scale.setScalar(goingToHand ? MathUtils.lerp(1, CARRY_SCALE, eased) : MathUtils.lerp(CARRY_SCALE, 1, eased))
    }
    if (t >= 1) {
      finished.current = true
      onFinish(action)
    }
  })

  return action.effect ? (visuals.showProcess
    ? <FactoryProcess effect={action.effect} slot={action.slot} fraction={fraction} reducedMotion={reducedMotion} /> : null) : (
    <group ref={transfer} position={SLOTS[action.slot].point}>
      {action.part && visuals.renderPiece({ part: action.part, slot: action.verb === 'place' ? action.slot : undefined, sealed, bound: visuals.bound, lit: false, mercury: sealed })}
    </group>
  )
}

export function StationWork({ station, job, work, visuals, walker, origin, spotFor, reducedMotion, onBench, onTongs, hidePart, sample }: {
  station: StationId
  job: CampusJob
  work: ReturnType<typeof getWorkState>
  visuals: WorkVisuals
  walker: CampusWalker
  origin: [number, number, number]
  spotFor: (action: Action) => CampusPoint
  reducedMotion: boolean
  onBench: (station: StationId) => void
  onTongs?: () => void
  hidePart: (part: string, slot: SlotId) => boolean
  sample?: PieceProps & { point: [number, number, number]; upsideDown?: boolean }
}) {
  const { shift, action, animation, tongs, request, available, queue, showHints } = job
  const { lit, sealed, afterEffect } = work
  const { bound, renderPiece } = visuals
  const { fraction, grip } = walker
  const jobEffect = animation?.index !== -1 ? animation?.effect : undefined

  return <>
    {Object.entries(shift.inventory).map(([part, slot]) => {
      if (SLOTS[slot].station !== station || part === animation?.part ||
        (part === 'gather' && jobEffect === 'blow') ||
        (bound && (part === 'plateA' || part === 'plateB' || part === 'cord')) ||
        (part === 'coil' && slot === 'die' && animation?.effect === 'rewind') ||
        hidePart(part, slot)) return null
      return (
        <group key={part} position={SLOTS[slot].point} rotation-z={slot === 'testHanging' ? Math.PI : 0} onClick={(event) => {
          event.stopPropagation()
          const take = available.find((candidate) => candidate.verb === 'take' && candidate.part === part)
          if (take) queue(take)
          else onBench(station)
        }}>
          {renderPiece({
            part: part as Portable, slot, sealed, bound, lit,
            preheat: !lit && (afterEffect('preheat') || jobEffect === 'preheat'),
            mercury: afterEffect('mercury') || jobEffect === 'mercury',
            coating: jobEffect === 'coat' ? fraction : undefined,
            ramp: jobEffect === 'light' || (part === 'coil' && jobEffect === 'mount') ? fraction : undefined,
          })}
        </group>
      )
    })}
    {onTongs && tongs !== 'hand' && SLOTS[tongs].station === station && animation?.part !== 'tongs' && (
      <group position={SLOTS[tongs].point} onClick={(event) => { event.stopPropagation(); onTongs() }}>
        <FactoryPiece part="tongs" sealed={false} lit={false} />
      </group>
    )}
    {sample && (() => {
      const { point, upsideDown, ...piece } = sample
      return <group position={point} rotation-z={upsideDown ? Math.PI : 0}>{renderPiece(piece)}</group>
    })()}
    {showHints && action && !animation && SLOTS[action.slot].station === station &&
      <WorkMarker action={action} approach={spotFor(action)} origin={origin} fluorescent={visuals.fluorescent} onClick={request} />}
    {animation && SLOTS[animation.slot].station === station && (
      <WorkAnimation key={`${animation.index}:${animation.verb}:${animation.label}`} action={animation} grip={grip} fraction={fraction}
        sealed={sealed} visuals={visuals} reducedMotion={reducedMotion} onFinish={job.complete} />
    )}
  </>
}

export function CampusWorker({ scenario, job, work, visuals, walker, reducedMotion, visible = true }: {
  scenario: CampusJobScenario
  job: CampusJob
  work: ReturnType<typeof getWorkState>
  visuals: WorkVisuals
  walker: CampusWalker
  reducedMotion: boolean
  visible?: boolean
}) {
  const { held, sealed, afterEffect } = work
  const { animation } = job
  const { actor, pose, fraction, grip } = walker
  return (
    <group ref={actor} visible={visible} name="Campus worker">
      <FactoryWorker era={scenario.era} pose={pose} action={animation} progress={fraction} grip={grip} held={held} reducedMotion={reducedMotion}>
        {held && animation?.part !== held && (
          <group scale={CARRY_SCALE}>{visuals.renderPiece({
            part: held, sealed, bound: visuals.bound, lit: false,
            mercury: afterEffect('mercury') || (animation?.index !== -1 && animation?.effect === 'mercury'),
            toolMotion: !reducedMotion && animation === scenario.toolTrial?.action ? fraction : undefined,
          })}</group>
        )}
      </FactoryWorker>
    </group>
  )
}
