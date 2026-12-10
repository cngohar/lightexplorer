'use client'

import { useCallback, useEffect, useLayoutEffect, useReducer, useState } from 'react'
import { hasOpenDialog } from '@/components/ui/dialog'
import { unlockAchievement } from '@/lib/achievements'
import { useExplorer } from '@/lib/explorer-store'
import { recordLabMilestone } from '@/lib/lab-milestones'
import { useRuntimeReducedMotion } from '@/lib/motion-preference'
import CampusCanvas from '../campus/CampusCanvas'
import { WorkshopWalk, type WorkshopTarget } from '../campus/WorkshopWalk'
import { useCampusControls, useCampusKeys } from '../campus/useCampusControls'
import { VisitorWork, workSpot } from '../campus/visitor-work'
import { Pick, Piece, Pin } from '../davy/DavyParts'
import { Plaque } from '../davy/DavyPlaque'
import { Worktable } from '../delarue/LondonStreet'
import type { Point } from '../delarue/delarue-layout'
import { BonnBuildings } from './BonnBuildings'
import { GeisslerHud } from './GeisslerHud'
import { GeisslerMercuryPump } from './GeisslerMercuryPump'
import { GlassBench, RuhmkorffBench } from './RuhmkorffBench'
import { cellPosition, isBench, TABLES, TABLE_Y, TUBE_X, VENUES, type Bench, type Stop, type StopId } from './geissler-layout'
import { readNotebook, saveNotebook } from './geissler-note'
import { complete, newTrial, trialReducer, type Action, type Inspection, type Trial } from './geissler-simulation'

function contact(bench: Bench, run: Trial, action: Action) {
  const table = bench === 'coil' || bench === 'spectra' ? TABLES.optics : TABLES[bench]
  const spot = (x: number, y: number, z: number) => workSpot(table.x + x, TABLE_Y + y, table.z + z)
  if (bench === 'pump') {
    if (action.type === 'pump') {
      if (action.step === 'raise' || action.step === 'lower') {
        const high = spot(0.32, 0.94, 0.08), low = spot(0.32, 0.28, 0.08)
        return action.step === 'raise' ? [low, high] : [high, low]
      }
      return [spot(-0.13, 1.0, 0.055)]
    }
    return [action.type === 'fill' ? spot(0.65, 0.25, 0.10) : spot(-0.13, 0.95, 0.06)]
  }
  if (bench === 'glass') return [spot(-0.18, 0.34, 0.01)]
  if (action.type === 'cells' || action.type === 'battery') {
    const terminal = (count: number) => {
      const { x, z } = cellPosition(count - 1)
      return spot(x + 0.015, 0.30, z)
    }
    return action.type === 'cells' ? [terminal(run.cells), terminal(action.cells)] : [terminal(run.cells)]
  }
  if (action.type === 'power' || action.type === 'reverse') return [spot(0.08, 0.15, 0.2)]
  if (action.type === 'magnet') return [spot(TUBE_X + (run.reversed ? 0.14 : -0.14), 0.23, 0.09)]
  return [spot(1.22, 0.35, 0.085)]
}

export default function GeisslerCampus({ onRendererError, onOpenTextGuide }: { onRendererError: () => void; onOpenTextGuide: () => void }) {
  const id = useExplorer(s => s.geisslerVenue), setVenue = useExplorer(s => s.setGeisslerVenue)
  const blocked = useExplorer(s => s.transitioning || s.achievementsOpen || !!s.panel)
  const reduced = useRuntimeReducedMotion()
  const [run, dispatch] = useReducer(trialReducer, undefined, () => newTrial(readNotebook()))
  const [work] = useState(() => new VisitorWork())
  const [dock, setDock] = useState<'glass' | 'pump'>('glass')
  const [inspection, inspect] = useState<Inspection>('Assembly'), [closed, setClosed] = useState(false)
  const venue = VENUES[id], cabinet = id === 'bonn-cabinet', start = venue.stops[0]
  const [focus, setFocus] = useState<Stop | null>(start), [moving, setMoving] = useState<string | null>(null)
  const [area, setArea] = useState(venue.street)
  const { controls, stopWalking, walkTo } = useCampusControls<WorkshopTarget<Stop>>(start.eye, venue.routes.canStand)
  const busy = useCallback(() => controls.current.busy || hasOpenDialog(), [controls])
  useLayoutEffect(() => {
    work.cancel()
    stopWalking()
    controls.current.position = { ...start.eye }
    setFocus(start)
    setMoving(null)
    setArea(venue.street)
  }, [controls, start, stopWalking, venue.street, work])
  useEffect(() => {
    controls.current.busy = blocked
    if (blocked) { work.cancel(); stopWalking(); setMoving(null) }
  }, [controls, blocked, work, stopWalking])
  useEffect(() => () => work.cancel(), [work])

  useEffect(() => {
    if (!cabinet || !run.powered || blocked) return
    let last = performance.now()
    const resetClock = () => { last = performance.now() }
    const timer = window.setInterval(() => {
      const now = performance.now()
      if (!document.hidden && !hasOpenDialog()) dispatch({ type: 'tick', seconds: Math.min(1, (now - last) / 1000) })
      last = now
    }, 100)
    document.addEventListener('visibilitychange', resetClock)
    return () => { clearInterval(timer); document.removeEventListener('visibilitychange', resetClock) }
  }, [cabinet, blocked, run.powered])
  useEffect(() => {
    if (!run.notebook.glow && !run.notebook.magnetic && !run.notebook.spectra.length) return
    saveNotebook(run.notebook)
    if (complete(run.notebook)) {
      recordLabMilestone('geissler-discharge-1858')
      unlockAchievement('geissler-discharge-1858')
    }
  }, [run.notebook])

  const transfer = useCallback(() => {
    if (busy()) return
    work.cancel()
    dispatch({ type: 'disconnect' })
    setVenue(cabinet ? 'geissler-workshop' : 'bonn-cabinet')
  }, [busy, cabinet, setVenue, work])
  const arrive = useCallback((stop?: Stop) => {
    setMoving(null)
    if (stop?.id === 'glass' || stop?.id === 'pump') setDock(stop.id)
    if (stop?.id === 'portal') transfer()
    else setFocus(stop ?? null)
  }, [transfer])
  const leave = useCallback(() => {
    work.cancel(); stopWalking(); setMoving(null); setFocus(null)
  }, [work, stopWalking])
  const travel = useCallback((p: Point, stop?: Stop) => {
    if (busy()) return
    const endpoint = { x: p.x, z: p.z }
    const path = venue.routes.walkingRoute(controls.current.position, endpoint)
    if (!path.length) return
    work.cancel()
    setFocus(null)
    setMoving(stop?.name ?? 'the floor')
    walkTo({ ...endpoint, path, stop })
  }, [busy, controls, venue, walkTo, work])
  const go = useCallback((sid: StopId) => {
    const stop = venue.stops.find(s => s.id === sid)
    if (stop) travel(stop.eye, stop)
  }, [travel, venue])
  const approachPortal = useCallback(() => go('portal'), [go])
  const interact = useCallback(() => {
    const p = controls.current.position
    const nearby = venue.stops.find(s => Math.hypot(p.x - s.eye.x, p.z - s.eye.z) < 1.6)
    if (nearby) go(nearby.id)
  }, [controls, venue, go])
  const manual = useCallback(() => { work.cancel(); setMoving(null); setFocus(null) }, [work])
  useCampusKeys({ controls, blocked: busy, beforeMove: manual, onInteract: interact, onEscape: leave })

  function operate(action: Action) {
    if (!focus || !isBench(focus.id) || busy() || work.active) return
    const [hand, follow] = contact(focus.id, run, action)
    work.handle(hand, () => dispatch(action), follow)
  }
  const atBench = !!focus?.width
  const dim = cabinet && closed && area === venue.inside
  const shutters = () => setClosed(previous => !previous)
  return <CampusCanvas place={venue.name} date={cabinet ? '1858–59' : '1855–58'} onRendererError={onRendererError} atBench={atBench} scene={<>
    <color attach="background" args={[dim ? '#32373c' : '#bcc7ca']} />
    <hemisphereLight args={['#ffeed6', '#8b7561', dim ? 0.43 : 1.7]} />
    <directionalLight color="#ffe3b9" intensity={dim ? 0.20 : 1.72} position={[-6, 13, 10]} />
    <BonnBuildings venue={venue} closed={closed} walk={travel} portal={approachPortal} />
    {cabinet ? <>
      <Worktable fixture={TABLES.optics} select={() => go('coil')}>
        <RuhmkorffBench run={run} reduced={reduced} />
        <Pick name="Primary circuit switch" at={[0, 0.18, 0.20]} size={[0.23, 0.15, 0.14]} operate={() => focus?.id === 'coil' ? operate({ type: 'power' }) : go('coil')} />
        <Pick name="Inspect capillary spectroscope" at={[0.99, 0.34, 0]} size={[1.0, 0.43, 0.48]} operate={() => go('spectra')} />
      </Worktable>
      <Worktable fixture={TABLES.ledger} select={() => go('ledger')}>
        <Piece at={[0, 0.031, 0]} size={[0.64, 0.052, 0.41]} color="#554638" />
        {[-1, 1].map(side => <group key={side} position={[side * 0.152, 0.065, 0]} rotation-z={side * -0.058}>
          <Piece at={[0, 0, 0]} size={[0.30, 0.016, 0.37]} color="#e6dabc" />
          <Plaque at={[0, 0.013, 0]} width={0.24} tilt={-Math.PI / 2} text={side < 0 ? 'Plücker  ·  1858' : 'Beobachtungen'} />
        </group>)}
        <Pin at={[0.54, 0.04, 0]} radius={0.038} height={0.08} color="#494239" />
      </Worktable>
      {dim && <pointLight position={[0.2, 1.8, -6.4]} color="#d9d4cb" intensity={1.3} distance={5} />}
    </> : <>
      <Worktable fixture={TABLES.glass} select={() => go('glass')}><GlassBench run={run} inspection={inspection} tubeMounted={dock === 'glass'} /></Worktable>
      <Worktable fixture={TABLES.pump} select={() => go('pump')}>
        <GeisslerMercuryPump run={run} reduced={reduced} tubeMounted={dock === 'pump'} />
        <Pick name="Operate the mercury pump" at={[0.035, 0.62, 0]} size={[0.63, 1.0, 0.38]}
          operate={() => focus?.id === 'pump' && !run.sealed ? operate({ type: 'pump', step: run.pump }) : go('pump')} />
      </Worktable>
    </>}
    <WorkshopWalk key={id} start={start} routes={venue.routes} {...{ controls, work, focus, atStation: atBench, reduced, arrive }}
      framing={focus?.width ? { point: focus.look, width: focus.width, detail: focus.width < 1.0 } : undefined}
      areaAt={venue.areaAt} onArea={setArea} />
  </>}>
    <GeisslerHud {...{ venue, focus, moving, area, work, run, operate, inspection, inspect, closed, shutters, go, leave, transfer }} guide={onOpenTextGuide} />
  </CampusCanvas>
}
