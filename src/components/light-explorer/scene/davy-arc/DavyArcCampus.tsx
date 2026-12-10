'use client'

import { useCallback, useEffect, useReducer, useRef, useState } from 'react'
import { useRuntimeReducedMotion } from '@/lib/motion-preference'
import { hasOpenDialog } from '@/components/ui/dialog'
import { unlockAchievement } from '@/lib/achievements'
import { useExplorer } from '@/lib/explorer-store'
import { recordLabMilestone } from '@/lib/lab-milestones'
import CampusCanvas from '../campus/CampusCanvas'
import { DavyFolio } from '../davy/DavyFolio'
import { HouseControls, HouseHeader, HouseScene, useHouseKeys, WalkingPad } from '../davy/DavyHouse'
import { HouseMap } from '../davy/DavyHud'
import { faceStation, streetArrival } from '../davy/DavyNavigation'
import { STREET, type StationId } from '../davy/davy-layout'
import type { Landmark } from '../davy/davy-route'
import styles from '../davy/DavyCampus.module.css'
import { workSpot } from '../campus/visitor-work'
import { useBatteryPour } from '../voltaic/HandledJug'
import { BANK_IDS, type BankId } from '@/data/davy-arc-era'
import { ARC_JUG, bankPourSpot, DavyArcBattery, type BatteryView } from './DavyArcBattery'
import { DavyArcBench } from './DavyArcBench'
import { ArcDirections, ArcFolio, ArcStationPanel } from './DavyArcHud'
import { ARC_DESTINATIONS, ARC_ROUTES, ARC_STATIONS, LAB_Y, RACKS } from './davy-arc-layout'
import { readArcNote, saveArcNote } from './davy-arc-note'
import { arcObjective } from './davy-arc-objectives'
import { arcActive, arcReducer, newArcRun, type ArcAction } from './davy-arc-simulation'

export default function DavyArcCampus({ onRendererError, onOpenTextGuide }: { onRendererError: () => void; onOpenTextGuide: () => void }) {
  const [run, dispatch] = useReducer(arcReducer, undefined, newArcRun)
  const [arrival] = useState(() => streetArrival(ARC_STATIONS, RACKS))
  const input = useRef(arrival), waypoint = useRef<Landmark | null>(null)
  const [view, inspect] = useState<BatteryView>('Assembly')
  const [trace, setTrace] = useState(false)
  const [location, setLocation] = useState<{ room: string; station: StationId | null }>({ room: STREET.label, station: null })
  const [entered, setEntered] = useState(false)
  const [overlay, setOverlay] = useState<'map' | 'controls' | 'folio' | null>(null)
  const [mapPosition, setMapPosition] = useState(arrival.position)
  const [saved, setSaved] = useState(readArcNote)
  const quality = useExplorer((s) => s.effectiveQuality)
  const transitioning = useExplorer((s) => s.transitioning), cabinet = useExplorer((s) => s.achievementsOpen)
  const blocked = Boolean(overlay) || cabinet || transitioning
  const reduced = useRuntimeReducedMotion()
  const running = arcActive(run)

  useEffect(() => {
    const v = input.current
    v.blocked = blocked
    if (blocked) {
      v.keys.clear()
      v.tap = null
      v.work.cancel()
      v.cancelTool?.()
      dispatch({ type: 'pause-pour' })
    }
  }, [blocked])
  useEffect(() => {
    if (!running || blocked) return
    let previous = performance.now()
    const tick = () => {
      const now = performance.now()
      if (!document.hidden && !hasOpenDialog()) dispatch({ type: 'tick', seconds: (now - previous) / 1000 })
      previous = now
    }
    const resetClock = () => { previous = performance.now() }
    const timer = window.setInterval(tick, 100)
    document.addEventListener('visibilitychange', resetClock)
    return () => { window.clearInterval(timer); document.removeEventListener('visibilitychange', resetClock) }
  }, [running, blocked])
  useEffect(() => {
    if (run.observations.air) {
      unlockAchievement('davy-carbon-arc-1808')
      recordLabMilestone('davy-carbon-arc')
    }
    if (run.observations.receiver) recordLabMilestone('davy-vacuum-arc')
  }, [run.observations])

  const onLocation = useCallback((room: string, station: StationId | null) => {
    setLocation({ room, station })
    if (room !== STREET.label) setEntered(true)
    if (station !== 'laboratory') dispatch({ type: 'pause-pour' })
  }, [])
  const work = arrival.work
  const startPour = useCallback((bank: BankId) => dispatch({ type: 'pour', bank }), [])
  const stopPour = useCallback(() => dispatch({ type: 'pause-pour' }), [])
  const pour = useBatteryPour(work, run, 'porcelain', ARC_JUG, bankPourSpot, startPour, stopPour)
  const operate = useCallback((action: ArcAction) => {
    const v = input.current
    const station = ['plates','lift','measure','draw','pour','link'].includes(action.type) ? 'laboratory' : 'stage'
    if (v.blocked || hasOpenDialog() || v.station !== station) return
    if (v.focus !== station) faceStation(v)
    if (action.type === 'pour') { pour(action.bank); return }
    if (action.type === 'gap' || action.type === 'step') { if (!work.active) dispatch(action); return }
    let spot = workSpot(0, 1.17, -2.12)
    if ('bank' in action) {
      const rack = RACKS[BANK_IDS.indexOf(action.bank)]
      spot = workSpot(rack.x - Math.sign(rack.x) * (action.type === 'link' ? 1.09 : 0.463), LAB_Y + 1.16, rack.z - 1.02, Math.PI)
    } else if (action.type === 'measure') {
      const index = ['water', 'nitric', 'sulphuric'].indexOf(action.measure)
      spot = workSpot(-2.01 - index * 0.157, LAB_Y + 1.36, 0.52, Math.PI)
    } else if (action.type === 'draw') spot = ARC_JUG
    else if (action.type === 'contact') spot = workSpot(-0.17, 1.09, -2.04)
    work.handle(spot, () => dispatch(action))
  }, [work, pour])
  const contact = useCallback(() => operate({ type: 'contact' }), [operate])
  const stepGap = useCallback((direction: number) => operate({ type: 'step', direction }), [operate])
  const openMap = useCallback(() => { setMapPosition({ ...input.current.position }); setOverlay('map') }, [])
  const openFolio = useCallback(() => {
    if (input.current.station !== 'folio' || input.current.blocked || hasOpenDialog()) return
    faceStation(input.current)
    setOverlay('folio')
  }, [])
  useHouseKeys(input, openMap, openFolio, contact, stepGap)
  const save = () => {
    setSaved(saveArcNote(run.observations, saved))
    recordLabMilestone('davy-arc-note')
  }
  const filed = !!run.observations.air && saved.air === run.observations.air
  const outside = location.room === STREET.label
  const objective = arcObjective(run, location.station, entered, filed, outside)

  return <CampusCanvas place="Royal Institution of Great Britain" date="1808–10" onRendererError={onRendererError} scene={
    <HouseScene input={input} work={arrival.work} waypoint={waypoint} reduced={reduced} onLocation={onLocation}>
      <pointLight position={[0, LAB_Y + 3.1, 2.2]} color="#ffdfad" intensity={16} distance={11} />
      <DavyArcBattery {...{ work, run, view, operate, quality, reduced, trace }} />
      <DavyArcBench {...{ run, quality, reduced, input, operate, trace }} />
      <DavyFolio open={openFolio} />
    </HouseScene>}>
    <div className={[styles.hud, location.station && styles.handling].filter(Boolean).join(' ')}>
      <HouseHeader date="1808–10" title="Davy’s carbon arc" back={() => useExplorer.getState().returnToGateway()}
        openMap={openMap} openControls={() => setOverlay('controls')} />
      <ArcDirections objective={objective} room={location.room} input={input} waypoint={waypoint} finished={filed && outside} />
      <div className={styles.stationArea}><ArcStationPanel work={work} station={location.station} run={run} operate={operate}
        {...{ view, inspect, trace, setTrace }} face={() => faceStation(input.current)} openArchive={openFolio} /></div>
      <WalkingPad input={input} />
    </div>
    {overlay === 'map' && <HouseMap close={() => setOverlay(null)} position={mapPosition} target={objective.target} places={ARC_DESTINATIONS} routes={ARC_ROUTES} />}
    {overlay === 'controls' && <HouseControls close={() => setOverlay(null)} onOpenTextGuide={onOpenTextGuide}
      benchHelp="At the arc bench, Space switches the main contact. Drag the thumbscrew, use the gap slider or press ← and → to move the points. Drag the scene to turn." />}
    {overlay === 'folio' && <ArcFolio observations={run.observations} saved={saved} onSave={save} close={() => setOverlay(null)} />}
  </CampusCanvas>
}
