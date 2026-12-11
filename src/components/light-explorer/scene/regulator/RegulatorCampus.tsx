'use client'

import { useCallback, useEffect, useReducer, useState } from 'react'
import { hasOpenDialog } from '@/components/ui/dialog'
import { REGULATOR_ID } from '@/data/regulator-era'
import { unlockAchievement } from '@/lib/achievements'
import { useExplorer } from '@/lib/explorer-store'
import { recordLabMilestone } from '@/lib/lab-milestones'
import { useRuntimeReducedMotion } from '@/lib/motion-preference'
import CampusCanvas from '../campus/CampusCanvas'
import { sameLevel, type CampusPoint } from '../campus/campus-position'
import { useCampusControls, useCampusKeys } from '../campus/useCampusControls'
import { VisitorWork, workSpot } from '../campus/visitor-work'
import { WorkshopWalk, type WorkshopTarget } from '../campus/WorkshopWalk'
import { Piece, Pin } from '../davy/DavyParts'
import { Plaque } from '../davy/DavyPlaque'
import { Worktable } from '../delarue/LondonStreet'
import { CarriedLead, Notebook, RegulatorRig, TestStand, WireBench, type Inspection } from './RegulatorApparatus'
import { RegulatorBuilding } from './RegulatorBuilding'
import { RegulatorHud } from './RegulatorHud'
import { LAB, ROUTES, STOPS, TABLES, areaAt, isStation, type Station, type Stop, type StopId } from './regulator-layout'
import { newVisit, readStudy, saveStudy, studyReducer, type Action } from './regulator-study'
import type { Setup } from './regulator-model'

const start = STOPS.yard
function touch(station: Station, dx: number, height: number, dz = 0.08) {
  const table = TABLES[station]
  return workSpot(table.x + dx, LAB.upper + 0.86 + height, table.z + dz)
}
export default function RegulatorCampus({ onRendererError, onOpenTextGuide }: { onRendererError: () => void; onOpenTextGuide: () => void }) {
  const [state, dispatch] = useReducer(studyReducer, undefined, () => newVisit(readStudy()))
  const { run, study } = state
  const [work] = useState(() => new VisitorWork())
  const [focus, setFocus] = useState<Stop | null>(start), [area, setArea] = useState(start.name)
  const [moving, setMoving] = useState<string | null>(null)
  const [dialog, open] = useState<'help' | 'ledger' | null>(null), [trace, setTrace] = useState(false)
  const [inspection, inspect] = useState<Inspection>('Assembly')
  const [lost, setLost] = useState(false), [canvasKey, setCanvasKey] = useState(0)
  const overlay = useExplorer(s => s.transitioning || s.achievementsOpen || !!s.panel)
  const lowDetail = useExplorer(s => s.effectiveQuality === 'low')
  const blocked = overlay || !!dialog || lost, reduced = useRuntimeReducedMotion()
  const { controls, stopWalking, walkTo } = useCampusControls<WorkshopTarget<Stop>>(start.eye, ROUTES.canStand)
  const busy = useCallback(() => blocked || hasOpenDialog(), [blocked])
  const leave = useCallback(() => { work.cancel(); stopWalking(); setFocus(null); setMoving(null) }, [stopWalking, work])
  useEffect(() => {
    controls.current.busy = blocked
    if (blocked) { work.cancel(); stopWalking(); setMoving(null) }
  }, [blocked, controls, stopWalking, work])
  useEffect(() => () => work.cancel(), [work])
  useEffect(() => { saveStudy(study) }, [study])
  useEffect(() => {
    if (study.completed >= 3) unlockAchievement('regulator-calibration')
    if (study.completed === 4) { recordLabMilestone(REGULATOR_ID); unlockAchievement('regulator-comparison') }
  }, [study.completed])
  useEffect(() => {
    if (run.status !== 'running' || blocked) return
    let last = performance.now()
    const reset = () => { last = performance.now() }
    const timer = window.setInterval(() => {
      const now = performance.now()
      if (!document.hidden && !hasOpenDialog()) dispatch({ type: 'advance', seconds: Math.min(0.5, (now - last) / 1000) })
      last = now
    }, 100)
    document.addEventListener('visibilitychange', reset)
    return () => { clearInterval(timer); document.removeEventListener('visibilitychange', reset) }
  }, [run.status, blocked])

  const walk = useCallback((p: CampusPoint, stop?: Stop) => {
    if (busy()) return
    const path = ROUTES.walkingRoute(controls.current.position, p)
    if (!path.length) return
    leave()
    setMoving(stop?.name ?? 'the floor')
    walkTo({ ...p, path, stop })
  }, [busy, controls, leave, walkTo])
  const go = useCallback((id: StopId) => walk(STOPS[id].eye, STOPS[id]), [walk])
  const arrive = useCallback((stop?: Stop) => { setMoving(null); setFocus(stop ?? null) }, [])
  const manual = useCallback(() => { work.cancel(); setMoving(null); setFocus(null) }, [work])
  const interact = useCallback(() => {
    const p = controls.current.position
    const stop = Object.values(STOPS).find(s => isStation(s.id) && sameLevel(s.eye, p) && Math.hypot(p.x - s.eye.x, p.z - s.eye.z) < 1.7)
    if (stop) go(stop.id)
  }, [controls, go])
  useCampusKeys({ controls, blocked: busy, beforeMove: manual, onEscape: leave, onInteract: interact, enterToInteract: true })
  const station = focus && isStation(focus.id) ? focus.id : null
  function operate(action: Action) {
    if (!station || busy() || work.active) return
    const apply = () => dispatch(action)
    if (action.type === 'form' || action.type === 'cut') {
      work.fitPart('copper', touch('wire', -0.66, 0.19), touch('wire', 0.06, 0.12), apply)
      return
    }
    const dx = station === 'wire' ? (action.type === 'sounder' ? 0.97 : 0.28) : station === 'battery' ? 0.21 : 0
    work.handle(touch(station, dx, station === 'assembly' ? 0.36 : 0.13, station === 'battery' ? 0.18 : 0.08), apply)
  }
  function configure(changes: Partial<Setup>) {
    if (station && !work.active && !busy()) dispatch({ type: 'setup', changes })
  }
  const framing = focus?.width ? { point: focus.look, width: focus.width, detail: station === 'assembly' && inspection === 'Cutaway' } : undefined
  return <CampusCanvas key={canvasKey} place="Menlo Park regulator workshop" date="October 1878 – April 1879" onRendererError={onRendererError}
    onContextChange={setLost} atBench={!!station} scene={<>
      <color attach="background" args={['#cad3cb']} />
      <hemisphereLight args={['#fff0d5', '#a89c86', 1.55]} />
      <directionalLight position={[-12, 15, 8]} intensity={1.8} color="#ffebc9" />
      <RegulatorBuilding walk={walk} />
      <group position-y={LAB.upper}>
        <Worktable fixture={TABLES.wire} select={() => go('wire')}><WireBench post={study.post} double={state.sounderDouble} slip={run.postSlipActive && !reduced} /></Worktable>
        <Worktable fixture={TABLES.assembly} select={() => go('assembly')}><RegulatorRig setup={study.setup} run={run} inspection={inspection} reduced={reduced} /></Worktable>
        <Worktable fixture={TABLES.battery} select={() => go('battery')}><TestStand setup={study.setup} run={run} rows={study.rows} /></Worktable>
        <Worktable fixture={TABLES.trials} select={() => go('trials')}><Notebook rows={study.rows} />
          <group position={[0.63, 0.035, -0.05]} rotation-y={-0.13}><Piece at={[0, 0, 0]} size={[0.39, 0.07, 0.32]} color="#7c5744" />
            <Plaque at={[0, 0.039, 0]} width={0.36} tilt={-Math.PI / 2} text="PATENT LEDGER" /></group>
          <Pin at={[-0.53, 0.044, -0.05]} height={0.086} radius={0.047} color="#434941" />
        </Worktable>
      </group>
      {!lowDetail && <pointLight position={[0, LAB.upper + 2.6, -11]} color="#efd9aa" intensity={5} distance={10} />}
      <CarriedLead work={work} />
      <WorkshopWalk {...{ start, controls, work, focus, framing, reduced, arrive, areaAt }} routes={ROUTES} atStation={!!station} onArea={setArea} />
    </>}>
    <RegulatorHud {...{ state, work, focus, area, moving, operate, configure, go, leave, inspection, inspect, trace, dialog, open }}
      toggleTrace={() => setTrace(t => !t)} guide={onOpenTextGuide} />
    {lost && <section role="alert" className="absolute inset-x-4 top-24 mx-auto max-w-sm rounded bg-[#f6efe0] p-4 text-[#3a2f21] shadow-lg">
      <p>The 3D view paused while the graphics context recovers. Your notebook is saved.</p>
      <button className="min-h-10 underline" onClick={() => { setLost(false); setCanvasKey(k => k + 1) }}>Restore 3D view</button>
    </section>}
  </CampusCanvas>
}
