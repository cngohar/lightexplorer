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
import { DeLaRueHud } from './DeLaRueHud'
import { DeLaRueBunhillBuilding } from './DeLaRueBunhillBuilding'
import { DeLaRueMaryleboneTheatre } from './DeLaRueMaryleboneTheatre'
import { LondonStreet } from './LondonStreet'
import { DeLaRueWalk, ROUTES, VENUES, type Walk } from './DeLaRueWalk'
import type { Point, Stop, StopId, Venue } from './delarue-layout'
import type { Inspection } from './DeLaRueTubeRig'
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
  const [focus, setFocus] = useState<Stop | null>(venue.stops[0])
  const [moving, setMoving] = useState<string | null>(null)
  const [area, setArea] = useState(venue.street)
  const reduced = useRuntimeReducedMotion(),
    night = useExplorer((s) => s.nightMode)
  const blocked = useExplorer((s) => s.transitioning || s.achievementsOpen || !!s.panel)
  const routes = ROUTES[venue.id]
  const { controls, walkTo, stopWalking } = useCampusControls<Walk>(venue.stops[0].eye, routes.canStand)
  useLayoutEffect(() => {
    const start = venue.stops[0]
    stopWalking()
    controls.current.position = { ...start.eye }
    setFocus(start)
    setMoving(null)
    setArea(venue.street)
  }, [venue, controls, stopWalking])
  const busy = useCallback(() => controls.current.busy || hasOpenDialog(), [controls])
  useEffect(() => {
    controls.current.busy = blocked
    if (blocked) {
      stopWalking()
      setMoving(null)
    }
  }, [blocked, controls, stopWalking])
  const leave = useCallback(() => {
    stopWalking()
    setFocus(null)
    setMoving(null)
  }, [stopWalking])
  const travel = useCallback(
    (p: Point, stop?: Stop) => {
      if (busy()) return
      const path = routes.walkingRoute(controls.current.position, p)
      if (!path.length) return
      setFocus(null)
      setMoving(stop?.name ?? 'the floor')
      walkTo({ ...p, path, stop })
    },
    [busy, routes, controls, walkTo],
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
    setFocus(null)
    setMoving(null)
  }, [])
  useCampusKeys({ controls, blocked: busy, beforeMove: manual, onInteract: interact, onEscape: leave })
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
              {...{ run, inspection, single, night }}
              select={go}
              active={focus?.id ?? null}
              operate={operate}
            />
          ) : (
            <DeLaRueMaryleboneTheatre stage={stage} select={() => go('lecture')} />
          )}
          <DeLaRueWalk key={venue.id} {...{ venue, controls, focus, reduced, single, arrive }} onArea={setArea} />
        </>
      }
    >
      <DeLaRueHud {...props} {...{ area, moving, go, leave, transfer }} station={focus?.id ?? null} />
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
