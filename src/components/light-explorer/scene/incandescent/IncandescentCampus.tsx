'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useReducedMotion } from 'framer-motion'
import { BookOpen, Footprints } from 'lucide-react'
import { hasOpenDialog } from '@/components/ui/dialog'
import { unlockAchievement } from '@/lib/achievements'
import { recordLabMilestone } from '@/lib/lab-milestones'
import { type IncandescentPart } from '@/data/incandescent-era'
import { leAudio } from '@/lib/explorer-audio'
import { useExplorer } from '@/lib/explorer-store'
import Hud from '../../ui/Hud'
import CampusCanvas from '../campus/CampusCanvas'
import { CampusHeader, CampusJobHud, STATUS_BUTTON } from '../campus/CampusJobHud'
import { nearWork, type CampusPoint } from '../campus/campus-position'
import { useCampusControls, useCampusKeys } from '../campus/useCampusControls'
import { useCampusJob } from '../campus/useCampusJob'
import { SLOTS } from '../edison/factory-work'
import IncandescentFloor, { type IncTarget } from './IncandescentFloor'
import {
  IncandescentDialog,
  IncandescentHelp,
  IncandescentMap,
  IncandescentRecords,
  IncandescentStationPanel,
  IncandescentTourCard,
  type IncOverlay,
} from './IncandescentHud'
import { INC_TOUR } from './incandescent-evidence'
import {
  canWalkInc,
  FOCUS_IDS,
  INC_BENCHES,
  INC_BUILDINGS,
  INC_FOCUSES,
  INC_START,
  incDoor,
  incRoomAt,
  incWorkSpot,
  type IncBench,
  type IncFocus,
  type IncRoom,
} from './incandescent-layout'
import { incandescentScenario } from './incandescent-scenario'
import {
  advanceIncandescent,
  coldIncandescent,
  incandescentNeedsTick,
  setIncandescentPower,
  type IncCoilKind,
} from './incandescent-simulation'

const TOUR = { label: 'Guided tour of Lamp Works', length: INC_TOUR.length }

function movementBlocked() {
  const { photoMode, tourStep, panel, achievementsOpen, transitioning } = useExplorer.getState()
  return photoMode || tourStep >= 0 || Boolean(panel) || achievementsOpen || transitioning
}

const canWalkTo = (point: IncTarget) => !movementBlocked() && canWalkInc(point)

export default function IncandescentCampus({
  onRendererError,
  onOpenTextGuide,
}: {
  onRendererError: () => void
  onOpenTextGuide: () => void
}) {
  const [room, setRoom] = useState<IncRoom>('yard')
  const [focus, setFocus] = useState<IncFocus | null>(null)
  const [overlay, setOverlay] = useState<Exclude<IncOverlay, 'help'> | null>(null)
  const [mapPosition, setMapPosition] = useState<CampusPoint>(INC_START)
  const [chronology, setChronology] = useState(false)
  const [run, setRun] = useState(() => coldIncandescent())
  const [selected, setSelected] = useState<IncandescentPart>()
  const [cutaway, setCutaway] = useState(false)
  const [readings, setReadings] = useState<Partial<Record<IncCoilKind, number>>>({})
  const heading = useRef<HTMLHeadingElement>(null)

  const panel = useExplorer((s) => s.panel)
  const clean = useExplorer((s) => s.cleanUI)
  const photo = useExplorer((s) => s.photoMode)
  const tour = useExplorer((s) => s.tourStep)
  const achievements = useExplorer((s) => s.achievementsOpen)
  const transitioning = useExplorer((s) => s.transitioning)
  const reducedMotion = useReducedMotion() ?? false

  const scenario = useMemo(() => incandescentScenario(), [])
  const leave = useCallback(() => {
    setFocus(null)
    setSelected(undefined)
  }, [])
  const walking = useCampusControls<IncTarget>(INC_START, canWalkTo, leave)
  const { controls, walkTo, stopWalking, setMessage } = walking
  const dialog = panel === 'help' ? 'help' : overlay
  const walk = useCallback(
    (point: CampusPoint) => {
      if (!dialog) walkTo(point)
    },
    [dialog, walkTo],
  )

  const job = useCampusJob({
    scenario,
    ...walking,
    spotFor: incWorkSpot,
    workplace: incRoomAt,
    onActionCompleted: (action) => {
      if (action.slot === 'incWinderJig' && action.effect === 'wind') recordLabMilestone('pacz-1917')
      if (action.slot === 'incFrostJig' && action.effect === 'coat') recordLabMilestone('inside-frost-1925')
      if (action.slot === 'incStemJig' && action.effect === 'press') {
        recordLabMilestone('dumet-1912')
        recordLabMilestone('tipless-1922')
      }
      if (action.verb === 'place' && action.slot === 'incTestHolder') setRun((current) => coldIncandescent('double-coil', current.watts))
    },
    onCompleted: () => {
      unlockAchievement('shift-1936')
      setRun((current) => setIncandescentPower(coldIncandescent('double-coil', current.watts), true))
    },
  })

  const ticking = !transitioning && incandescentNeedsTick(run)
  useEffect(() => {
    if (!ticking) return
    let last = performance.now()
    const interval = window.setInterval(() => {
      const now = performance.now()
      const elapsed = (now - last) / 1000
      last = now
      setRun((current) => advanceIncandescent(current, elapsed))
    }, 90)
    return () => window.clearInterval(interval)
  }, [ticking])

  useEffect(() => {
    if (focus) heading.current?.focus({ preventScroll: true })
  }, [focus])

  useEffect(() => {
    if (tour >= 0 || photo || panel) stopWalking()
  }, [panel, photo, stopWalking, tour])

  const togglePower = useCallback(() => {
    leAudio.switchClick(!run.power)
    setRun((current) => setIncandescentPower(current, !current.power))
  }, [run.power])

  useEffect(() => {
    const powerKey = (event: KeyboardEvent) => {
      if (event.defaultPrevented || hasOpenDialog()) return
      const target = event.target instanceof HTMLElement ? event.target : null
      if (focus !== 'test') return
      if (event.key !== ' ' || event.repeat || event.ctrlKey || event.metaKey || event.altKey || overlay || movementBlocked()) return
      if (target?.closest('button, a, input, textarea, summary, [contenteditable]')) return
      event.preventDefault()
      togglePower()
    }
    window.addEventListener('keydown', powerKey)
    return () => window.removeEventListener('keydown', powerKey)
  }, [focus, overlay, togglePower])

  const visit = (id: IncFocus) => {
    if (id === focus || job.disabled) return
    walkTo({ ...INC_FOCUSES[id].stand, focus: id })
  }

  const arrive = (target: IncTarget) => {
    if (target.action) job.operate(target.action)
    else if (target.focus) setFocus(target.focus)
  }

  const benchFocus: Record<IncBench, IncFocus> = {
    filament: 'winding',
    stores: 'acid',
    glass: 'frosting',
    stem: 'stem',
    assembly: 'assembly',
    test: 'test',
  }

  const onBench = (bench: IncBench) => {
    if (overlay || movementBlocked()) return
    const task = job.available.find((action) => SLOTS[action.slot].station === bench)
    if (task) job.queue(task)
    else visit(benchFocus[bench])
  }

  const area = room === 'assembly' || room === 'lab' ? 'lab' : room
  useCampusKeys({
    controls,
    blocked: () => Boolean(overlay) || movementBlocked(),
    beforeMove: () => {
      leave()
      setMessage('')
    },
    onEscape: leave,
    onInteract: () => {
      if (focus) {
        leave()
        return
      }
      const action = job.nearbyAction()
      if (action) {
        job.operate(action)
        return
      }
      const nearby = FOCUS_IDS.find((id) => nearWork(controls.current.position, INC_FOCUSES[id].stand, 0.9))
      if (nearby) {
        stopWalking()
        setFocus(nearby)
      } else if (job.guided) job.workNearby(area)
      else setMessage('Walk up to a work spot or pick a wing on the Campus Map.')
    },
  })

  const open = (next: Exclude<IncOverlay, 'help'>) => {
    stopWalking()
    if (next === 'map') setMapPosition({ ...controls.current.position })
    setOverlay(next)
  }
  const records = (showChronology = false) => {
    setChronology(showChronology)
    open('records')
  }
  const close = () => {
    if (panel === 'help') useExplorer.getState().setPanel(null)
    setOverlay(null)
  }
  const navigate = (destination: IncTarget) => {
    close()
    if (tour >= 0) useExplorer.getState().endTour()
    walkTo(destination)
  }
  const choosePart = (part?: IncandescentPart) => {
    setSelected(part)
    if (part && part !== 'inc-frost-envelope' && part !== 'inc-base') setCutaway(true)
  }
  const startBuild = () => {
    if (job.disabled) return
    close()
    leave()
    if (!job.guided) job.toggleJob()
  }

  const stop = INC_TOUR[tour]
  const framing = stop?.focus ?? focus
  const title = framing
    ? INC_FOCUSES[framing].name
    : room === 'yard'
      ? 'Composite Freight Courtyard'
      : INC_BUILDINGS[room].name
  const sceneRun = transitioning ? coldIncandescent(run.coil, run.watts) : run
  const destinations = FOCUS_IDS.filter((id) => INC_FOCUSES[id].room === room)

  return (
    <CampusCanvas
      place={scenario.place}
      date={scenario.date}
      onRendererError={onRendererError}
      scene={
        <IncandescentFloor
          controls={controls}
          scenario={scenario}
          job={job}
          room={room}
          focus={focus}
          framing={framing}
          blocked={Boolean(dialog || stop || panel || achievements || transitioning)}
          reducedMotion={reducedMotion}
          run={sceneRun}
          selected={selected}
          cutaway={cutaway}
          walk={walk}
          visit={visit}
          onBench={onBench}
          onRoom={setRoom}
          onArrive={arrive}
          selectPart={choosePart}
          onPower={togglePower}
        />
      }
    >
      <Hud
        location="1936 · Lamp Engineering Works (Composite)"
        tour={TOUR}
        onMap={() => open('map')}
        busy={job.disabled}
        onReadHistory={() => {
          stopWalking()
          onOpenTextGuide()
        }}
      />
      {!clean && !photo && (
        <>
          <CampusHeader
            scenario={scenario}
            title={title}
            titleRef={heading}
            position="z-30 top-20 sm:top-15 lg:top-12"
            compact
          >
            {!stop && (
              <>
                {focus && (
                  <button type="button" className={STATUS_BUTTON} onClick={leave}>
                    <Footprints className="size-4" aria-hidden="true" /> Walk wing
                  </button>
                )}
                <button type="button" className={STATUS_BUTTON} onClick={() => records(false)}>
                  <BookOpen className="size-4" aria-hidden="true" /> Factory Records
                </button>
                {!focus && (
                  <button type="button" className={STATUS_BUTTON} disabled={job.disabled} onClick={job.toggleJob}>
                    {job.guided ? 'Pause 1936 job' : 'Build 1936 lamp'}
                  </button>
                )}
              </>
            )}
          </CampusHeader>

          {stop ? (
            <IncandescentTourCard index={tour} step={useExplorer.getState().stepTour} close={useExplorer.getState().endTour} />
          ) : focus ? (
            <IncandescentStationPanel
              focus={focus}
              run={run}
              selected={selected}
              cutaway={cutaway}
              readings={readings}
              onCoil={(coil) => setRun((current) => ({ ...current, coil, power: false }))}
              onWatts={(watts) => setRun((current) => ({ ...current, watts }))}
              onVoltage={(voltage) => setRun((current) => ({ ...current, voltage }))}
              onToggleGas={() => setRun((current) => ({ ...current, gasFill: current.gasFill > 0.5 ? 0 : 1, power: false }))}
              onToggleFrost={() => setRun((current) => ({ ...current, insideFrost: !current.insideFrost }))}
              onPower={togglePower}
              onResetFilament={() => setRun((current) => coldIncandescent(current.coil, current.watts))}
              onRecord={(pct) => {
                const next = { ...readings, [run.coil]: pct }
                setReadings(next)
                if (next.coiled != null && next['double-coil'] != null) unlockAchievement('photometry-1936')
              }}
              onPart={choosePart}
              onCutaway={() => {
                leAudio.buildTick()
                setSelected(undefined)
                setCutaway((c) => !c)
              }}
              onRecords={records}
              onVisit={visit}
              onBuild={startBuild}
            />
          ) : (
            <CampusJobHud
              scenario={scenario}
              job={job}
              area={area}
              workLocation={(id) => INC_BUILDINGS[INC_BENCHES[id as IncBench].room].name}
              onYard={room === 'yard' ? undefined : () => walkTo(INC_START)}
            >
              {destinations.map((id) => (
                <button type="button" key={id} className={STATUS_BUTTON} onClick={() => visit(id)}>
                  {INC_FOCUSES[id].name}
                </button>
              ))}
            </CampusJobHud>
          )}
        </>
      )}

      <IncandescentDialog kind={dialog} onClose={close}>
        {dialog === 'map' && (
          <IncandescentMap
            position={mapPosition}
            visit={(id) => navigate({ ...INC_FOCUSES[id].stand, focus: id })}
            enter={(id) => navigate(incDoor(id))}
            visitYard={() => navigate(INC_START)}
          />
        )}
        {dialog === 'records' && <IncandescentRecords room={framing ? INC_FOCUSES[framing].room : room} chronology={chronology} />}
        {dialog === 'help' && <IncandescentHelp />}
      </IncandescentDialog>
    </CampusCanvas>
  )
}
