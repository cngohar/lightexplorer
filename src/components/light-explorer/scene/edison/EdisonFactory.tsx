'use client'

import { lazy, useEffect, useEffectEvent, useMemo, useRef, useState } from 'react'
import { useReducedMotion } from 'framer-motion'
import { FlaskConical, Footprints } from 'lucide-react'
import { useExplorer } from '@/lib/explorer-store'
import { unlockAchievement } from '@/lib/achievements'
import EraFreeLab, { LangmuirCampusPanels } from '../../ui/EraFreeLab'
import Hud from '../../ui/Hud'
import TungstenBenchControls from '../../ui/tungsten/TungstenBenchControls'
import TungstenModeBar from '../../ui/tungsten/TungstenModeBar'
import CampusCanvas from '../campus/CampusCanvas'
import { CampusHeader, CampusJobHud, JobButton, STATUS_BUTTON } from '../campus/CampusJobHud'
import { nearWork } from '../campus/campus-position'
import { useCampusControls, useCampusKeys } from '../campus/useCampusControls'
import { useCampusJob } from '../campus/useCampusJob'
import { CAMPUS_SCENARIOS } from './campus-scenarios'
import FactoryFloor, { type FactoryTarget } from './FactoryFloor'
import { CampusMap, CampusRecords } from './CampusHud'
import { START, YARD_PATH, areaAt, entrance, type Building, type CampusArea } from './campus-layout'
import { standAt, workSpot } from './campus-work'
import type { StationId } from './factory-work'
import { LANGMUIR_BUILD_VISITS, LANGMUIR_INSPECTIONS, LANGMUIR_STOPS, LANGMUIR_TOUR_VISITS, langmuirStand, type LangmuirInspection } from '../langmuir/langmuir-campus'
import { SCHENECTADY_APPARATUS } from '@/data/langmuir-evidence'
import { TUNGSTEN_BENCHES, TUNGSTEN_BENCH_IDS, currentTungstenBench, tungstenStand, type TungstenBench } from '../tungsten/tungsten-campus'

const TungstenLaboratory = lazy(() => import('../tungsten/TungstenLaboratory'))
const LangmuirLaboratory = lazy(() => import('../langmuir/LangmuirLaboratory'))
const FluorescentLaboratory = lazy(() => import('../fluorescent/FluorescentLaboratory'))
const HalogenLaboratory = lazy(() => import('../halogen/HalogenLaboratory'))

const isOnCampus = () => !useExplorer.getState().entered

export default function CampusGame({ era, onRendererError, onOpenTextGuide }: { era: keyof typeof CAMPUS_SCENARIOS; onRendererError: () => void; onOpenTextGuide: () => void }) {
  const scenario = CAMPUS_SCENARIOS[era]
  const { buildings, stations, upstairs, year, place, date } = scenario
  const [area, setArea] = useState<CampusArea>('yard')
  const [records, setRecords] = useState(false)
  const [mapExpanded, setMapExpanded] = useState(false)
  const [exhibit, setExhibit] = useState<'archive' | 'mazda' | 'winding' | 'gas' | 'plots' | 'life'>()
  const [langmuirStation, setLangmuirStation] = useState<LangmuirInspection>()
  const [depositionStage, setDepositionStage] = useState(0)
  const title = useRef<HTMLHeadingElement>(null)
  const atBench = useExplorer((s) => s.entered)
  const tungsten = era === 'tungsten'
  const langmuir = era === 'langmuir'
  const inspection = useExplorer((s) => tungsten && s.entered ? currentTungstenBench(s) : undefined)
  const langmuirFocus = useExplorer((s) => langmuir && s.entered ? (
    (s.buildActive && LANGMUIR_BUILD_VISITS.at(s.buildStep)) ||
    (s.tourStep >= 0 && LANGMUIR_TOUR_VISITS.at(s.tourStep)) || langmuirStation
  ) : undefined)
  const displayedArea = langmuirFocus ? LANGMUIR_INSPECTIONS[langmuirFocus].room
    : inspection === undefined ? area : TUNGSTEN_BENCHES[inspection].room
  const hideCampusUI = useExplorer((s) => (tungsten || langmuir) && (s.cleanUI || s.photoMode))
  const reducedMotion = useReducedMotion() ?? false
  const freeLabSpot = useMemo(() => standAt('test', -4.31, stations), [stations])
  const walking = useCampusControls<FactoryTarget>(START, isOnCampus)
  const { controls, walkTo, stopWalking, setMessage } = walking
  const walkOnCampus = (target: FactoryTarget) => {
    if (tungsten || langmuir) returnToCampus()
    walkTo(target)
  }
  const spotFor = (action: Parameters<typeof workSpot>[0]) => workSpot(action, stations)
  const job = useCampusJob({
    scenario, ...walking, walkTo: walkOnCampus, spotFor, workplace: areaAt, isAvailable: isOnCampus,
    onCompleted: () => {
      if (era === 'incandescent-era') unlockAchievement('shift-1936')
      if (era === 'fluorescent') unlockAchievement('shift-1938')
      if (era === 'halogen') unlockAchievement('shift-1959')
    },
  })

  useEffect(() => { title.current?.focus({ preventScroll: true }) }, [atBench])

  const onArea = (location: CampusArea) => {
    setArea(location)
    job.setSelected(null)
  }
  const yardPoint = (building: Building) => ({ x: buildings[building].x, z: YARD_PATH + 0.4 })
  const walkToDoor = (building: Building) => walkOnCampus(entrance(building, upstairs))
  const useDoor = (building: Building) => {
    walkOnCampus(areaAt(controls.current.position) === building ? yardPoint(building) : entrance(building, upstairs))
  }
  const returnToYard = displayedArea === 'yard' ? undefined : () => walkOnCampus(yardPoint(displayedArea))
  const requestFreeLab = (bench: TungstenBench = area === 'shop' ? 5 : area === 'glass' ? 4 : 0, onBenchArrival?: () => void) => {
    const state = useExplorer.getState()
    if (state.transitioning || controls.current.busy) return
    const finish = onBenchArrival && (() => {
      state.hideHint()
      onBenchArrival()
    })
    if (state.entered) {
      finish?.()
      return
    }
    walkTo(tungsten ? { ...tungstenStand(bench), freeLab: bench, onBenchArrival: finish } : { ...freeLabSpot, freeLab: true })
  }
  const enterFreeLab = (bench: true | TungstenBench, onBenchArrival?: () => void) => {
    const state = useExplorer.getState()
    if (state.entered || state.transitioning || controls.current.busy) return
    if (tungsten && (records || state.panel || state.cleanUI || state.photoMode || state.achievementsOpen)) return
    stopWalking()
    if (bench !== true) {
      if (bench === 5) setDepositionStage(0)
      state.visitBench(bench)
    }
    state.enterLab()
    onBenchArrival?.()
  }

  const arriveAtLangmuir = (id: LangmuirInspection, onArrival?: () => void) => {
    const state = useExplorer.getState()
    if (state.transitioning || records || exhibit || state.panel || state.cleanUI || state.photoMode || state.achievementsOpen) return
    stopWalking()
    setLangmuirStation(id)
    state.enterLab()
    state.hideHint()
    onArrival?.()
    if (id === 'archive') setExhibit('archive')
  }

  const visitLangmuir = (id: LangmuirInspection, onArrival?: () => void) => {
    const state = useExplorer.getState()
    if (controls.current.busy || state.transitioning || records || exhibit || state.panel || state.photoMode || state.achievementsOpen) return
    if (langmuirFocus === id && !state.buildActive && state.tourStep < 0) {
      if (id === 'archive') setExhibit('archive')
      onArrival?.()
      return
    }
    walkOnCampus({ ...langmuirStand(id), langmuir: id, onBenchArrival: onArrival })
  }

  const throwLangmuirSwitch = () => {
    const toggle = () => {
      const state = useExplorer.getState()
      state.setActiveTool('power')
      state.setPowered(!state.powered)
    }
    if (!useExplorer.getState().buildActive) visitLangmuir('test', toggle)
  }

  const onLangmuirSwitchKey = useEffectEvent(throwLangmuirSwitch)
  useEffect(() => {
    if (!langmuir) return
    const onKey = () => onLangmuirSwitchKey()
    window.addEventListener('le:langmuir-test-switch', onKey)
    return () => window.removeEventListener('le:langmuir-test-switch', onKey)
  }, [langmuir])

  function returnToCampus() {
    const state = useExplorer.getState()
    if (!state.entered || state.transitioning) return
    const bench = tungsten ? currentTungstenBench(state) : undefined
    stopWalking()
    state.setTrialsGameOn(false)
    state.setSinterGameOn(false)
    state.setGasGameOn(false)
    state.setWindingGameOn(false)
    state.setDuctileOpen(false)
    if (!langmuir) state.setPowered(false)
    state.stopVacuum()
    state.setGasValve('closed')
    state.stopBuild()
    if (bench !== undefined) {
      Object.assign(controls.current.position, tungstenStand(bench))
      onArea(TUNGSTEN_BENCHES[bench].room)
    }
    if (langmuirFocus) {
      Object.assign(controls.current.position, langmuirStand(langmuirFocus))
      onArea(LANGMUIR_INSPECTIONS[langmuirFocus].room)
      setLangmuirStation(undefined)
    }
    useExplorer.setState({
      entered: false, intro: false, hintVisible: false, activeTool: 'none', panel: null,
      selectedId: null, isolatedId: null, focusId: null, hoverId: null, tourStep: -1, achievementsOpen: false,
    })
  }

  const selectBench = (id: StationId) => {
    if (job.guided && id === job.station) job.request()
    else {
      walkOnCampus(standAt(id, undefined, stations))
      if (!job.guided) job.setSelected(id)
    }
  }

  useCampusKeys({
    controls,
    blocked: () => {
      const state = useExplorer.getState()
      if (langmuir) return records || Boolean(exhibit || state.panel || state.photoMode || state.cleanUI || state.achievementsOpen)
      if (!tungsten) return state.entered || records
      return records || Boolean(state.panel || state.photoMode || state.cleanUI || state.achievementsOpen ||
        state.buildActive || state.sinterGameOn || state.ductileOpen || state.tourStep >= 0)
    },
    beforeMove: () => {
      if (tungsten || langmuir) returnToCampus()
      setMessage('')
    },
    onEscape: () => {
      const state = useExplorer.getState()
      if (langmuir && !state.selectedId && !state.isolatedId) returnToCampus()
    },
    onInteract: () => {
      if ((tungsten || langmuir) && !isOnCampus()) { returnToCampus(); return }
      const { position } = controls.current
      const current = job.currentAction()
      if (current && nearWork(position, spotFor(current), 0.87)) { job.operate(current); return }
      if (langmuir) {
        const station = LANGMUIR_STOPS.find((id) => nearWork(position, langmuirStand(id), 0.87))
        if (station) arriveAtLangmuir(station)
        else job.workNearby(areaAt(position))
        return
      }
      const bench = tungsten ? TUNGSTEN_BENCH_IDS.find((id) => nearWork(position, tungstenStand(id), 0.87)) : undefined
      if (bench !== undefined) enterFreeLab(bench)
      else if (!tungsten && nearWork(position, freeLabSpot, 0.87)) enterFreeLab(true)
      else job.workNearby(areaAt(position))
    },
  })

  const showRecords = (open: boolean) => {
    if (open) stopWalking()
    setRecords(open)
  }

  const exhibitClaims = exhibit === 'mazda' ? [SCHENECTADY_APPARATUS[3]]
    : exhibit === 'gas' ? [SCHENECTADY_APPARATUS[1]]
    : exhibit === 'winding' ? [SCHENECTADY_APPARATUS[0]] : [SCHENECTADY_APPARATUS[2]]

  return (
    <CampusCanvas place={place} date={date} onRendererError={onRendererError} atBench={atBench && !tungsten && !langmuir} scene={
      <>
        {atBench && !langmuir && (era === 'tungsten' ? <TungstenLaboratory bench={inspection ?? 0} /> : era === 'fluorescent'
          ? <FluorescentLaboratory /> : era === 'halogen' ? <HalogenLaboratory /> : <LangmuirLaboratory incandescent={era === 'incandescent-era'} />)}
        <FactoryFloor scenario={scenario} job={job} area={area} controls={controls} reducedMotion={reducedMotion} atBench={atBench} inspection={inspection} depositionStage={depositionStage}
          langmuirFocus={langmuirFocus} onLangmuirArrival={arriveAtLangmuir} onLangmuirVisit={visitLangmuir} onLangmuirPower={throwLangmuirSwitch}
          onBench={selectBench} onDoor={useDoor} onArea={onArea} onRecords={() => showRecords(true)} onRequestFreeLab={requestFreeLab} onEnterFreeLab={enterFreeLab} />
      </>
    }>
      <Hud
        location={`${year} · ${place}`}
        onMap={atBench && !tungsten && !langmuir ? undefined : () => setMapExpanded((expanded) => !expanded)}
        onReadHistory={() => {
          stopWalking()
          if (langmuir || (!atBench && !tungsten)) showRecords(true)
          else useExplorer.getState().setPanel('notebook')
        }}
        historyLabel={langmuir || (!atBench && !tungsten) ? 'Campus records' : 'Historical notebook'}
        onOpenTextGuide={() => { stopWalking(); onOpenTextGuide() }}
        gasStatusLabel={langmuir ? 'N₂ filled' : atBench && era === 'incandescent-era' ? 'Argon-rich fill' : undefined}
        back={atBench && !tungsten && !langmuir ? { label: 'Back to campus', onClick: returnToCampus } : undefined}
        busy={job.disabled}
        showTour={false}
        allowPhotoBeforeEntry={langmuir}
      />
      {(tungsten || langmuir || !atBench) && !hideCampusUI && (
        <CampusHeader scenario={scenario} title={langmuirFocus ? LANGMUIR_INSPECTIONS[langmuirFocus].label : displayedArea === 'yard' ? scenario.yard : buildings[displayedArea].name}
          titleRef={title} compact={tungsten || langmuir} position={tungsten || langmuir ? 'top-20 z-[45] max-[360px]:top-27' : 'top-20 max-[360px]:top-27'}
          map={<CampusMap scenario={scenario} controls={controls} area={displayedArea} next={job.station ?? undefined}
            inspections={langmuir ? LANGMUIR_STOPS.map((id) => ({ label: LANGMUIR_INSPECTIONS[id].label, point: langmuirStand(id), visit: () => visitLangmuir(id) })) : undefined}
            benchPosition={langmuirFocus ? langmuirStand(langmuirFocus) : inspection === undefined ? undefined : tungstenStand(inspection)} onDoor={walkToDoor}
            onExit={() => returnToYard?.()} onRecords={() => showRecords(true)} onBench={selectBench}
            expanded={mapExpanded} onExpandedChange={setMapExpanded} />}>
          {(!langmuir || atBench) && <button type="button" className={STATUS_BUTTON} disabled={job.disabled}
            onClick={() => atBench ? returnToCampus() : requestFreeLab()}>
            {atBench ? <Footprints className="size-4 shrink-0" aria-hidden="true" /> : <FlaskConical className="size-4 shrink-0" aria-hidden="true" />}
            {atBench ? 'Walk' : !tungsten ? 'Free Lab' : area === 'shop' ? '1904 Patent Bench' : 'Inspect bench'}
          </button>}
          {tungsten && area === 'yard' && !atBench && <button type="button" className={STATUS_BUTTON} disabled={job.disabled} onClick={() => requestFreeLab(5)}>
            1904 Patent Bench
          </button>}
          <JobButton year={year} job={job} label={tungsten ? 'Build a paste-filament lamp' : langmuir ? 'Build a prototype lamp' : undefined}
            inspecting={atBench} onClick={tungsten || langmuir ? () => {
              returnToCampus()
              if (!atBench || !job.guided) job.toggleJob()
            } : undefined} />
          {langmuir && langmuirFocus && langmuirFocus !== 'test' && <button type="button" className={STATUS_BUTTON}
            onClick={() => setExhibit(langmuirFocus)}>{langmuirFocus === 'archive' ? 'Read archive' : 'Exhibit notes'}</button>}
        </CampusHeader>
      )}
      {tungsten && !hideCampusUI && <TungstenModeBar onBench={requestFreeLab} disabled={job.disabled} />}
      {langmuir && <LangmuirCampusPanels focus={langmuirFocus} onVisit={visitLangmuir} disabled={job.disabled} />}
      {!atBench && !hideCampusUI && <CampusJobHud scenario={scenario} job={job} area={area} onYard={returnToYard}
        workLocation={(id) => buildings[stations[id].building].name}>
        {langmuir && LANGMUIR_STOPS.filter((id) => LANGMUIR_INSPECTIONS[id].room === area).map((id) =>
          <button key={id} type="button" className={STATUS_BUTTON} disabled={job.disabled} onClick={() => visitLangmuir(id)}>{LANGMUIR_INSPECTIONS[id].label}</button>)}
      </CampusJobHud>}
      {atBench && era !== 'langmuir' && (era === 'tungsten' ? !hideCampusUI && (
        <TungstenBenchControls depositionStage={depositionStage} onDepositionStage={setDepositionStage} />
      ) : <>
        <h1 ref={title} tabIndex={-1} className="sr-only">Free Lab · {buildings.lab.name}</h1>
        <EraFreeLab era={era} />
      </>)}
      {(tungsten || langmuir || !atBench) && <CampusRecords scenario={scenario} open={records || Boolean(exhibit)} onOpenChange={(open) => {
        if (!open) setExhibit(undefined)
        showRecords(open)
      }} archive={exhibit === 'archive'} exhibit={exhibit && exhibit !== 'archive' ? exhibitClaims : undefined} />}
    </CampusCanvas>
  )
}
