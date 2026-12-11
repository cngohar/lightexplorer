'use client'

import { useCallback, useEffect, useLayoutEffect, useReducer, useState } from 'react'
import { hasOpenDialog } from '@/components/ui/dialog'
import { UNDERHILL_HOUSE, UNDERHILL_GLASS } from '@/data/swan-survey'
import { SWAN_VENUES } from '@/data/swan-era'
import { unlockAchievement } from '@/lib/achievements'
import { useExplorer } from '@/lib/explorer-store'
import { recordLabMilestone } from '@/lib/lab-milestones'
import { useRuntimeReducedMotion } from '@/lib/motion-preference'
import type { SwanVenue } from '@/lib/store/types'
import CampusCanvas from '../campus/CampusCanvas'
import { useCampusControls, useCampusKeys } from '../campus/useCampusControls'
import { VisitorWork, workSpot } from '../campus/visitor-work'
import { WorkshopWalk, type WorkshopTarget } from '../campus/WorkshopWalk'
import { Piece } from '../davy/DavyParts'
import { Worktable } from '../delarue/LondonStreet'
import { insideFootprint, type Point } from '../delarue/delarue-layout'
import { BurnerBench, HallBoard, LectureBench, PumpBench } from './SwanApparatus'
import { HallLights, SwanBuildings } from './SwanBuildings'
import { SwanHud, pumpBurner, type DialogPage } from './SwanHud'
import { isStation, TABLES, TABLE_Y, VENUES, type Station, type Stop, type StopId } from './swan-layout'
import { complete, delivered, newTrial, readStudy, saveStudy, SWAN_MILESTONE, trialReducer, type Action, type Burner } from './swan-simulation'

function contact(station: Station, action: Action) {
  const { x, z } = TABLES[station]
  switch (action.type) {
    case 'post': case 'return': return workSpot(x + 0.9, TABLE_Y + 0.18, z + 0.11)
    case 'treat': return workSpot(x + 0.34, TABLE_Y + 0.14, z + 0.11)
    case 'mount': case 'seal': return workSpot(x - 0.54, TABLE_Y + 0.15, z + 0.10)
    case 'pump': return workSpot(x + 0.39, TABLE_Y + 0.40, z + 0.05)
    case 'lecture': return workSpot(x + 0.64, TABLE_Y + 0.15, z + 0.04)
    case 'feeder': return workSpot(x + 0.2, TABLE_Y + 0.16, z + 0.04)
    case 'gas': return workSpot(x - 0.39, TABLE_Y + 0.28, z + 0.05)
    default: return workSpot(x - 0.26, TABLE_Y + 0.10, z + 0.10)
  }
}

export default function SwanCampus({ onRendererError, onOpenTextGuide }: { onRendererError: () => void; onOpenTextGuide: () => void }) {
  const id = useExplorer(s => s.swanVenue), setVenue = useExplorer(s => s.setSwanVenue)
  const overlay = useExplorer(s => s.transitioning || s.achievementsOpen || !!s.panel)
  const [dialog, openDialog] = useState<DialogPage>(null)
  const reduced = useRuntimeReducedMotion(), blocked = overlay || !!dialog
  const [run, dispatch] = useReducer(trialReducer, undefined, () => newTrial(readStudy()))
  const [work] = useState(() => new VisitorWork())
  const venue = VENUES[id], start = venue.stops[0]
  const [focus, setFocus] = useState<Stop | null>(start), [moving, setMoving] = useState<string | null>(null)
  const [is1880, set1880] = useState(false)
  const [area, setArea] = useState(start.name)
  const { controls, stopWalking, walkTo } = useCampusControls<WorkshopTarget<Stop>>(start.eye, venue.routes.canStand)
  const busy = useCallback(() => controls.current.busy || hasOpenDialog(), [controls])
  useLayoutEffect(() => {
    work.cancel()
    stopWalking()
    controls.current.position = { ...start.eye }
    setFocus(start)
    setMoving(null)
    setArea(start.name)
  }, [controls, start, stopWalking, work])
  useEffect(() => {
    controls.current.busy = blocked
    if (blocked) { work.cancel(); stopWalking(); setMoving(null) }
  }, [blocked, controls, stopWalking, work])
  useEffect(() => () => work.cancel(), [work])

  useEffect(() => {
    saveStudy(run.study)
    if (complete(run.study)) {
      recordLabMilestone(SWAN_MILESTONE)
      unlockAchievement(SWAN_MILESTONE)
    }
  }, [run.study])
  useEffect(() => {
    if (run.lecture !== 'running' || blocked || focus?.id !== 'lecture' || id !== 'lit-phil') return
    let last = performance.now()
    const resetClock = () => { last = performance.now() }
    const timer = window.setInterval(() => {
      const now = performance.now()
      if (!document.hidden && !hasOpenDialog()) dispatch({ type: 'tick', seconds: Math.min(0.5, (now - last) / 1000) })
      last = now
    }, 100)
    document.addEventListener('visibilitychange', resetClock)
    return () => { clearInterval(timer); document.removeEventListener('visibilitychange', resetClock) }
  }, [blocked, focus?.id, id, run.lecture])

  const leave = useCallback(() => {
    work.cancel()
    stopWalking()
    dispatch({ type: 'stop-lecture' })
    setMoving(null)
    setFocus(null)
  }, [work, stopWalking])
  const walk = useCallback((p: Point, stop?: Stop) => {
    if (busy()) return
    const destination = { x: p.x, z: p.z }, path = venue.routes.walkingRoute(controls.current.position, destination)
    if (!path.length) return
    leave()
    if (stop?.id === 'lecture' || stop?.id === 'switchboard') set1880(stop.id === 'switchboard')
    setMoving(stop?.name ?? 'the floor')
    walkTo({ ...destination, path, stop })
  }, [busy, controls, venue, leave, walkTo])
  const go = useCallback((sid: StopId) => {
    const stop = venue.stops.find(s => s.id === sid)
    if (stop) walk(stop.eye, stop)
  }, [venue, walk])
  const arrive = useCallback((stop?: Stop) => { setMoving(null); setFocus(stop ?? null) }, [])
  const interact = useCallback(() => {
    const p = controls.current.position
    const nearby = venue.stops.find(s => isStation(s.id) && Math.hypot(p.x - s.eye.x, p.z - s.eye.z) < 1.65)
    if (nearby) go(nearby.id)
  }, [controls, venue, go])
  // A keyboard step must retain the pressed key which the walking controller just received.
  const manual = useCallback(() => { work.cancel(); dispatch({ type: 'stop-lecture' }); setFocus(null); setMoving(null) }, [work])
  useCampusKeys({ controls, blocked: busy, beforeMove: manual, onInteract: interact, onEscape: leave })
  const travel = (to: SwanVenue) => {
    if (busy() || to === id) return
    leave()
    if (to === 'lit-phil') set1880(pumpBurner(run) === 'thread' && !!delivered(run.study.stages.thread))
    setVenue(to)
  }
  function operate(action: Action) {
    if (!focus || !isStation(focus.id) || busy() || work.active) return
    work.handle(contact(focus.id, action), () => dispatch(action))
  }
  const select = (burner: Burner) => { if (!work.active && !busy()) dispatch({ type: 'select', burner }) }
  const areaAt = useCallback((p: Point) => {
    if (id === 'rock-ferry') return 'Rock Ferry workroom'
    if (id === 'underhill') {
      if (insideFootprint(p, UNDERHILL_GLASS)) return 'South-east conservatory'
      return insideFootprint(p, UNDERHILL_HOUSE) ? 'Underhill house' : 'Kells Lane grounds'
    }
    return p.z >= 0 ? 'Westgate Road' : p.z > -4 ? 'Portico and entrance' : 'Dobson lecture theatre'
  }, [id])
  const pump = pumpBurner(run), station = focus && isStation(focus.id) ? focus.id : null
  const hall = id === 'lit-phil' && is1880
  const background = id === 'rock-ferry' ? '#bcada0' : hall ? '#938672' : '#cad2cd'
  const dim = hall && area === 'Dobson lecture theatre'
  const date = id === 'lit-phil' ? is1880 ? '20 October 1880' : '3 February 1879' : '1878–80'
  return <CampusCanvas place={SWAN_VENUES[id].name} date={date} onRendererError={onRendererError} atBench={!!station} scene={<>
    <color attach="background" args={[background]} />
    <hemisphereLight args={['#ffefcf', '#958573', dim ? (run.hall === 'lit' ? 0.88 : run.gas ? 0.64 : 0.18) : 1.55]} />
    <directionalLight color={id === 'rock-ferry' ? '#ffdcab' : '#ffefd8'} intensity={dim ? 0.26 : 1.8} position={[-8, 14, 7]} />
    <SwanBuildings venue={venue} walk={walk} />
    {id === 'underhill' && <Worktable fixture={TABLES.burners} select={() => go('burners')}>
      <BurnerBench selected={run.selected} stage={run.study.stages[run.selected]} />
    </Worktable>}
    {id === 'rock-ferry' && <Worktable fixture={TABLES.pump} select={() => go('pump')}>
      <PumpBench burner={pump} stage={run.study.stages[pump]} reduced={reduced} />
    </Worktable>}
    {id === 'lit-phil' && <>
      {is1880 && <HallLights gas={run.gas} electric={run.hall === 'lit'} />}
      <Worktable fixture={TABLES.lecture} select={() => go('lecture')}>
        {is1880 ? <Piece at={[0, 0.034, 0]} size={[0.33, 0.065, 0.28]} color="#594632" /> : <LectureBench run={run} />}
      </Worktable>
      <Worktable fixture={TABLES.switchboard} select={() => go('switchboard')}>
        {is1880 ? <HallBoard run={run} /> : <Piece at={[0, 0.034, 0]} size={[0.33, 0.065, 0.28]} color="#594632" />}
      </Worktable>
    </>}
    <WorkshopWalk key={id} start={start} routes={venue.routes} {...{ controls, work, focus, atStation: !!station, reduced, arrive, areaAt }} onArea={setArea}
      framing={focus?.width ? { point: focus.look, width: focus.width, detail: focus.width < 1 } : undefined} />
  </>}>
    <SwanHud {...{ venue, focus, moving, area, is1880, work, run, operate, select, go, leave, travel, dialog, openDialog }} guide={onOpenTextGuide} />
  </CampusCanvas>
}
