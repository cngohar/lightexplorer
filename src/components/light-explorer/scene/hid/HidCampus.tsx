'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useReducedMotion } from 'framer-motion'
import { BookOpen, Footprints } from 'lucide-react'
import { unlockAchievement } from '@/lib/achievements'
import { recordLabMilestone } from '@/lib/lab-milestones'
import { hasOpenDialog } from '@/components/ui/dialog'
import type { HidLamp, HidPart } from '@/data/hid-era'
import { leAudio } from '@/lib/explorer-audio'
import { useExplorer } from '@/lib/explorer-store'
import Hud from '../../ui/Hud'
import CampusCanvas from '../campus/CampusCanvas'
import { CampusHeader, CampusJobHud, STATUS_BUTTON } from '../campus/CampusJobHud'
import { nearWork, type CampusPoint } from '../campus/campus-position'
import { useCampusControls, useCampusKeys } from '../campus/useCampusControls'
import { useCampusJob } from '../campus/useCampusJob'
import { SLOTS } from '../edison/factory-work'
import HidFloor, { type HidTarget } from './HidFloor'
import { HidBuildChoices, HidDialog, HidHelp, HidMap, HidNotebook, HidRecords, HidStationPanel, HidTourCard, type HidOverlay, type HidInstrument } from './HidHud'
import { HID_TOUR } from './hid-evidence'
import {
  FOCUS_IDS, HID_BENCHES, HID_BUILDINGS, HID_FOCUSES, HID_START, canWalkHid, hidDoor, hidRoomAt, hidWorkSpot,
  type HidBench, type HidFocus, type HidRoom,
} from './hid-layout'
import { hidScenario } from './hid-scenario'
import { advanceHid, coldHid, HID_FIRING_MS, HID_OUTAGES, hidDetectorDetent, hidNeedsTick, hidStage, setHidPower, startHidTrial } from './hid-simulation'
import { useHidLab } from './useHidLab'

const TOUR = { label: 'Guided tour of Nela Park', length: HID_TOUR.length }

function movementBlocked() {
  const { photoMode, tourStep, panel, achievementsOpen, transitioning } = useExplorer.getState()
  return photoMode || tourStep >= 0 || Boolean(panel) || achievementsOpen || transitioning
}

const canWalkTo = (point: HidTarget) => !movementBlocked() && canWalkHid(point)

export default function HidCampus({ onRendererError, onOpenTextGuide }: { onRendererError: () => void; onOpenTextGuide: () => void }) {
  const [room, setRoom] = useState<HidRoom>('yard')
  const [focus, setFocus] = useState<HidFocus | null>(null)
  const [overlay, setOverlay] = useState<Exclude<HidOverlay, 'help'> | null>(null)
  const [mapPosition, setMapPosition] = useState<CampusPoint>(HID_START)
  const [chronology, setChronology] = useState(false)
  const [buildLamp, setBuildLamp] = useState<HidLamp>('mh')
  const [run, setRun] = useState(() => coldHid('mh'))
  const [selected, setSelected] = useState<HidPart>()
  const [cutaway, setCutaway] = useState(false)
  const [sintered, setSintered] = useState(false)
  const [backlight, setBacklight] = useState(true)
  const [firingStarted, setFiringStarted] = useState<number | null>(null)
  const [instrument, setInstrument] = useState<HidInstrument>('photometer')
  const [distance, setDistance] = useState(1)
  const rail = useRef(1)
  const [outage, setOutage] = useState<(typeof HID_OUTAGES)[number]>(HID_OUTAGES[0])
  const [aim, setAim] = useState(0)
  const heading = useRef<HTMLHeadingElement>(null)
  const panel = useExplorer((s) => s.panel)
  const clean = useExplorer((s) => s.cleanUI)
  const photo = useExplorer((s) => s.photoMode)
  const tour = useExplorer((s) => s.tourStep)
  const achievements = useExplorer((s) => s.achievementsOpen)
  const transitioning = useExplorer((s) => s.transitioning)
  const lab = useHidLab(transitioning)
  const fault = lab.diagnostic.fault
  const reducedMotion = useReducedMotion() ?? false
  const scenario = useMemo(() => hidScenario(buildLamp), [buildLamp])
  const leave = useCallback(() => { setFocus(null); setSelected(undefined) }, [])
  const walking = useCampusControls<HidTarget>(HID_START, canWalkTo, leave)
  const { controls, walkTo, stopWalking, setMessage } = walking
  const dialog = panel === 'help' ? 'help' : overlay
  const walk = useCallback((point: CampusPoint) => { if (!dialog) walkTo(point) }, [dialog, walkTo])
  const job = useCampusJob({ scenario, ...walking, spotFor: hidWorkSpot, workplace: hidRoomAt,
    onActionCompleted: (action) => {
      if (action.verb === 'place' && action.slot === 'hidTestHolder') setRun(coldHid(buildLamp))
    },
    onCompleted: () => {
      unlockAchievement('shift-1962')
      setRun(setHidPower(coldHid(buildLamp), true))
    },
  })

  const trialActive = run.trial?.restart === null
  const ticking = !transitioning && hidNeedsTick(run)
  useEffect(() => {
    if (!ticking) return
    let last = performance.now()
    const interval = window.setInterval(() => {
      const now = performance.now()
      const elapsed = (now - last) / 1000
      last = now
      setRun((current) => advanceHid(current, elapsed))
    }, 110)
    return () => window.clearInterval(interval)
  }, [ticking])

  useEffect(() => {
    if (firingStarted === null) return
    const timeout = window.setTimeout(() => {
      setFiringStarted(null)
      setSintered(true)
      recordLabMilestone('alumina-1958')
    }, HID_FIRING_MS)
    return () => window.clearTimeout(timeout)
  }, [firingStarted])

  useEffect(() => { if (focus) heading.current?.focus({ preventScroll: true }) }, [focus])
  useEffect(() => { if (tour >= 0 || photo || panel) stopWalking() }, [panel, photo, stopWalking, tour])

  const togglePower = useCallback(() => {
    if (trialActive) return
    leAudio.switchClick(!run.power)
    setRun((current) => setHidPower(current, !current.power))
  }, [run.power, trialActive])
  const stationPower = focus === 'test' ? togglePower
    : focus === 'compare' ? lab.comparison.onPower
    : focus === 'endurance' && fault ? lab.diagnostic.onPower : undefined

  useEffect(() => {
    const powerKey = (event: KeyboardEvent) => {
      if (event.defaultPrevented || hasOpenDialog()) return
      const target = event.target instanceof HTMLElement ? event.target : null
      if (event.key === 'Escape' && focus && !overlay && !movementBlocked() && target?.matches('input[type="range"]')) {
        event.preventDefault()
        leave()
        return
      }
      if (!stationPower) return
      if (event.key !== ' ' || event.repeat || event.ctrlKey || event.metaKey || event.altKey || overlay || movementBlocked()) return
      if (target?.closest('button, a, input, textarea, summary, [contenteditable]')) return
      event.preventDefault()
      stationPower()
    }
    window.addEventListener('keydown', powerKey)
    return () => window.removeEventListener('keydown', powerKey)
  }, [focus, leave, overlay, stationPower])

  const visit = (id: HidFocus) => {
    if (id === focus || job.disabled) return
    walkTo({ ...HID_FOCUSES[id].stand, focus: id })
  }

  const arrive = (target: HidTarget) => {
    if (target.action) job.operate(target.action)
    else if (target.focus) setFocus(target.focus)
  }

  const onBench = (bench: HidBench) => {
    if (overlay || movementBlocked()) return
    const task = job.available.find((action) => SLOTS[action.slot].station === bench)
    if (task) job.queue(task)
    else if (bench !== 'stores') visit(bench)
    else walkTo({ x: HID_BENCHES.stores.x + 1.4, z: HID_BENCHES.stores.z })
  }

  const area = room === 'engineering' ? 'shop' : room === 'laboratory' ? 'lab' : 'yard'
  useCampusKeys({ controls,
    blocked: () => Boolean(overlay) || movementBlocked(),
    beforeMove: () => { leave(); setMessage('') },
    onEscape: leave,
    onInteract: () => {
      if (focus) { leave(); return }
      const action = job.nearbyAction()
      if (action) { job.operate(action); return }
      const nearby = FOCUS_IDS.find((id) => nearWork(controls.current.position, HID_FOCUSES[id].stand, 0.9))
      if (nearby) {
        stopWalking()
        setFocus(nearby)
      } else if (job.guided) job.workNearby(area)
      else setMessage('Walk to a work spot or choose a station on the map.')
    },
  })

  const open = (next: Exclude<HidOverlay, 'help'>) => {
    stopWalking()
    if (next === 'map') setMapPosition({ ...controls.current.position })
    setOverlay(next)
  }
  const records = (showChronology = false) => { setChronology(showChronology); open('records') }
  const close = () => {
    if (panel === 'help') useExplorer.getState().setPanel(null)
    setOverlay(null)
  }
  const navigate = (destination: HidTarget) => {
    close()
    if (tour >= 0) useExplorer.getState().endTour()
    walkTo(destination)
  }
  const build = (lamp: HidLamp) => {
    if (job.disabled) return
    close()
    leave()
    setBuildLamp(lamp)
    job.resetMission(hidScenario(lamp).initial, true, true)
  }
  const resume = () => { close(); leave(); job.toggleJob() }
  const choosePart = (part: HidPart) => {
    setInstrument('parts')
    setSelected(part)
    if (part !== 'gear') setCutaway(part !== 'jacket')
  }
  const chooseLamp = (lamp: HidLamp) => {
    if (run.power || run.trial?.restart === null || run.lamp === lamp) return
    setRun(coldHid(lamp))
    setSelected(undefined)
  }
  const moveDetector = (next: number) => {
    const detent = hidDetectorDetent(next)
    if (detent === rail.current) return
    rail.current = detent
    leAudio.buildTick()
    setDistance(detent)
  }
  const toggleCutaway = () => {
    leAudio.buildTick()
    setSelected(undefined)
    setCutaway(!cutaway)
  }
  const interrupt = () => {
    leAudio.switchClick(false)
    setRun((current) => startHidTrial(current, outage))
  }
  const cancelTrial = () => {
    leAudio.switchClick(false)
    setRun((current) => setHidPower(current, false))
  }
  const fireCeramic = () => {
    leAudio.switchClick(true)
    setSintered(false)
    setFiringStarted(performance.now())
  }

  const stop = HID_TOUR[tour]
  const framing = stop?.focus ?? focus
  const title = framing ? HID_FOCUSES[framing].name : room === 'yard' ? 'Nela Park Quadrangle' : HID_BUILDINGS[room].name
  const sceneRun = transitioning ? coldHid(run.lamp) : run
  const destinations = FOCUS_IDS.filter((id) => HID_FOCUSES[id].room === room)
  return <CampusCanvas place={scenario.place} date={scenario.date} onRendererError={onRendererError} scene={
    <HidFloor controls={controls} scenario={scenario} job={job} buildLamp={buildLamp} room={room} focus={focus} framing={framing}
      blocked={Boolean(dialog || stop || panel || achievements || transitioning)} reducedMotion={reducedMotion} run={sceneRun}
      selected={instrument === 'parts' ? selected : undefined} cutaway={cutaway}
      sintered={sintered} backlight={backlight} firingStarted={firingStarted} distance={distance} aim={aim}
      comparison={lab.comparison} assembly={lab.assembly}
      fault={fault && { state: fault, onPower: lab.diagnostic.onPower, onCheck: lab.diagnostic.onCheck }}
      walk={walk} visit={visit} onBench={onBench} onRoom={setRoom} onArrive={arrive} selectPart={choosePart}
      onPower={togglePower} onDetector={(value) => { moveDetector(value); setInstrument('photometer') }} />
  }>
    <Hud location="1962–1965 · Nela Park" tour={TOUR} onMap={() => open('map')} busy={job.disabled}
      onReadHistory={() => { stopWalking(); onOpenTextGuide() }} />
    {!clean && !photo && <>
      <CampusHeader scenario={scenario} title={title} titleRef={heading} position="z-30 top-20 sm:top-15 lg:top-12" compact>
        {!stop && <>
          {focus && <button type="button" className={STATUS_BUTTON} onClick={leave}><Footprints className="size-4" aria-hidden="true" /> Walk campus</button>}
          <button type="button" className={STATUS_BUTTON} onClick={() => records()}><BookOpen className="size-4" aria-hidden="true" /> Campus Records</button>
          {!focus && <button type="button" className={STATUS_BUTTON} disabled={job.disabled} onClick={job.guided ? job.toggleJob : () => open('build')}>
            {job.guided ? 'Pause lamp job' : 'Build a lamp'}
          </button>}
        </>}
        {(run.power || run.trial?.restart === null) && !focus && <span role="status" className="self-center rounded-md bg-[#292219]/90 px-2 py-1 text-xs text-[#ffe1af]">Test circuit · {hidStage(run)}</span>}
      </CampusHeader>
      {stop ? <HidTourCard index={tour} step={useExplorer.getState().stepTour} close={useExplorer.getState().endTour} />
        : focus ? <HidStationPanel focus={focus} run={run} selected={selected} cutaway={cutaway} sintered={sintered}
          backlight={backlight} firing={firingStarted !== null} instrument={instrument} distance={distance} outage={outage} aim={aim}
          lab={lab} openNotebook={() => open('notebook')}
          onLamp={chooseLamp} onPower={togglePower} onInterrupt={interrupt} onCancelTrial={cancelTrial} onPart={choosePart}
          onCutaway={toggleCutaway} onSinter={setSintered}
          onBacklight={() => { leAudio.switchClick(!backlight); setBacklight(!backlight) }} onFire={fireCeramic}
          onInstrument={setInstrument} onDetector={moveDetector} onOutage={setOutage} onAim={setAim}
          onRecords={records} onVisit={visit} onBuild={() => open('build')} />
        : <CampusJobHud scenario={scenario} job={job} area={area} workLocation={(id) => HID_BUILDINGS[HID_BENCHES[id as HidBench].room].name}
          onYard={room === 'yard' ? undefined : () => walkTo(HID_START)}>
          {destinations.map((id) => <button type="button" key={id} className={STATUS_BUTTON} onClick={() => visit(id)}>{HID_FOCUSES[id].name}</button>)}
        </CampusJobHud>}
    </>}
    <HidDialog kind={dialog} onClose={close}>
      {dialog === 'map' && <HidMap position={mapPosition} visit={(id) => navigate({ ...HID_FOCUSES[id].stand, focus: id })}
        enter={(id) => navigate(hidDoor(id))} visitQuad={() => navigate(HID_START)} />}
      {dialog === 'records' && <HidRecords room={framing ? HID_FOCUSES[framing].room : room} chronology={chronology} />}
      {dialog === 'notebook' && <HidNotebook entries={lab.comparison.notebook} />}
      {dialog === 'help' && <HidHelp />}
      {dialog === 'build' && <HidBuildChoices onStart={build} onResume={!job.guided && !job.intro ? resume : undefined} />}
    </HidDialog>
  </CampusCanvas>
}
