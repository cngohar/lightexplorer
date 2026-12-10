'use client'

import { useCallback, useEffect, useLayoutEffect, useReducer, useState } from 'react'
import { hasOpenDialog } from '@/components/ui/dialog'
import { useExplorer } from '@/lib/explorer-store'
import { unlockAchievement } from '@/lib/achievements'
import { recordLabMilestone } from '@/lib/lab-milestones'
import { useRuntimeReducedMotion } from '@/lib/motion-preference'
import { PRESSURE, THERMAL } from '@/data/delarue-era'
import CampusCanvas from '../campus/CampusCanvas'
import { useCampusControls, useCampusKeys } from '../campus/useCampusControls'
import { VisitorWork, workSpot } from '../campus/visitor-work'
import { DeLaRueHud } from './DeLaRueHud'
import { DeLaRueBunhillBuilding } from './DeLaRueBunhillBuilding'
import { DeLaRueMaryleboneTheatre } from './DeLaRueMaryleboneTheatre'
import { LondonStreet } from './LondonStreet'
import { DeLaRueWalk, ROUTES, VENUES, type Walk } from './DeLaRueWalk'
import type { Point, Stop, StopId, Venue } from './delarue-layout'
import { WIRE_TRAY_Y, wireTrayZ, type Inspection } from './DeLaRueTubeRig'
import {
  advanceLecture,
  LECTURE,
  newTrial,
  trialReducer,
  type Action,
  type LectureStage,
  type Reading,
  type Trial,
} from './delarue-simulation'
import { readTrial, writeTrial } from './delarue-note'

type SceneProps = {
  venue: Venue
  run: Trial
  operate: (a: Action) => void
  inspection: Inspection
  inspect: (v: Inspection) => void
  single: boolean
  toggleSingle: () => void
  saved: Reading | null
  stage: LectureStage
  advance: () => void
  transfer: () => void
  onRendererError: () => void
  guide: () => void
}
function Visit(props: SceneProps) {
  const { venue, run, operate, inspection, single, stage, transfer, onRendererError } = props
  const bunhill = venue.id === 'bunhill-row'
  const [work] = useState(() => new VisitorWork())
  const [focus, setFocus] = useState<Stop | null>(venue.stops[0])
  const [moving, setMoving] = useState<string | null>(null)
  const [area, setArea] = useState(venue.street)
  const reduced = useRuntimeReducedMotion(),
    night = useExplorer((s) => s.nightMode)
  const blocked = useExplorer((s) => s.transitioning || s.achievementsOpen || !!s.panel)
  const routes = ROUTES[venue.id]
  const { controls, walkTo, stopWalking } = useCampusControls<Walk>(venue.stops[0].eye, routes.canStand)
  useLayoutEffect(() => {
    work.cancel()
    const start = venue.stops[0]
    stopWalking()
    controls.current.position = { ...start.eye }
    setFocus(start)
    setMoving(null)
    setArea(venue.street)
  }, [venue, controls, stopWalking, work])
  const busy = useCallback(() => controls.current.busy || hasOpenDialog(), [controls])
  useEffect(() => {
    controls.current.busy = blocked
    if (blocked) {
      work.cancel()
      stopWalking()
      setMoving(null)
    }
  }, [blocked, controls, stopWalking, work])
  const leave = useCallback(() => {
    work.cancel()
    stopWalking()
    setFocus(null)
    setMoving(null)
  }, [stopWalking, work])
  const travel = useCallback(
    (p: Point, stop?: Stop) => {
      if (busy()) return
      const path = routes.walkingRoute(controls.current.position, p)
      if (!path.length) return
      work.cancel()
      setFocus(null)
      setMoving(stop?.name ?? 'the floor')
      walkTo({ ...p, path, stop })
    },
    [busy, routes, controls, walkTo, work],
  )
  const go = useCallback(
    (id: StopId) => {
      const stop = venue.stops.find((s) => s.id === id)
      if (stop) travel(stop.eye, stop)
    },
    [venue, travel],
  )
  const arrive = useCallback((stop?: Stop) => {
    setMoving(null)
    setFocus(stop ?? null)
  }, [])
  const interact = useCallback(() => {
    const p = controls.current.position
    const nearest = venue.stops.find((s) => Math.hypot(s.eye.x - p.x, s.eye.z - p.z) < 1.6)
    if (nearest) go(nearest.id)
  }, [venue, controls, go])
  const manual = useCallback(() => {
    work.cancel()
    setFocus(null)
    setMoving(null)
  }, [work])
  useCampusKeys({ controls, blocked: busy, beforeMove: manual, onInteract: interact, onEscape: leave })
  const handleTool = (action: Action) => {
    if (!bunhill || !focus || busy() || work.active || !['battery', 'pump', 'trial'].includes(focus.id)) return
    const fixture = venue.obstacles[focus.id === 'battery' ? 0 : focus.id === 'pump' ? 1 : 2]
    let spot = workSpot(fixture.x - (focus.id === 'pump' ? 0.44 : 0.32), 1.12, fixture.z)
    let follow
    if (action.type === 'wire' || action.type === 'replace') {
      const wire = action.type === 'wire' ? action.wire : run.wire
      if (run.closed || (action.type === 'wire' ? wire === run.wire : !run.fused)) return
      const tray = workSpot(spot.hand.x, 0.86 + WIRE_TRAY_Y, fixture.z + wireTrayZ(wire))
      work.fitPart(wire, tray, spot, () => operate(action))
      return
    }
    if (action.type === 'cells') {
      const terminal = (cells: number) => workSpot(fixture.x + 0.17 + ((cells <= 6 ? cells - 1 : 12 - cells) - 2.5) * 0.136,
        1.04, fixture.z + (cells <= 6 ? -0.0765 : 0.0765))
      spot = focus.id === 'battery' ? terminal(run.cells) : workSpot(fixture.x + 0.52, 0.96, fixture.z + 0.22)
      if (focus.id === 'battery') follow = terminal(action.cells)
    } else if (action.type === 'stroke') {
      if (run.vessel !== 'legend' || run.closed) return
      const handle = (strokes: number) => workSpot(fixture.x + 0.39, 1.26 + strokes % 2 * 0.13, fixture.z)
      spot = handle(run.strokes)
      follow = handle(run.strokes + 1)
    } else if (action.type === 'contact') spot = workSpot(fixture.x + 0.52, 0.96, fixture.z + 0.22)
    work.handle(spot, () => operate(action), follow)
  }
  const gas = LECTURE[stage].gas
  const interiorDark = !bunhill && !gas && area === 'Lecture theatre'
  const reflectedArc = interiorDark && LECTURE[stage].arc ? 0.28 : 0
  return (
    <CampusCanvas
      place={venue.name}
      date={venue.date}
      onRendererError={onRendererError}
      scene={
        <>
          <color attach="background" args={[interiorDark ? '#26282b' : night ? '#303b45' : '#c5c5b9']} />
          <hemisphereLight args={['#f9f0d8', '#8c765e', interiorDark ? 0.12 + reflectedArc : night ? 0.65 : 1.65]} />
          <directionalLight
            color="#ffe4ba"
            intensity={interiorDark ? 0.06 + reflectedArc : night ? 0.34 : 1.45}
            position={[7, 16, 12]}
          />
          <LondonStreet venue={venue} walk={travel} enter={() => go('entry')} />
          {bunhill ? (
            <DeLaRueBunhillBuilding
              {...{ work, run, inspection, single, night }}
              select={go}
              active={focus?.id ?? null}
              operate={handleTool}
            />
          ) : (
            <DeLaRueMaryleboneTheatre stage={stage} select={() => go('lecture')} />
          )}
          <DeLaRueWalk key={venue.id} {...{ venue, controls, focus, reduced, single, arrive, work }} onArea={setArea} />
        </>
      }
    >
      <DeLaRueHud {...props} operate={handleTool} {...{ area, moving, go, leave, transfer, work }} station={focus?.id ?? null} />
    </CampusCanvas>
  )
}
export default function DeLaRueCampus({
  onRendererError,
  onOpenTextGuide,
}: {
  onRendererError: () => void
  onOpenTextGuide: () => void
}) {
  const id = useExplorer((s) => s.delarueVenue),
    setVenue = useExplorer((s) => s.setDeLaRueVenue)
  const blocked = useExplorer((s) => s.transitioning || s.achievementsOpen || !!s.panel)
  const [run, operate] = useReducer(trialReducer, undefined, newTrial)
  const [stage, advance] = useReducer(advanceLecture, 'charged')
  const [saved] = useState(readTrial)
  const [inspection, inspect] = useState<Inspection>('Assembly'),
    [single, setSingle] = useState(false)
  const ticking = run.closed || run.kelvin > THERMAL.ambient || (run.vessel === 'legend' && run.mmHg < PRESSURE.leak)
  useEffect(() => {
    if (!ticking || blocked) return
    let last = performance.now()
    const reset = () => {
      last = performance.now()
    }
    const timer = window.setInterval(() => {
      const now = performance.now()
      if (!document.hidden && !hasOpenDialog()) operate({ type: 'tick', seconds: Math.min(1, (now - last) / 1000) })
      last = now
    }, 100)
    document.addEventListener('visibilitychange', reset)
    return () => {
      clearInterval(timer)
      document.removeEventListener('visibilitychange', reset)
    }
  }, [blocked, ticking])
  useEffect(() => {
    if (!run.reading) return
    writeTrial(run.reading)
    recordLabMilestone('delarue-steady-glow')
    unlockAchievement('delarue-steady-glow')
  }, [run.reading])
  useEffect(() => {
    if (stage === 'relit') unlockAchievement('delarue-theatre-arc')
  }, [stage])
  return (
    <Visit
      venue={VENUES[id]}
      {...{ run, operate, inspection, inspect, single, saved, stage, advance, onRendererError }}
      toggleSingle={() => setSingle((v) => !v)}
      transfer={() => setVenue(id === 'bunhill-row' ? 'marylebone-1836' : 'bunhill-row')}
      guide={onOpenTextGuide}
    />
  )
}
