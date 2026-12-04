'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { useReducedMotion } from 'framer-motion'
import { unlockAchievement } from '@/lib/achievements'
import { menloNeedsVacuum } from '@/lib/explorer-physics'
import { useExplorer } from '@/lib/explorer-store'
import { menloChapterUnlocked } from '@/lib/menlo-progress'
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
import { CampusHeader, CampusJobHud, STATUS_BUTTON } from '../campus/CampusJobHud'
import { nearWork, type CampusPoint } from '../campus/campus-position'
import { useCampusControls, useCampusKeys } from '../campus/useCampusControls'
import { useCampusJob } from '../campus/useCampusJob'
import { SLOTS, type Action, type StationId } from '../edison/factory-work'
import DynamoCard from './DynamoCard'
import MenloPropCard from './MenloPropCard'
import { FAILURE_NOTES, PROP_NOTES, type MenloProp } from './menlo-evidence'
import MenloFloor, { type MenloTarget } from './MenloFloor'
import { MenloDialog, MenloMap, MenloRecords, StationActions } from './MenloHud'
import { INSPECT, INSPECT_NAMES, ROOM_NAMES, START, canWalkMenlo, menloWorkSpot, placeAt, stationRoom, workStand, type MenloFocus, type MenloRoom } from './menlo-layout'
import { MENLO_SCENARIO } from './menlo-scenario'
import { MenloCampaign, MenloChapterHud } from './MenloCampaign'
import { menloMission, menloScenario, nextMenloChapter, type CarbonMethod } from './menlo-campaign'

const INSPECTIONS = Object.keys(INSPECT) as MenloFocus[]
const UPSTAIRS_BENCHES = [
  ['test', 'Test Bench'], ['vacuum', 'Vacuum Bench'], ['filament', 'Filament Bench'],
] as const
const { place, date } = MENLO_SCENARIO

function completeChapter(id: number) {
  const state = useExplorer.getState()
  if (state.view !== 'lab' || state.transitioning || state.menloProgress.completed.includes(id)) return
  state.updateMenloProgress({ completed: [...state.menloProgress.completed, id] })
}

function handlesGlass(action: Action) {
  return action.part === 'globe' || action.effect === 'seal' || action.slot === 'assemblyGlobe' ||
    ((action.part === 'lamp' || action.part === 'prototype') && action.verb === 'place')
}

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

export default function MenloParkCampus({ onRendererError, onOpenTextGuide }: { onRendererError: () => void; onOpenTextGuide: () => void }) {
  const [room, setRoom] = useState<MenloRoom>('yard')
  const [records, setRecords] = useState(false)
  const [mapPosition, setMapPosition] = useState<CampusPoint | null>(null)
  const [campaignOpen, setCampaignOpen] = useState(false)
  const [chapterId, setChapterId] = useState(() => nextMenloChapter(useExplorer.getState().menloProgress) ?? 6)
  const [carbonMethod, setCarbonMethod] = useState<CarbonMethod>('staged')
  const [attempted, setAttempted] = useState(false)
  const [brittleFailure, setBrittleFailure] = useState<string | null>(null)
  const [lampConnected, setLampConnected] = useState(false)
  const [dynamoOn, setDynamoOn] = useState(false)
  const [dynamoClicks, setDynamoClicks] = useState(0)
  const [pins, setPins] = useState(false)
  const [exhibit, setExhibit] = useState<MenloProp | null>(null)
  const [failure, setFailure] = useState(0)
  const [watchSet, setWatchSet] = useState(false)
  const basketClicks = useRef(0)
  const spentClicks = useRef(0)
  const matchStrike = useRef(-Infinity)
  const glassHandledAt = useRef(-Infinity)
  const title = useRef<HTMLHeadingElement>(null)
  const focus = useExplorer((s) => s.menloFocus)
  const tour = useExplorer((s) => s.tourStep)
  const photo = useExplorer((s) => s.photoMode)
  const clean = useExplorer((s) => s.cleanUI)
  const build = useExplorer((s) => s.buildActive)
  const powered = useExplorer((s) => s.powered)
  const pumping = useExplorer((s) => s.vacuumRunning)
  const progress = useExplorer((s) => s.menloProgress)
  const octoberPending = useExplorer((s) => s.octoberPending)
  const resumeChapter = nextMenloChapter(progress)
  const nextChapter = nextMenloChapter(progress, chapterId)
  const fittedJob = progress.completed.includes(6)
  const reducedMotion = useReducedMotion() ?? false
  const area = roomArea(room)
  const mapOpen = mapPosition !== null
  const startWalk = useCallback(() => { leaveStation(); setExhibit(null) }, [])
  const walking = useCampusControls<MenloTarget>(START, canWalkTo, startWalk)
  const { controls, walkTo, stopWalking, setMessage } = walking
  const chapter = menloMission(chapterId, carbonMethod)
  const scenario = menloScenario(chapter)
  const job = useCampusJob({
    scenario, ...walking, spotFor: menloWorkSpot, workplace: placeAt, open: chapterId > 1,
    isAvailable: (action) => {
      if (action.index < 0) return true
      if (brittleFailure || !menloChapterUnlocked(progress, chapterId)) return false
      if (progress.unforgiving && handlesGlass(action) && performance.now() - glassHandledAt.current < 1250) {
        const seal = action.effect === 'seal'
        setBrittleFailure(seal ? 'The glass cracked at the tip. The October notebook records two lamps as “Busted by Bohm.”'
          : 'The globe broke during fitting. Batchelor marked a December specimen “Busted in putting in.”')
        return false
      }
      return true
    },
    onActionCompleted: (action) => {
      if (handlesGlass(action) || action.effect === 'pump' || action.effect === 'dry') glassHandledAt.current = performance.now()
    },
    onCompleted: () => {
      if (chapterId === 4 && carbonMethod !== 'staged') return
      if (chapterId === 5) { useExplorer.getState().prepareOctoberTest(); return }
      completeChapter(chapterId)
      if (chapterId === 6) {
        useExplorer.getState().completeMenloLamp()
        unlockAchievement('shift-1879')
      }
    },
  })

  useEffect(() => { title.current?.focus({ preventScroll: true }) }, [focus])

  const visit = useCallback((id: MenloFocus, afterVisit?: () => void) => {
    if (useExplorer.getState().menloFocus === id) {
      afterVisit?.()
      return
    }
    walkTo({ ...INSPECT[id], focus: id, afterVisit })
  }, [walkTo])

  const inspectTestLamp = useCallback((specimen?: 'october' | 'december') => {
    visit('test', () => {
      const state = useExplorer.getState()
      if (specimen) state.loadMenloSpecimen(specimen)
      state.setActiveTool('power')
    })
  }, [visit])

  const changeDynamo = (on: boolean) => {
    setDynamoOn(on)
    const state = useExplorer.getState()
    if (lampConnected && state.menloSpecimen === 'december') state.setPowered(on)
  }

  const connectLamp = () => visit('generator', () => {
    setLampConnected(true)
    setDynamoOn(true)
    const state = useExplorer.getState()
    state.completeMenloLamp()
  })

  const showCampaign = (open: boolean) => {
    if (open) { stopWalking(); setExhibit(null) }
    setCampaignOpen(open)
  }

  const startChapter = (id: number, method: CarbonMethod, reset = false) => {
    if (job.disabled || !menloChapterUnlocked(progress, id)) return
    leaveStation()
    setCampaignOpen(false)
    if (!reset && attempted && id === chapterId && (id !== 4 || carbonMethod === method) && !brittleFailure && (!job.done || octoberPending)) {
      if (!job.guided) job.toggleJob()
      return
    }
    setChapterId(id)
    setCarbonMethod(method)
    setAttempted(true)
    setBrittleFailure(null)
    glassHandledAt.current = -Infinity
    const state = useExplorer.getState()
    state.abandonOctoberTest()
    state.setPowered(false)
    job.resetMission(menloMission(id, method).initial, true, id === 1)
  }

  const arrive = (id: MenloFocus) => {
    const state = useExplorer.getState()
    state.focusMenlo(id)
    if (id === 'vacuum') state.setActiveTool('vacuum')
    if (id === 'filament') state.setActiveTool('power')
    if (id === 'trials') state.setTrialsGameOn(true)
    if (id === 'test' && state.octoberPending) {
      if (state.menloSpecimen !== 'october' || menloNeedsVacuum(state.sealed, state.vacuumLevel)) state.prepareOctoberTest()
      state.setActiveTool('power')
    }
  }

  useEffect(() => {
    const load = () => {
      useExplorer.getState().setPanel(null)
      inspectTestLamp('october')
    }
    window.addEventListener('le:menlo-october', load)
    return () => window.removeEventListener('le:menlo-october', load)
  }, [inspectTestLamp])

  const onRoom = (next: MenloRoom) => {
    setRoom(next)
    if (roomArea(next) !== area) job.setSelected(null)
  }
  const selectBench = (id: StationId) => {
    const nearby = job.available.find((candidate) => SLOTS[candidate.slot].station === id)
    if (nearby && !brittleFailure) job.queue(nearby)
    else if (id === 'test' || id === 'vacuum' || id === 'filament') visit(id)
    else {
      if (!job.guided) job.setSelected(id)
      walkTo(workStand(id))
    }
  }
  const inspectGenerator = () => {
    setDynamoClicks((count) => Math.min(count + 1, 3))
    visit('generator')
  }
  const inspectProp = (id: MenloProp, fromScene = false) => {
    const state = useExplorer.getState()
    if (state.buildActive || state.photoMode || state.tourStep >= 0 || movementBlocked() || job.disabled || campaignOpen || mapOpen || records) return
    const show = () => {
      stopWalking()
      state.selectComponent(null)
      if (state.menloFocus === 'test' || id === 'battery' || id === 'spent' || id === 'watch' || id === 'match' || id === 'galvanometer') state.setActiveTool('none')
      setExhibit(id)
      if (id === 'spent') setFailure(spentClicks.current++ % FAILURE_NOTES.length)
      if (id === 'watch' && useExplorer.getState().menloSpecimen === 'october') setWatchSet(true)
      if (id === 'match' && state.nightMode && !reducedMotion) matchStrike.current = performance.now()
    }
    if (id === 'basket' && fromScene && ++basketClicks.current < 3) return
    if (id === 'battery' || id === 'spent' || id === 'match' || id === 'watch' || id === 'galvanometer') visit('test', show)
    else show()
  }

  useCampusKeys({
    controls,
    blocked: () => records || mapOpen || campaignOpen || movementBlocked() || Boolean(document.querySelector('[role="dialog"][data-state="open"]')),
    beforeMove: () => {
      leaveStation()
      setExhibit(null)
      setMessage('')
    },
    onEscape: () => {
      if (exhibit) { setExhibit(null); return }
      const state = useExplorer.getState()
      if (!state.selectedId && !state.isolatedId) leaveStation()
    },
    onInteract: () => {
      const state = useExplorer.getState()
      if (state.menloFocus || state.tourStep >= 0) { leaveStation(); return }
      const { position } = controls.current
      const current = job.nearbyAction()
      if (current) { job.operate(current); return }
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
  const chapterComplete = job.done && !octoberPending && progress.completed.includes(chapterId) && (chapterId !== 4 || carbonMethod === 'staged')
  const nextChapterButton = chapterComplete && nextChapter !== undefined && (
    <button type="button" className={STATUS_BUTTON} onClick={() => startChapter(nextChapter, 'staged')}>Next · Chapter {nextChapter}</button>
  )
  const chapterActions = <>
    {nextChapterButton}
    {octoberPending && <button type="button" className={STATUS_BUTTON} onClick={() => visit('test')}>Replay the October test</button>}
    {chapterId === 6 && <><button type="button" className={STATUS_BUTTON} onClick={() => inspectTestLamp('december')}>Inspect your lamp</button>
      <button type="button" className={STATUS_BUTTON} onClick={connectLamp}>Connect your lamp to the dynamo</button></>}
    {chapterId === 4 && <button type="button" className={STATUS_BUTTON} onClick={() => startChapter(4, carbonMethod === 'staged' ? 'rapid' : 'staged', true)}>
      {carbonMethod === 'staged' ? 'Compare rapid heating' : 'Try staged heating'}
    </button>}
    <button type="button" className={STATUS_BUTTON} onClick={() => showCampaign(true)}>Choose a chapter</button>
  </>

  return (
    <CampusCanvas place={place} date={date} onRendererError={onRendererError} scene={
      <MenloFloor job={job} scenario={scenario} prototypeEffect={chapter.effect} rapidBake={chapterId === 4 && carbonMethod === 'rapid'} controls={controls} reducedMotion={reducedMotion} room={room}
        blocked={mapOpen || records || campaignOpen} onRoom={onRoom} onVisit={visit} onArrive={arrive} walk={walkTo}
        onBench={selectBench} onTongs={() => job.handleTongs(area)} dynamoOn={dynamoOn} onGenerator={inspectGenerator}
        pins={pins && !clean} onProp={(id) => inspectProp(id, true)} watchSet={watchSet} matchStrike={matchStrike} />
    }>
      <Hud onMap={() => showMap(true)} onReadHistory={() => { stopWalking(); onOpenTextGuide() }} busy={job.disabled} />
      {focus === 'test' && tour < 0 && <>
        <ModeBar onWalk={leaveStation} fittedJob={fittedJob} />
        <Inspector />
      </>}
      {build && !clean && <BuildPanel />}
      {focus && !clean && <StationActions focus={focus} onWalk={leaveStation} openRecords={() => showRecords(true)} />}
      {focus === 'generator' && !clean && tour < 0 && <DynamoCard on={dynamoOn} toggle={() => changeDynamo(!dynamoOn)} lampConnected={lampConnected}
        nickname={dynamoClicks >= 3} showYard={() => walkTo(START)} />}
      {exhibit && !clean && tour < 0 && <MenloPropCard exhibit={exhibit} failure={failure} close={() => setExhibit(null)}
        nextFailure={() => { spentClicks.current = failure + 2; setFailure((failure + 1) % FAILURE_NOTES.length) }} />}
      <PowerPanel onVacuum={() => visit('vacuum')} />
      <VacuumPanel onTestLamp={() => inspectTestLamp()} />
      <HistoryBar /><EdisonTourCard /><FilamentTrialsCard />
      <MenloDialog kind="map" open={mapOpen} onOpenChange={showMap}>
        {mapPosition && <MenloMap room={room} position={mapPosition} navigate={walkTo} focus={visit} onClose={() => showMap(false)} />}
      </MenloDialog>
      <MenloDialog kind="records" open={records} onOpenChange={showRecords}>
        <MenloRecords room={room} scenario={MENLO_SCENARIO} />
      </MenloDialog>
      {campaignOpen && <MenloCampaign open={campaignOpen} onOpenChange={showCampaign} progress={progress} current={chapterId} currentMethod={carbonMethod}
        canResume={attempted && (!job.done || octoberPending)} onStart={startChapter} update={(patch) => {
          useExplorer.getState().updateMenloProgress(patch)
          if (job.guided && !menloChapterUnlocked(useExplorer.getState().menloProgress, chapterId)) job.toggleJob()
        }} />}
      {!(clean || photo || tour >= 0) && <>
        <CampusHeader scenario={job.guided ? scenario : MENLO_SCENARIO} title={focus ? INSPECT_NAMES[focus] : ROOM_NAMES[room]} titleRef={title}
          position="z-30 top-20 has-[details[open]]:z-[45] max-[360px]:top-27 sm:top-19 lg:top-12" compact>
          <button type="button" className={STATUS_BUTTON} disabled={job.disabled} onClick={() => showCampaign(true)}>Campaign</button>
          {!focus && <>
            {job.guided && <button type="button" className={STATUS_BUTTON} disabled={job.disabled} onClick={job.toggleJob}>Explore &amp; practice</button>}
            {!job.guided && !attempted && progress.completed.length > 0 && resumeChapter !== undefined && (
              <button type="button" className={STATUS_BUTTON} disabled={job.disabled} onClick={() => startChapter(resumeChapter, 'staged')}>Continue campaign</button>
            )}
            <button type="button" className={STATUS_BUTTON} onClick={() => showRecords(true)}>Campus records</button>
          </>}
          {!build && UPSTAIRS_BENCHES.some(([id]) => id === focus) && (
            <nav aria-label="Upstairs benches" className="flex flex-wrap gap-1.5">
              {UPSTAIRS_BENCHES.filter(([id]) => id !== focus).map(([id, label]) => (
                <button key={id} type="button" className={STATUS_BUTTON} onClick={() => visit(id)}>{label}</button>
              ))}
            </nav>
          )}
          <MissionTracker available={!job.guided && !build} />
          {focus === 'test' && job.guided && chapterId === 5 && nextChapterButton}
          {focus === 'test' && !build && <>
            <button type="button" className={STATUS_BUTTON} aria-pressed={pins} onClick={() => {
              if (!pins) useExplorer.getState().setActiveTool('none')
              setPins(!pins)
            }}>Part pins</button>
            <details className="relative">
              <summary className={`${STATUS_BUTTON} cursor-pointer`}>Bench objects</summary>
              <div className="absolute z-50 mt-1 flex w-40 flex-col gap-1 rounded bg-[#292219] p-1">
                {(['galvanometer', 'battery', 'spent', 'watch', 'match', 'batteryRack'] as const).map((id) => <button key={id} type="button" className={STATUS_BUTTON}
                  onClick={(event) => { event.currentTarget.closest('details')?.removeAttribute('open'); inspectProp(id) }}>{PROP_NOTES[id].label}</button>)}
              </div>
            </details>
          </>}
          {room === 'glass' && !focus && <button type="button" className={STATUS_BUTTON} onClick={() => inspectProp('glass')}>Glassblowing records</button>}
          {room === 'carbon' && (!focus || focus === 'carbon') && <button type="button" className={STATUS_BUTTON} onClick={() => inspectProp('soot')}>Soot collection jars</button>}
          {focus === 'trials' && <button type="button" className={STATUS_BUTTON} onClick={() => inspectProp('basket')}>Trial basket</button>}
          {(powered || pumping) && <span role="status" className="self-center rounded-md bg-[#292219]/90 px-2 py-1 text-xs text-[#ffe1af]">
            {[powered ? 'Test lamp on' : '', pumping ? 'Pump running' : ''].filter(Boolean).join(' · ')}
          </span>}
        </CampusHeader>
        {!focus && (job.guided && (chapterId > 1 || job.done || brittleFailure)
          ? <MenloChapterHud chapter={chapter} job={job} brittleFailure={brittleFailure} testing={octoberPending}
            carbonMethod={carbonMethod} onBakeMethod={chapterId === 4 && job.shift.index === 1 && !job.carried ? (method) => {
              if (controls.current.busy) return
              stopWalking()
              setCarbonMethod(method)
            } : undefined} onRetry={() => startChapter(chapterId, carbonMethod, true)} completion={chapterActions}>
            <MenloInspectionButtons room={room} onVisit={visit} />
          </MenloChapterHud>
          : <CampusJobHud scenario={scenario} job={job} area={area} workLocation={(id) => ROOM_NAMES[stationRoom(id)]}
            stationHere={(id) => stationRoom(id) === room} onYard={room === 'yard' ? undefined : () => walkTo(START)}>
            <MenloInspectionButtons room={room} onVisit={visit} />
          </CampusJobHud>)}
      </>}
    </CampusCanvas>
  )
}
