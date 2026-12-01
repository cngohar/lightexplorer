'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { useReducedMotion } from 'framer-motion'
import { useExplorer } from '@/lib/explorer-store'
import BuildPanel from '../../ui/BuildPanel'
import EdisonTourCard from '../../ui/EdisonTourCard'
import FilamentTrialsCard from '../../ui/FilamentTrialsCard'
import HistoryBar from '../../ui/HistoryBar'
import Hud from '../../ui/Hud'
import Inspector from '../../ui/Inspector'
import MissionTracker from '../../ui/MissionTracker'
import ModeBar from '../../ui/ModeBar'
import PowerPanel from '../../ui/PowerPanel'
import VacuumPanel from '../../ui/VacuumPanel'
import CampusCanvas from '../campus/CampusCanvas'
import { CampusHeader, CampusJobHud, JobButton, STATUS_BUTTON } from '../campus/CampusJobHud'
import { nearWork, type CampusPoint } from '../campus/campus-position'
import { useCampusControls, useCampusKeys } from '../campus/useCampusControls'
import { useCampusJob } from '../campus/useCampusJob'
import type { StationId } from '../edison/factory-work'
import MenloFloor, { type MenloTarget } from './MenloFloor'
import { MenloDialog, MenloMap, MenloRecords, StationActions } from './MenloHud'
import { INSPECT, INSPECT_NAMES, ROOM_NAMES, START, canWalkMenlo, menloWorkSpot, placeAt, stationRoom, workStand, type MenloFocus, type MenloRoom } from './menlo-layout'
import { MENLO_SCENARIO } from './menlo-scenario'

const INSPECTIONS = Object.keys(INSPECT) as MenloFocus[]
const { place, date, year } = MENLO_SCENARIO

function MenloInspectionButtons({ room, onVisit }: { room: MenloRoom; onVisit: (id: MenloFocus) => void }) {
  const destinations = INSPECTIONS.filter((id) => placeAt(INSPECT[id]) === room)
  return destinations.map((id) => (
    <button key={id} type="button" className={STATUS_BUTTON} onClick={() => onVisit(id)}>
      {INSPECT_NAMES[id]}
    </button>
  ))
}

function roomArea(room: MenloRoom) {
  if (room === 'lab' || room === 'upperLab' || room === 'trials') return 'lab'
  return room === 'shop' || room === 'glass' ? room : 'yard'
}

function movementBlocked() {
  const { photoMode, panel, achievementsOpen } = useExplorer.getState()
  return Boolean(photoMode || panel || achievementsOpen)
}

function leaveStation() {
  const state = useExplorer.getState()
  if (state.menloFocus || state.tourStep >= 0) state.focusMenlo(null)
}

const canWalkTo = (target: MenloTarget) => !movementBlocked() && canWalkMenlo(target)

export default function MenloParkCampus({ onRendererError }: { onRendererError: () => void }) {
  const [room, setRoom] = useState<MenloRoom>('yard')
  const [records, setRecords] = useState(false)
  const [mapPosition, setMapPosition] = useState<CampusPoint | null>(null)
  const [fittedJob, setFittedJob] = useState(false)
  const pendingSpecimen = useRef<'october' | 'december' | null>(null)
  const title = useRef<HTMLHeadingElement>(null)
  const focus = useExplorer((s) => s.menloFocus)
  const tour = useExplorer((s) => s.tourStep)
  const photo = useExplorer((s) => s.photoMode)
  const clean = useExplorer((s) => s.cleanUI)
  const build = useExplorer((s) => s.buildActive)
  const powered = useExplorer((s) => s.powered)
  const pumping = useExplorer((s) => s.vacuumRunning)
  const reducedMotion = useReducedMotion() ?? false
  const area = roomArea(room)
  const mapOpen = mapPosition !== null
  const walking = useCampusControls<MenloTarget>(START, canWalkTo, leaveStation)
  const { controls, walkTo, stopWalking, setMessage } = walking
  const job = useCampusJob({
    scenario: MENLO_SCENARIO, ...walking, spotFor: menloWorkSpot, workplace: placeAt,
    onCompleted: () => setFittedJob(true),
  })

  useEffect(() => { title.current?.focus({ preventScroll: true }) }, [focus])

  const visit = useCallback((id: MenloFocus) => {
    if (useExplorer.getState().menloFocus === id) return
    pendingSpecimen.current = null
    walkTo({ ...INSPECT[id], focus: id })
  }, [walkTo])

  const arrive = (id: MenloFocus) => {
    const state = useExplorer.getState()
    state.focusMenlo(id)
    if (id === 'vacuum') state.setActiveTool('vacuum')
    if (id === 'filament') state.setActiveTool('power')
    if (id === 'trials') state.setTrialsGameOn(true)
    const specimen = pendingSpecimen.current
    pendingSpecimen.current = null
    if (id === 'test' && specimen) {
      state.loadMenloSpecimen(specimen)
      state.setActiveTool('power')
    }
  }

  useEffect(() => {
    const load = () => {
      const state = useExplorer.getState()
      state.setPanel(null)
      if (state.menloFocus === 'test') {
        state.loadMenloSpecimen('october')
        state.setActiveTool('power')
      } else {
        visit('test')
        if (controls.current.target?.focus === 'test') pendingSpecimen.current = 'october'
      }
    }
    window.addEventListener('le:menlo-october', load)
    return () => window.removeEventListener('le:menlo-october', load)
  }, [controls, visit])

  const onRoom = (next: MenloRoom) => {
    setRoom(next)
    if (roomArea(next) !== area) job.setSelected(null)
  }
  const selectBench = (id: StationId) => {
    if (job.guided && id === job.station) job.request()
    else if (id === 'test' || id === 'vacuum' || id === 'filament') visit(id)
    else {
      if (!job.guided) job.setSelected(id)
      walkTo(workStand(id))
    }
  }

  useCampusKeys({
    controls,
    blocked: () => records || mapOpen || movementBlocked(),
    beforeMove: () => {
      leaveStation()
      setMessage('')
    },
    onEscape: () => {
      const state = useExplorer.getState()
      if (!state.selectedId && !state.isolatedId) leaveStation()
    },
    onInteract: () => {
      const state = useExplorer.getState()
      if (state.menloFocus || state.tourStep >= 0) { leaveStation(); return }
      const { position } = controls.current
      const current = job.currentAction()
      if (current && nearWork(position, menloWorkSpot(current), 0.87)) { job.operate(current); return }
      const inspect = INSPECTIONS.find((id) => nearWork(position, INSPECT[id], 0.87))
      if (inspect) arrive(inspect)
      else job.workNearby(area)
    },
  })

  const showRecords = (open: boolean) => {
    if (open) stopWalking()
    setRecords(open)
  }
  const showMap = (open: boolean) => {
    if (open) stopWalking()
    setMapPosition(open ? { ...controls.current.position } : null)
  }

  return (
    <CampusCanvas place={place} date={date} onRendererError={onRendererError} scene={
      <MenloFloor job={job} controls={controls} reducedMotion={reducedMotion} room={room}
        blocked={mapOpen || records} onRoom={onRoom} onVisit={visit} onArrive={arrive} walk={walkTo}
        onBench={selectBench} onTongs={() => job.handleTongs(area)} />
    }>
      <Hud onMap={() => showMap(true)} busy={job.disabled} />
      <MissionTracker />
      {focus === 'test' && tour < 0 && <>
        <ModeBar onWalk={leaveStation} fittedJob={fittedJob} />
        <Inspector />
      </>}
      {build && !clean && <BuildPanel />}
      {focus && !clean && <StationActions focus={focus} onWalk={leaveStation} openRecords={() => showRecords(true)} />}
      <PowerPanel /><VacuumPanel /><HistoryBar /><EdisonTourCard /><FilamentTrialsCard />
      <MenloDialog kind="map" open={mapOpen} onOpenChange={showMap}>
        {mapPosition && <MenloMap room={room} position={mapPosition} navigate={walkTo} focus={visit} onClose={() => showMap(false)} />}
      </MenloDialog>
      <MenloDialog kind="records" open={records} onOpenChange={showRecords}>
        <MenloRecords room={room} scenario={MENLO_SCENARIO} />
      </MenloDialog>
      {!(clean || photo || tour >= 0) && <>
        <CampusHeader scenario={MENLO_SCENARIO} title={focus ? INSPECT_NAMES[focus] : ROOM_NAMES[room]} titleRef={title}
          position="top-20 max-[360px]:top-27 sm:top-19 lg:top-12">
          {!focus && <>
            <JobButton year={year} job={job} />
            <button type="button" className={STATUS_BUTTON} onClick={() => showRecords(true)}>Campus records</button>
          </>}
          {(powered || pumping) && <span role="status" className="self-center rounded-md bg-[#292219]/90 px-2 py-1 text-xs text-[#ffe1af]">
            {[powered ? 'Test lamp on' : '', pumping ? 'Pump running' : ''].filter(Boolean).join(' · ')}
          </span>}
        </CampusHeader>
        {!focus && <CampusJobHud scenario={MENLO_SCENARIO} job={job} area={area} workLocation={(id) => ROOM_NAMES[stationRoom(id)]}
          stationHere={(id) => stationRoom(id) === room} onYard={room === 'yard' ? undefined : () => walkTo(START)}>
          <MenloInspectionButtons room={room} onVisit={visit} />
        </CampusJobHud>}
      </>}
    </CampusCanvas>
  )
}
