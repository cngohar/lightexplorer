'use client'

import { useCallback, useEffect, useReducer, useRef, useState } from 'react'
import { hasOpenDialog } from '@/components/ui/dialog'
import { COTTON_ID } from '@/data/cotton-thread-era'
import { useExplorer } from '@/lib/explorer-store'
import { recordLabMilestone } from '@/lib/lab-milestones'
import { useRuntimeReducedMotion } from '@/lib/motion-preference'
import CampusCanvas from '../campus/CampusCanvas'
import { sameLevel, type CampusPoint } from '../campus/campus-position'
import { useCampusControls, useCampusKeys } from '../campus/useCampusControls'
import { VisitorWork, workSpot } from '../campus/visitor-work'
import { WorkshopWalk, type WorkshopTarget } from '../campus/WorkshopWalk'
import { Worktable } from '../delarue/LondonStreet'
import { CarriedLead } from '../regulator/RegulatorApparatus'
import { LAB } from '../regulator/regulator-layout'
import { BakeBench, BatteryStand, MountBench, PumpRack } from './CottonApparatus'
import { CottonHud, type CottonDialog } from './CottonHud'
import { CottonSite } from './CottonSite'
import { GLASS, ROUTES, STOPS, TABLES, areaAt, isStation, type Station, type Stop, type StopId } from './cotton-layout'
import { MODEL } from './cotton-model'
import { readStudy, saveStudy, studyReducer, ticking, type Action } from './cotton-study'

const start = STOPS.yard
function touch(station: Station, dx: number, height: number, dz = 0.09) {
  const table = TABLES[station]
  return workSpot(table.x + dx, (station === 'pump' ? 0 : LAB.upper) + 0.86 + height, table.z + dz)
}
export default function CottonThreadCampus({ onRendererError, onOpenTextGuide }: { onRendererError: () => void; onOpenTextGuide: () => void }) {
  const [study, dispatch] = useReducer(studyReducer, undefined, readStudy)
  const [work] = useState(() => new VisitorWork())
  const [focus, setFocus] = useState<Stop | null>(start), [area, setArea] = useState(start.name)
  const [moving, setMoving] = useState<string | null>(null), [dialog, open] = useState<CottonDialog>(null)
  const [lost, setLost] = useState(false), [canvasKey, setCanvasKey] = useState(0)
  const overlay = useExplorer(s => s.transitioning || s.achievementsOpen || !!s.panel)
  const lowDetail = useExplorer(s => s.effectiveQuality === 'low' || s.detectedTier === 0)
  const reduced = useRuntimeReducedMotion(), blocked = overlay || !!dialog || lost, active = ticking(study)
  const { controls, stopWalking, walkTo } = useCampusControls<WorkshopTarget<Stop>>(start.eye, ROUTES.canStand)
  const busy = useCallback(() => blocked || hasOpenDialog(), [blocked])
  const leave = useCallback(() => { work.cancel(); stopWalking(); setMoving(null); setFocus(null) }, [stopWalking, work])
  useEffect(() => {
    controls.current.busy = blocked
    if (blocked) { work.cancel(); stopWalking(); setMoving(null) }
  }, [blocked, controls, work, stopWalking])
  useEffect(() => () => work.cancel(), [work])

  const latest = useRef(study)
  useEffect(() => {
    latest.current = study
    if (!active || blocked) saveStudy(study)
  }, [study, active, blocked])
  useEffect(() => {
    const flush = () => saveStudy(latest.current)
    window.addEventListener('pagehide', flush)
    return () => { window.removeEventListener('pagehide', flush); flush() }
  }, [])
  useEffect(() => {
    if (study.completed === 4) recordLabMilestone(COTTON_ID)
  }, [study.completed])
  useEffect(() => {
    if (!active || blocked) return
    let last = performance.now(), saved = last
    const reset = () => { last = performance.now(); saveStudy(latest.current) }
    const timer = window.setInterval(() => {
      const now = performance.now()
      if (!document.hidden && !hasOpenDialog()) {
        dispatch({ type: 'advance', seconds: (now - last) / 1000 })
        if (now - saved >= 1000) { saveStudy(latest.current); saved = now }
      }
      last = now
    }, MODEL.tickMs)
    document.addEventListener('visibilitychange', reset)
    return () => { clearInterval(timer); document.removeEventListener('visibilitychange', reset) }
  }, [active, blocked])

  const walk = useCallback((to: CampusPoint, stop?: Stop) => {
    if (busy()) return
    const path = ROUTES.walkingRoute(controls.current.position, to)
    if (!path.length) return
    leave()
    setMoving(stop?.name ?? 'the floor')
    walkTo({ ...to, path, stop })
  }, [busy, controls, leave, walkTo])
  const go = useCallback((id: StopId) => walk(STOPS[id].eye, STOPS[id]), [walk])
  const arrive = useCallback((stop?: Stop) => { setMoving(null); setFocus(stop ?? null) }, [])
  const manual = useCallback(() => { work.cancel(); setMoving(null); setFocus(null) }, [work])
  const interact = useCallback(() => {
    const p = controls.current.position
    const stop = Object.values(STOPS).find(s => isStation(s.id) && sameLevel(s.eye, p) && Math.hypot(p.x - s.eye.x, p.z - s.eye.z) < 1.75)
    if (stop) go(stop.id)
    else if (!p.level && Math.abs(p.z) < 1.8) {
      if (Math.abs(p.x) < 1.2) go('office')
      if (Math.abs(p.x - GLASS.x) < 1.2) go('glass')
    }
  }, [controls, go])
  useCampusKeys({ controls, blocked: busy, beforeMove: manual, onEscape: leave, onInteract: interact, enterToInteract: true })
  const station = focus && isStation(focus.id) ? focus.id : null
  function operate(action: Action) {
    if (!station || busy() || work.active) return
    const apply = () => dispatch(action)
    if (action.type === 'speed' || action.type === 'newSpecimen') { apply(); return }
    if (action.type === 'cutLeads' || action.type === 'loop') {
      work.fitPart('copper', touch('wire', -0.68, 0.20), touch('wire', 0.15, 0.12), apply)
      return
    }
    if (station === 'wire') {
      const thread = action.type === 'cutThread' || action.type === 'platinumA' || action.type === 'platinumB'
      work.handle(touch(station, thread ? (action.type === 'platinumA' ? 0.83 : 1.08) : 0.28, 0.13), apply)
    } else if (station === 'bake') work.handle(touch(station, action.type === 'replay' ? 0.48 : -0.53, 0.39), apply)
    else if (station === 'pump') {
      const pump = action.type === 'rough' || action.type === 'warm'
      work.handle(touch(station, pump ? 0.47 : -0.52, pump ? 0.49 : action.type === 'seal' ? 0.70 : 0.30), apply)
    } else work.handle(touch(station, action.type === 'connect' || action.type === 'boost' ? -0.87 : -0.29, 0.18), apply)
  }
  const framing = focus?.width ? { point: focus.look, width: focus.width } : undefined
  return <CampusCanvas key={canvasKey} place="Menlo Park cotton-thread workshop" date="7–22 October 1879" onRendererError={onRendererError}
    onContextChange={setLost} atBench={!!station} scene={<>
      <color attach="background" args={['#cad3cb']} />
      <hemisphereLight args={['#fff1d6', '#ac9d83', 1.48]} />
      <directionalLight position={[-11, 14, 9]} intensity={1.85} color="#ffe7bd" />
      <CottonSite walk={walk} />
      <group position-y={LAB.upper}>
        <Worktable fixture={TABLES.wire} select={() => go('wire')}><MountBench post={study.post} mount={study.mount} checked={study.checked} closed={study.chamberClosed} /></Worktable>
        <Worktable fixture={TABLES.bake} select={() => go('bake')}><BakeBench study={study} /></Worktable>
        <Worktable fixture={TABLES.battery} select={() => go('battery')}><BatteryStand study={study} /></Worktable>
      </group>
      <Worktable fixture={TABLES.pump} select={() => go('pump')}><PumpRack globe={study.globe} reduced={reduced} sparse={lowDetail}
        transferred={study.connected && study.cells === 18} /></Worktable>
      {!lowDetail && <pointLight position={[GLASS.x, 2.38, -4.2]} color="#f5d29e" intensity={4.5} distance={8} />}
      <CarriedLead work={work} />
      <WorkshopWalk {...{ start, controls, work, focus, framing, reduced, arrive, areaAt }} routes={ROUTES} atStation={!!station} onArea={setArea} />
    </>}>
    <CottonHud {...{ study, operate, work, focus, area, moving, go, leave, dialog, open }} guide={onOpenTextGuide} />
    {lost && <section role="alert" className="absolute inset-x-4 top-24 mx-auto max-w-sm rounded bg-[#f6efe0] p-4 text-[#3a2f21] shadow-lg">
      <p>The 3D view paused. Your experiment and notebook are saved.</p>
      <button className="min-h-10 underline" onClick={() => { setLost(false); setCanvasKey(k => k + 1) }}>Restore 3D view</button>
    </section>}
  </CampusCanvas>
}
