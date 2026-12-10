'use client'

import { useCallback, useEffect, useReducer, useState } from 'react'
import { hasOpenDialog } from '@/components/ui/dialog'
import { recordLabMilestone } from '@/lib/lab-milestones'
import { unlockAchievement } from '@/lib/achievements'
import { useExplorer } from '@/lib/explorer-store'
import { useRuntimeReducedMotion } from '@/lib/motion-preference'
import CampusCanvas from '../campus/CampusCanvas'
import { useCampusControls, useCampusKeys } from '../campus/useCampusControls'
import { VisitorWork } from '../campus/visitor-work'
import { WorkshopWalk, type WorkshopTarget } from '../campus/WorkshopWalk'
import { Pick, type Vec } from '../davy/DavyParts'
import { Plaque } from '../davy/DavyPlaque'
import { Worktable } from '../delarue/LondonStreet'
import type { Inspection } from '../delarue/DeLaRueTubeRig'
import { Cable, CheltenhamWorkshop, LedgerDesk } from './CheltenhamWorkshop'
import { DeMoleynsHud } from './DeMoleynsHud'
import { DeMoleynsBattery } from './DeMoleynsBattery'
import { DeMoleynsGlobeRig } from './DeMoleynsGlobeRig'
import { DeMoleynsPump, PUMP_X } from './DeMoleynsPump'
import { areaAt, bankTerminal, batterySpot, GLOBE_X, rigSpot, routes, spiralSeat, spiralTray, STATIONS, TABLE, type Station, type StationId } from './demoleyns-layout'
import { needsTick, newTrial, trialReducer, type ToolAction } from './demoleyns-simulation'
import { readPatentReading, savePatentReading } from './demoleyns-record'
import type { CampusPoint } from '../campus/campus-position'

const batteryCable: Vec[] = [[1.05, 0.80, -2.65], [1.0, 0.06, -2.66], [0.80, 0.035, -3.4], [0.82, 0.035, -5.5], [1.37, 0.055, -6.4], [1.37, 0.87, -6.55], [1.30, 0.93, -6.30]]
const returnCable: Vec[] = batteryCable.map(([x, y, z]) => [x - 0.075, y, z - 0.06])
export default function DeMoleynsCampus({ onRendererError, onOpenTextGuide }: {
  onRendererError: () => void; onOpenTextGuide: () => void
}) {
  const [run, dispatch] = useReducer(trialReducer, undefined, newTrial)
  const [work] = useState(() => new VisitorWork())
  const [saved] = useState(readPatentReading)
  const [focus, setFocus] = useState<Station | null>(STATIONS[0])
  const [moving, setMoving] = useState<string | null>(null)
  const [area, setArea] = useState('Cheltenham street')
  const [inspection, inspect] = useState<Inspection>('Assembly')
  const reduced = useRuntimeReducedMotion()
  const blocked = useExplorer(s => s.transitioning || s.achievementsOpen || !!s.panel)
  const { controls, stopWalking, walkTo } = useCampusControls<WorkshopTarget<Station>>(STATIONS[0].eye, routes.canStand)
  const busy = useCallback(() => controls.current.busy || hasOpenDialog(), [controls])
  useEffect(() => {
    controls.current.busy = blocked
    if (blocked) { work.cancel(); stopWalking(); setMoving(null) }
  }, [blocked, controls, stopWalking, work])
  useEffect(() => () => work.cancel(), [work])

  const travel = useCallback((p: CampusPoint, stop?: Station) => {
    if (busy()) return
    const destination = { x: p.x, z: p.z }
    const path = routes.walkingRoute(controls.current.position, destination)
    if (!path.length) return
    work.cancel()
    setFocus(null)
    setMoving(stop?.name.toLowerCase() ?? 'the floor')
    walkTo({ ...destination, path, stop })
  }, [busy, controls, walkTo, work])
  const go = useCallback((id: StationId) => {
    const stop = STATIONS.find(s => s.id === id)!
    travel(stop.eye, stop)
  }, [travel])
  const arrive = useCallback((stop?: Station) => { setMoving(null); setFocus(stop ?? null) }, [])
  const leave = useCallback(() => { stopWalking(); work.cancel(); arrive() }, [stopWalking, work, arrive])
  const manual = useCallback(() => { work.cancel(); arrive() }, [work, arrive])
  const interact = useCallback(() => {
    const p = controls.current.position
    let nearest: Station | undefined, range = 1.65
    for (const stop of STATIONS) {
      const distance = Math.hypot(p.x - stop.eye.x, p.z - stop.eye.z)
      if (distance < range) { nearest = stop; range = distance }
    }
    if (nearest) go(nearest.id)
  }, [controls, go])
  useCampusKeys({ controls, blocked: busy, beforeMove: manual, onInteract: interact, onEscape: leave })

  const ticking = needsTick(run)
  useEffect(() => {
    if (blocked || !ticking) return
    let last = performance.now()
    const resetClock = () => { last = performance.now() }
    const timer = window.setInterval(() => {
      const now = performance.now()
      if (!document.hidden && !hasOpenDialog()) dispatch({ type: 'tick', seconds: Math.min(1, (now - last) / 1000) })
      last = now
    }, 100)
    document.addEventListener('visibilitychange', resetClock)
    return () => { clearInterval(timer); document.removeEventListener('visibilitychange', resetClock) }
  }, [ticking, blocked])
  useEffect(() => {
    if (!run.reading) return
    savePatentReading(run.reading)
    recordLabMilestone('demoleyns-patent-glow')
    unlockAchievement('demoleyns-patent-glow')
  }, [run.reading])

  const act = (action: ToolAction) => {
    if (busy() || work.active) return
    const apply = () => dispatch(action)
    const station = action.type === 'switch' || action.type === 'feed' ? 'trial'
      : ['fit', 'load', 'stroke', 'clean', 'vent'].includes(action.type) ? 'globe' : 'battery'
    if (focus?.id !== station) { go(station); return }
    if (trialReducer(run, action) === run) return
    switch (action.type) {
      case 'fit': work.fitPart(action.spiral, rigSpot(spiralTray(action.spiral)), rigSpot(spiralSeat(action.spiral)), apply); break
      case 'stroke': {
        const handle = (n: number) => rigSpot([PUMP_X - 0.15, 0.40 + (n % 2) * 0.13, 0])
        work.handle(handle(run.strokes), apply, handle(run.strokes + 1))
        break
      }
      case 'cells': work.handle(bankTerminal(run.cells), apply, bankTerminal(action.cells)); break
      case 'leads': work.handle(batterySpot(0.94, 0.17, 0.18), apply, batterySpot(0.94, 0.17, -0.14)); break
      case 'load': work.handle(rigSpot([GLOBE_X, 0.92, 0]), apply); break
      case 'feed': work.handle(rigSpot([GLOBE_X, 0.72, 0]), apply); break
      case 'switch': work.handle(rigSpot([1.32, 0.17, 0.257]), apply); break
      case 'clean': work.handle(rigSpot([GLOBE_X, 0.46, 0.20]), apply, rigSpot([GLOBE_X + 0.14, 0.54, 0.16])); break
      case 'vent': work.handle(rigSpot([GLOBE_X, 0.70, 0]), apply); break
      default: work.handle(batterySpot(-0.12, 0.29, 0.145), apply)
    }
  }
  const selectEntry = useCallback(() => go('entry'), [go])
  return <CampusCanvas place="De Moleyns’ Cheltenham workshop" date="1841" onRendererError={onRendererError} scene={<>
    <color attach="background" args={['#c1ccc8']} />
    <hemisphereLight args={['#f7efdb', '#95816a', 1.63]} />
    <directionalLight position={[-6, 14, 8]} color="#ffdfae" intensity={1.62} />
    <CheltenhamWorkshop walk={travel} enter={selectEntry} />
    <Worktable fixture={TABLE.battery} select={() => go('battery')}>
      <DeMoleynsBattery battery={run.battery} cells={run.cells} assembled={run.assembled} connected={run.leads} inspection={inspection} />
      <Pick at={[0.25, 0.17, 0]} size={[1.88, 0.39, 0.58]} name="Assemble cells" operate={() => act({ type: 'assemble' })} />
      <Pick at={[-1.03, 0.12, 0]} size={[0.46, 0.32, 0.56]} name="Seat insulated leads" operate={() => act({ type: 'leads' })} />
    </Worktable>
    {run.leads && <group name="Caoutchouc-insulated leads"><Cable points={batteryCable} /><Cable points={returnCable} /></group>}
    <Worktable fixture={TABLE.globe} select={() => go('globe')}>
      <DeMoleynsPump run={run} stroke={() => act({ type: 'stroke' })} />
      <DeMoleynsGlobeRig {...{ run, work, inspection, act, reduced }} />
      <Plaque at={[-0.96, -0.085, 0.48]} width={0.93} text="PISTON AIR PUMP" />
      <Plaque at={[0.41, -0.085, 0.48]} width={1.30} text="INCANDESCENT LAMP  ·  9053" />
    </Worktable>
    <Worktable fixture={TABLE.ledger} select={() => go('ledger')}><LedgerDesk />
      <Plaque at={[0, -0.08, 0.44]} width={1.22} text="PATENT REGISTER  ·  1841" />
    </Worktable>
    <WorkshopWalk start={STATIONS[0]} {...{ controls, work, focus, reduced, routes, areaAt, arrive }} onArea={setArea}
      atStation={!!focus?.width} framing={focus?.width ? { point: focus.look, width: focus.width } : undefined} />
  </>}>
    <DeMoleynsHud {...{ run, work, focus, moving, area, go, leave, act, inspection, inspect }} reading={run.reading ?? saved} guide={onOpenTextGuide} />
  </CampusCanvas>
}
