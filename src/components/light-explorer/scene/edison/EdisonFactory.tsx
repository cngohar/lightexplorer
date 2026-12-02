'use client'

import { lazy, useEffect, useMemo, useRef, useState } from 'react'
import { useReducedMotion } from 'framer-motion'
import { ArrowLeft, FlaskConical } from 'lucide-react'
import { useExplorer } from '@/lib/explorer-store'
import { unlockAchievement } from '@/lib/achievements'
import EraFreeLab from '../../ui/EraFreeLab'
import CampusCanvas from '../campus/CampusCanvas'
import { CampusHeader, CampusJobHud, JobButton, STATUS_BUTTON } from '../campus/CampusJobHud'
import { nearWork } from '../campus/campus-position'
import { useCampusControls, useCampusKeys } from '../campus/useCampusControls'
import { useCampusJob } from '../campus/useCampusJob'
import { CAMPUS_SCENARIOS } from './campus-scenarios'
import FactoryFloor, { type FactoryTarget } from './FactoryFloor'
import { CampusMap, CampusRecords } from './CampusHud'
import { START, YARD_PATH, areaAt, entrance, indoorPoint, type Building, type CampusArea } from './campus-layout'
import { ARCHIVE_SPOT } from '../schenectady/schenectady-layout'
import { standAt, workSpot } from './campus-work'
import type { StationId } from './factory-work'

const TungstenLaboratory = lazy(() => import('../tungsten/TungstenLaboratory'))
const LangmuirLaboratory = lazy(() => import('../langmuir/LangmuirLaboratory'))
const FluorescentLaboratory = lazy(() => import('../fluorescent/FluorescentLaboratory'))
const HalogenLaboratory = lazy(() => import('../halogen/HalogenLaboratory'))

const isOnCampus = () => !useExplorer.getState().entered

export default function CampusGame({ era, onRendererError }: { era: keyof typeof CAMPUS_SCENARIOS; onRendererError: () => void }) {
  const scenario = CAMPUS_SCENARIOS[era]
  const { buildings, stations, upstairs, year, place, date } = scenario
  const [area, setArea] = useState<CampusArea>('yard')
  const [records, setRecords] = useState(false)
  const [recordsSection, setRecordsSection] = useState<'archive' | undefined>()
  const title = useRef<HTMLHeadingElement>(null)
  const atBench = useExplorer((s) => s.entered)
  const transitioning = useExplorer((s) => s.transitioning)
  const reducedMotion = useReducedMotion() ?? false
  const freeLabSpot = useMemo(() => standAt('test', -4.31, stations), [stations])
  const walking = useCampusControls<FactoryTarget>(START, isOnCampus)
  const { controls, walkTo, stopWalking, setMessage } = walking
  const spotFor = (action: Parameters<typeof workSpot>[0]) => workSpot(action, stations)
  const job = useCampusJob({
    scenario, ...walking, spotFor, workplace: areaAt, isAvailable: isOnCampus,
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
  const walkToDoor = (building: Building) => walkTo(entrance(building, upstairs))
  const useDoor = (building: Building) => {
    walkTo(areaAt(controls.current.position) === building ? yardPoint(building) : entrance(building, upstairs))
  }
  const returnToYard = area === 'yard' ? undefined : () => walkTo(yardPoint(area))
  const requestFreeLab = () => walkTo({ ...freeLabSpot, freeLab: true })
  // 1913 Archive Corner: walk up to the exhibit wall in the lab, then open the archive section.
  // indoorPoint takes campus (world) coordinates and clamps them into the lab aisle
  const archiveSpot = useMemo(() => era === 'langmuir'
    ? indoorPoint('lab', buildings.lab.x + ARCHIVE_SPOT.x, buildings.lab.z + ARCHIVE_SPOT.z, upstairs) : null, [era, upstairs, buildings])
  const requestArchive = () => { if (archiveSpot) walkTo({ ...archiveSpot, archive: true }) }
  const openArchive = () => { setRecordsSection('archive'); showRecords(true) }
  const enterFreeLab = () => {
    const state = useExplorer.getState()
    if (state.entered || state.transitioning || controls.current.busy) return
    stopWalking()
    state.enterLab()
  }

  const returnToCampus = () => {
    const state = useExplorer.getState()
    if (state.transitioning) return
    state.setTrialsGameOn(false)
    state.setSinterGameOn(false)
    state.setGasGameOn(false)
    state.setWindingGameOn(false)
    state.setDuctileOpen(false)
    state.setPowered(false)
    state.stopVacuum()
    state.setGasValve('closed')
    state.stopBuild()
    useExplorer.setState({
      entered: false, intro: false, hintVisible: false, activeTool: 'none', panel: null,
      selectedId: null, isolatedId: null, focusId: null, hoverId: null, tourStep: -1, achievementsOpen: false,
    })
  }

  const selectBench = (id: StationId) => {
    if (job.guided && id === job.station) job.request()
    else {
      if (!job.guided) job.setSelected(id)
      walkTo(standAt(id, undefined, stations))
    }
  }

  useCampusKeys({
    controls,
    blocked: () => !isOnCampus() || records,
    beforeMove: () => setMessage(''),
    onInteract: () => {
      const { position } = controls.current
      const current = job.currentAction()
      if (nearWork(position, freeLabSpot, 0.87) && (!current || !nearWork(position, spotFor(current), 0.87))) enterFreeLab()
      else job.workNearby(areaAt(position))
    },
  })

  const showRecords = (open: boolean) => {
    if (open) stopWalking()
    setRecords(open)
    if (!open) setRecordsSection(undefined)
  }

  return (
    <CampusCanvas place={place} date={date} onRendererError={onRendererError} atBench={atBench} scene={
      <>
        {atBench && (era === 'tungsten' ? <TungstenLaboratory /> : era === 'fluorescent'
          ? <FluorescentLaboratory /> : era === 'halogen' ? <HalogenLaboratory /> : <LangmuirLaboratory incandescent={era === 'incandescent-era'} />)}
        <FactoryFloor scenario={scenario} job={job} area={area} controls={controls} reducedMotion={reducedMotion} atBench={atBench}
          onBench={selectBench} onDoor={useDoor} onArea={onArea} onRequestFreeLab={requestFreeLab} onEnterFreeLab={enterFreeLab}
          onRequestArchive={requestArchive} onOpenArchive={openArchive} />
      </>
    }>
      {atBench ? <>
        <h1 ref={title} tabIndex={-1} className="sr-only">Free Lab · {buildings.lab.name}</h1>
        <EraFreeLab era={era} onReturnToCampus={returnToCampus} />
      </> : <>
        <CampusHeader scenario={scenario} title={area === 'yard' ? scenario.yard : buildings[area].name} titleRef={title} position="top-0"
          map={<CampusMap scenario={scenario} controls={controls} area={area} next={job.station ?? undefined} onDoor={walkToDoor}
            onExit={() => returnToYard?.()} onRecords={() => showRecords(true)} onBench={selectBench} />}>
          <button type="button" className={STATUS_BUTTON} disabled={transitioning} onClick={() => useExplorer.getState().returnToGateway()}>
            <ArrowLeft className="size-4 shrink-0" aria-hidden="true" /> Timeline
          </button>
          <button type="button" className={STATUS_BUTTON} disabled={job.disabled} onClick={requestFreeLab}>
            <FlaskConical className="size-4 shrink-0" aria-hidden="true" /> Free Lab
          </button>
          <JobButton year={year} job={job} />
        </CampusHeader>
        <CampusJobHud scenario={scenario} job={job} area={area} onYard={returnToYard}
          workLocation={(id) => buildings[stations[id].building].name} />
        <CampusRecords scenario={scenario} open={records} onOpenChange={showRecords} section={recordsSection} />
      </>}
    </CampusCanvas>
  )
}
