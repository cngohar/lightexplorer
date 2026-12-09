import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from 'react'
import { useFrame } from '@react-three/fiber'
import { Group } from 'three'
import { ArrowUp, Check, Compass, MapPin } from 'lucide-react'
import type { WalkInput } from './DavyNavigation'
import { objectiveAchieved, type DavyObjective, type VisitProgress } from './davy-objectives'
import { HOUSE_ROUTES, type HouseRoutes, type Landmark, type WalkTarget } from './davy-route'
import type { StationId } from './davy-layout'
import type { DavyRun } from './davy-simulation'
import styles from './DavyCampus.module.css'

export function WalkingMarker({ waypoint, reduced }: { waypoint: RefObject<Landmark | null>; reduced: boolean }) {
  const marker = useRef<Group>(null)
  useFrame(({ clock }) => {
    if (!marker.current) return
    const p = waypoint.current
    marker.current.visible = Boolean(p)
    if (!p) return
    marker.current.position.set(p.x, p.y + 0.5 + (reduced ? 0 : Math.sin(clock.elapsedTime * 2.6) * 0.055), p.z)
  })
  return <group name="Walking waypoint" ref={marker} visible={false}>
    <mesh renderOrder={10} scale={[0.14, 0.24, 0.14]}><octahedronGeometry /><meshBasicMaterial color="#f5ce7c" depthTest={false} depthWrite={false} toneMapped={false} /></mesh>
    <mesh renderOrder={11} scale={[0.155, 0.265, 0.155]}><octahedronGeometry /><meshBasicMaterial wireframe color="#4b3a21" depthTest={false} depthWrite={false} toneMapped={false} /></mesh>
  </group>
}

type RouteProps = { input: RefObject<WalkInput>; waypoint: RefObject<Landmark | null> }
const bearings = ['Ahead', 'Ahead to the right', 'Right', 'Behind to the right', 'Behind you', 'Behind to the left', 'Left', 'Ahead to the left']
export function WalkingDirections({ target, input, waypoint, routes = HOUSE_ROUTES }: RouteProps & { target: WalkTarget; routes?: HouseRoutes }) {
  const [cue, setCue] = useState<{ angle: number; metres: number; label: string } | null>(null)
  useEffect(() => {
    let last = { x: Infinity, y: Infinity, z: Infinity }, yaw = Infinity
    const update = () => {
      const view = input.current, p = view.position
      const moved = Math.hypot(p.x - last.x, p.y - last.y, p.z - last.z) >= 0.24
      if (!moved && view.yaw === yaw) return
      if (moved) {
        waypoint.current = routes.walkingRoute(p, target)[0] ?? null
        last = { ...p }
      }
      yaw = view.yaw
      const next = waypoint.current
      if (!next) { setCue(null); return }
      const dx = next.x - p.x, dz = next.z - p.z
      setCue({ angle: (yaw - Math.atan2(-dx, -dz)) * 180 / Math.PI, metres: Math.ceil(Math.hypot(dx, next.y - p.y, dz)), label: next.label })
    }
    update()
    const timer = window.setInterval(update, 125)
    return () => { window.clearInterval(timer); waypoint.current = null }
  }, [target, input, waypoint, routes])
  return <div className={styles.routeCue}>{cue ? <>
    <ArrowUp size={15} aria-hidden="true" style={{ transform: 'rotate(' + cue.angle + 'deg)' }} />
    <span><span className={styles.srOnly}>{bearings[(Math.round(cue.angle / 45) % 8 + 8) % 8]}. </span>{cue.label}</span><strong>{cue.metres} m</strong>
  </> : <><Compass size={14} />Follow the passage to the next doorway.</>}</div>
}

type ObjectiveProps = RouteProps & { objective: DavyObjective; room: string; station: StationId | null; run: DavyRun; visit: VisitProgress; onViewEpilogue?: () => void }
export function ObjectiveCard({ objective, room, station, run, visit, input, waypoint, onViewEpilogue }: ObjectiveProps) {
  const previous = useRef(objective)
  const [complete, setComplete] = useState<DavyObjective | null>(null)
  useLayoutEffect(() => {
    const old = previous.current
    if (old.id !== objective.id) setComplete(objectiveAchieved(old.id, run, station, visit) ? old : null)
    previous.current = objective
  }, [objective, run, station, visit])
  useEffect(() => {
    if (!complete) return
    const timer = window.setTimeout(() => setComplete(null), 1150)
    return () => window.clearTimeout(timer)
  }, [complete])

  return <aside className={styles.objective} aria-label="Chapter objective">
    <div className={styles.location}><MapPin size={11} aria-hidden="true" />{room}</div>
    <div role="status" aria-atomic="true">
      {complete ? <div className={styles.completed} key={'complete-' + complete.id}>
        <span className={styles.objectiveLabel}><Check size={15} />Objective complete</span><h2>{complete.title}</h2>
      </div> : <div className={styles.objectiveBody} key={objective.id}>
        <span className={styles.objectiveLabel}>{objective.id === 'finished' ? <Check size={13} /> : <Compass size={13} />}
          {objective.id === 'finished' ? 'Visit complete' : 'Current objective'}</span>
        <h2>{objective.title}</h2><p>{objective.detail}</p>
      </div>}
    </div>
    <div hidden={Boolean(complete)}>
      {objective.target && <WalkingDirections key={objective.target} target={objective.target} input={input} waypoint={waypoint} />}
      {objective.progress && <div className={styles.objectiveProgress}>
        <span>{objective.progress.label}</span><div aria-hidden="true">{objective.progress.parts.map((value, i) =>
          <i key={i}><b style={{ transform: 'scaleX(' + value + ')' }} /></i>)}</div>
      </div>}
      {objective.id === 'finished' && onViewEpilogue && (
        <button type="button" className={styles.epilogueButton} onClick={onViewEpilogue}>View epilogue</button>
      )}
    </div>
  </aside>
}
