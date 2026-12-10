'use client'

import { useCallback, useEffect, useMemo, useReducer, useState } from 'react'
import { useRuntimeReducedMotion } from '@/lib/motion-preference'
import { Vector3 } from 'three'
import { VisitorWork, jugOnBench, jugOverCell, workSpot } from '../campus/visitor-work'
import { HandledJug } from '../voltaic/HandledJug'
import { CELL_COUNT, INCH_M } from '@/data/lindsay-era'
import { hasOpenDialog } from '@/components/ui/dialog'
import { unlockAchievement } from '@/lib/achievements'
import { useExplorer } from '@/lib/explorer-store'
import { recordLabMilestone } from '@/lib/lab-milestones'
import CampusCanvas from '../campus/CampusCanvas'
import { useCampusControls, useCampusKeys } from '../campus/useCampusControls'
import { LindsayBattery, type Inspection } from './LindsayBattery'
import { LindsayBurner } from './LindsayBurner'
import { DemonstrationLamps } from './LindsayLamp'
import { LindsayHud } from './LindsayHud'
import { LindsayNavigation, type StudyTarget } from './LindsayNavigation'
import { LindsayReadingRail } from './LindsayReadingRail'
import { AtTable, LindsayRoom } from './LindsayRoom'
import { LindsayExhibits } from './LindsayExhibits'
import { ThistleHall } from './ThistleHall'
import { canStand, walkingRoute } from './lindsay-route'
import { BENCH_TOP, RAIL_LAMP_X, STATIONS, STREET, destination, localPoint, nearestStation, type Area, type Destination, type Point, type StationId } from './lindsay-layout'
import { readLindsayNote, saveLindsayNote } from './lindsay-note'
import { circuit, lindsayReducer, newLindsayRun, type LindsayAction } from './lindsay-simulation'

export default function LindsayCampus({ onRendererError, onOpenTextGuide }: { onRendererError: () => void; onOpenTextGuide: () => void }) {
  const [run, operate] = useReducer(lindsayReducer, undefined, newLindsayRun)
  const [work] = useState(() => new VisitorWork())
  const [station, setStation] = useState<StationId | null>(null)
  const [area, setArea] = useState<Area>('street')
  const [near, setNear] = useState<StationId | null>(null)
  const [travelling, setTravelling] = useState<Destination | 'floor' | null>(null)
  const [visitedHall, setVisitedHall] = useState(false)
  const [modelAt, setModelAt] = useState<'battery' | 'burner' | 'rail'>('battery')
  const [pageClose, setPageClose] = useState(false)
  const [view, inspect] = useState<Inspection>('Assembly')
  const [saved, setSaved] = useState(readLindsayNote)
  const reduced = useRuntimeReducedMotion()
  const night = useExplorer((s) => s.nightMode)
  const quality = useExplorer((s) => s.effectiveQuality)
  const blocked = useExplorer((s) => s.achievementsOpen || s.transitioning || !!s.panel)
  const { controls, walkTo, stopWalking } = useCampusControls<StudyTarget>(STREET, canStand)
  const closePanel = useCallback(() => {
    work.cancel()
    setStation(null)
    setPageClose(false)
    operate({ type: 'at-rail', active: false })
  }, [work])
  const arrive = useCallback((id?: Destination) => {
    setTravelling(null)
    if (!id || id === 'entrance' || id === 'street') return
    setStation(id)
    if (id !== 'ledger') setModelAt(id)
    operate({ type: 'at-rail', active: id === 'rail' })
  }, [])
  const locate = useCallback((room: Area, nearby: StationId | null) => {
    setArea(room); setNear(nearby)
    if (room !== 'street' && room !== 'threshold') setVisitedHall(true)
  }, [])
  const busy = useCallback(() => controls.current.busy || hasOpenDialog(), [controls])
  const chestX = modelAt === 'battery' ? 0 : (modelAt === 'rail' ? RAIL_LAMP_X : 0) - 0.77
  const chestZ = modelAt === 'battery' ? 0 : -0.03
  const chestStation = STATIONS[modelAt]
  const home = useMemo(() => {
    const p = localPoint(chestStation.at, chestStation.yaw, chestX + 0.42, chestZ + 0.22)
    return jugOnBench(p.x, BENCH_TOP, p.z, chestStation.yaw)
  }, [chestStation, chestX, chestZ])
  const handleTool = (action: LindsayAction) => {
    if (busy() || !station || work.active) return
    const { at, yaw } = STATIONS[station]
    if (action.type === 'charge') {
      if (!run.plates || run.charged) return
      const span = (CELL_COUNT - 1) * 0.07
      const first = localPoint(at, yaw, chestX - span / 2 + run.fill * span, chestZ)
      const sweep = new Vector3(Math.cos(yaw), 0, -Math.sin(yaw)).multiplyScalar(span * (1 - run.fill))
      work.pour({ home, target: jugOverCell(first.x, BENCH_TOP + 0.29, first.z, yaw), sweep, seconds: 2.4 * (1 - run.fill),
        transfer: t => operate({ type: 'charge', fraction: t === 1 ? 1 : Math.floor((run.fill + (1 - run.fill) * t) * 100) / 100 }) })
      return
    }
    // The rail slider follows the pointer continuously.
    if (action.type === 'distance') { operate(action); return }
    let x = 0, y = 0.13, z = 0
    if (['plates', 'refresh', 'link'].includes(action.type)) { x = chestX; z = chestZ }
    else if (action.type === 'switch') x = station === 'rail' ? chestX : -0.22
    else if (action.type === 'branches') x = RAIL_LAMP_X + run.inches * INCH_M
    else if (action.type === 'relight' || (action.type === 'trial' && action.trial === 'candle-card')) { x = -0.405; y = 0.25 }
    else if (action.type === 'trial' && action.trial === 'draft') { x = -0.23; z = 0.18; y = 0.06 }
    else if (action.type === 'trial' && action.trial === 'mist') { x = -0.25; z = -0.17 }
    const p = localPoint(at, yaw, x, z)
    work.handle(workSpot(p.x, BENCH_TOP + y, p.z, yaw), () => operate(action))
  }
  const travel = useCallback((p: Point, id?: Destination) => {
    if (busy() || !canStand(p)) return
    const path = walkingRoute(controls.current.position, p)
    if (!path.length) return
    closePanel()
    setTravelling(id ?? 'floor')
    walkTo({ ...p, path, destination: id })
  }, [busy, controls, walkTo, closePanel])
  const go = useCallback((id: Destination) => travel(destination(id), id), [travel])
  const walk = useCallback((p: Point) => travel(p), [travel])
  const cancel = useCallback(() => {
    stopWalking(); setTravelling(null)
  }, [stopWalking])
  const leave = useCallback(() => {
    if (busy()) return
    if (station) travel(STATIONS[station].stepBack)
    else cancel()
  }, [busy, station, travel, cancel])
  const beforeMove = useCallback(() => {
    if (station) closePanel()
    setTravelling(null)
  }, [station, closePanel])
  const nearby = useCallback(() => {
    const id = nearestStation(controls.current.position)
    if (id) go(id)
  }, [controls, go])
  useCampusKeys({ controls, blocked: busy, beforeMove, onInteract: nearby, onEscape: leave })
  useEffect(() => {
    controls.current.busy = blocked
    if (blocked) { work.cancel(); cancel() }
  }, [controls, blocked, cancel, work])

  const active = run.closed || run.kelvin > 294 || run.polarization > 0.001 || run.trialSeconds > 0 || run.agitationSeconds > 0
  useEffect(() => {
    if (!active || blocked) return
    let last = performance.now()
    const reset = () => { last = performance.now() }
    const tick = window.setInterval(() => {
      const now = performance.now()
      if (!document.hidden && !hasOpenDialog()) operate({ type: 'tick', seconds: Math.min(1, (now - last) / 1000) })
      last = now
    }, 125)
    document.addEventListener('visibilitychange', reset)
    return () => { clearInterval(tick); document.removeEventListener('visibilitychange', reset) }
  }, [active, blocked])
  useEffect(() => {
    if (!Object.keys(run.observations).length) return
    unlockAchievement('lindsay-reading-1835')
    recordLabMilestone('lindsay-reading-test')
    if ((run.observations[2] || saved[2]) && (run.observations[3] || saved[3])) {
      unlockAchievement('lindsay-split-lights')
      recordLabMilestone('lindsay-split-lights')
    }
  }, [run.observations, saved])
  const save = () => {
    if (!Object.keys(run.observations).length) return
    setSaved(saveLindsayNote(run.observations, saved))
    unlockAchievement('lindsay-ledger-note')
    recordLabMilestone('lindsay-ledger-note')
  }

  const chest = <LindsayBattery plates={run.plates} charged={run.charged} fill={run.fill} link={run.link} amps={circuit(run).amps}
    agitationSeconds={run.agitationSeconds} {...{ view, quality, reduced }} operate={station === 'battery' || station === 'rail' ? handleTool : undefined} />
  return <CampusCanvas place="Thistle Hall, Union Street, Dundee" date="1836–37" onRendererError={onRendererError} scene={<>
    <ThistleHall {...{ night, walk }} low={quality === 'low'} />
    <LindsayExhibits />
    <LindsayRoom station={station} select={go} />
    <AtTable id={modelAt}><group position={[chestX, BENCH_TOP, chestZ]}>{chest}</group></AtTable>
    <AtTable id="burner"><group position-y={BENCH_TOP}><LindsayBurner {...{ run, view, reduced, quality }} active={modelAt === 'burner'} operate={station === 'burner' ? handleTool : undefined} /></group></AtTable>
    <AtTable id="rail"><group position={[RAIL_LAMP_X, BENCH_TOP, 0]}>
      {modelAt === 'rail' && <DemonstrationLamps {...{ run, view, quality, reduced }} />}
      <LindsayReadingRail {...{ run, reduced, night, quality }} operate={station === 'rail' ? handleTool : undefined}
        inspectPage={station === 'rail' ? () => { if (!busy()) setPageClose(v => !v) } : undefined} />
    </group></AtTable>
    <HandledJug {...{ work, home, quality }} level={1 - run.fill} surface={BENCH_TOP + 0.083}
      draw={station === 'battery' && run.plates && !run.charged ? () => handleTool({ type: 'charge' }) : undefined} />
    <LindsayNavigation {...{ controls, work, station, reduced, arrive }} onLocation={locate} pageInches={pageClose ? run.inches : null} />
  </>}>
    <LindsayHud operate={handleTool} {...{ work, area, near, travelling, visitedHall, cancel, station, go, leave, run, saved, save, view, inspect, pageClose, setPageClose }} openGuide={onOpenTextGuide} />
  </CampusCanvas>
}
