'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useReducedMotion } from 'framer-motion'
import { BookOpen, Footprints } from 'lucide-react'
import { hasOpenDialog } from '@/components/ui/dialog'
import { unlockAchievement } from '@/lib/achievements'
import { recordLabMilestone } from '@/lib/lab-milestones'
import type { CflDesignPathId, CflPart, CflVariantId } from '@/data/cfl-era'
import { leAudio } from '@/lib/explorer-audio'
import { useExplorer } from '@/lib/explorer-store'
import Hud from '../../ui/Hud'
import CampusCanvas from '../campus/CampusCanvas'
import { CampusHeader, CampusJobHud, STATUS_BUTTON } from '../campus/CampusJobHud'
import { nearWork, type CampusPoint } from '../campus/campus-position'
import { useCampusControls, useCampusKeys } from '../campus/useCampusControls'
import { useCampusJob } from '../campus/useCampusJob'
import { SLOTS } from '../edison/factory-work'
import CflFloor, { type CflTarget } from './CflFloor'
import { CflDialog, CflHelp, CflMap, CflRecords, CflStationPanel, CflTourCard, type CflOverlay } from './CflHud'
import { CFL_TOUR } from './cfl-evidence'
import {
  CFL_BENCHES,
  CFL_BUILDINGS,
  CFL_FOCUSES,
  CFL_START,
  FOCUS_IDS,
  canWalkCfl,
  cflDoor,
  cflRoomAt,
  cflWorkSpot,
  type CflBench,
  type CflFocus,
  type CflRoom,
} from './cfl-layout'
import { cflScenario } from './cfl-scenario'
import { advanceCfl, cflNeedsTick, cflStage, coldCfl, setCflPower, type CflHolderId } from './cfl-simulation'

const TOUR = { label: 'Guided tour of Terneuzen', length: CFL_TOUR.length }

function movementBlocked() {
  const { photoMode, tourStep, panel, achievementsOpen, transitioning } = useExplorer.getState()
  return photoMode || tourStep >= 0 || Boolean(panel) || achievementsOpen || transitioning
}

const canWalkTo = (point: CflTarget) => !movementBlocked() && canWalkCfl(point)

export default function CflCampus({
  onRendererError,
  onOpenTextGuide,
}: {
  onRendererError: () => void
  onOpenTextGuide: () => void
}) {
  const [room, setRoom] = useState<CflRoom>('yard')
  const [focus, setFocus] = useState<CflFocus | null>(null)
  const [overlay, setOverlay] = useState<Exclude<CflOverlay, 'help'> | null>(null)
  const [mapPosition, setMapPosition] = useState<CampusPoint>(CFL_START)
  const [chronology, setChronology] = useState(false)
  const [run, setRun] = useState(() => coldCfl())
  const [selected, setSelected] = useState<CflPart>()
  const [cutaway, setCutaway] = useState(false)
  const [activePath, setActivePath] = useState<CflDesignPathId>('sl18')
  const [holderId, setHolderId] = useState<CflHolderId>('reinforced-table')
  const [workLampOn, setWorkLampOn] = useState(true)
  const [workLampAim, setWorkLampAim] = useState(0)
  const prevPhase = useRef(run.starterPhase)
  const heading = useRef<HTMLHeadingElement>(null)

  const panel = useExplorer((s) => s.panel)
  const clean = useExplorer((s) => s.cleanUI)
  const photo = useExplorer((s) => s.photoMode)
  const tour = useExplorer((s) => s.tourStep)
  const achievements = useExplorer((s) => s.achievementsOpen)
  const transitioning = useExplorer((s) => s.transitioning)
  const reducedMotion = useReducedMotion() ?? false

  const scenario = useMemo(() => cflScenario(), [])
  const leave = useCallback(() => {
    setFocus(null)
    setSelected(undefined)
  }, [])
  const walking = useCampusControls<CflTarget>(CFL_START, canWalkTo, leave)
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
    spotFor: cflWorkSpot,
    workplace: cflRoomAt,
    onActionCompleted: (action) => {
      if (action.verb === 'place' && action.slot === 'cflTestHolder') setRun((current) => coldCfl(current.variant))
    },
    onCompleted: () => {
      unlockAchievement('shift-1980')
      setRun((current) => setCflPower(coldCfl(current.variant), true))
    },
  })

  const ticking = !transitioning && cflNeedsTick(run)
  useEffect(() => {
    if (!ticking) return
    let last = performance.now()
    const interval = window.setInterval(() => {
      const now = performance.now()
      const elapsed = (now - last) / 1000
      last = now
      setRun((current) => advanceCfl(current, elapsed))
    }, 110)
    return () => window.clearInterval(interval)
  }, [ticking])

  useEffect(() => {
    if (prevPhase.current === 'preheat' && run.starterPhase === 'ignited') {
      leAudio.buildTick()
    }
    prevPhase.current = run.starterPhase
  }, [run.starterPhase])

  useEffect(() => {
    if (focus) heading.current?.focus({ preventScroll: true })
    if (focus === 'paths') recordLabMilestone('cfl-paths-1976')
  }, [focus])

  useEffect(() => {
    if (tour >= 0 || photo || panel) stopWalking()
  }, [panel, photo, stopWalking, tour])

  const togglePower = useCallback(() => {
    leAudio.switchClick(!run.power)
    setRun((current) => setCflPower(current, !current.power))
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

  const visit = (id: CflFocus) => {
    if (id === focus || job.disabled) return
    walkTo({ ...CFL_FOCUSES[id].stand, focus: id })
  }

  const arrive = (target: CflTarget) => {
    if (target.action) job.operate(target.action)
    else if (target.focus) setFocus(target.focus)
  }

  const onBench = (bench: CflBench) => {
    if (overlay || movementBlocked()) return
    const task = job.available.find((action) => SLOTS[action.slot].station === bench)
    if (task) job.queue(task)
    else if (bench !== 'stores') visit(bench)
    else walkTo({ x: CFL_BENCHES.stores.x + CFL_BENCHES.stores.side * 1.38, z: CFL_BENCHES.stores.z })
  }

  const area = room === 'hall' ? 'shop' : room === 'testbay' ? 'lab' : 'yard'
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
      const nearby = FOCUS_IDS.find((id) => nearWork(controls.current.position, CFL_FOCUSES[id].stand, 0.9))
      if (nearby) {
        stopWalking()
        setFocus(nearby)
      } else if (job.guided) job.workNearby(area)
      else setMessage('Walk to a work spot or choose a station on the map.')
    },
  })

  const open = (next: Exclude<CflOverlay, 'help'>) => {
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
  const navigate = (destination: CflTarget) => {
    close()
    if (tour >= 0) useExplorer.getState().endTour()
    walkTo(destination)
  }
  const choosePart = (part: CflPart) => {
    setSelected(part)
    if (part !== 'outerBulb' && part !== 'cap') setCutaway(true)
  }
  const toggleCutaway = () => {
    leAudio.buildTick()
    setSelected(undefined)
    setCutaway((c) => !c)
  }
  const startBuild = () => {
    if (job.disabled) return
    close()
    leave()
    if (!job.guided) job.toggleJob()
  }

  const stop = CFL_TOUR[tour]
  const framing = stop?.focus ?? focus
  const title = framing
    ? CFL_FOCUSES[framing].name
    : room === 'yard'
      ? 'Terneuzen Arrival Yard'
      : CFL_BUILDINGS[room].name
  const sceneRun = transitioning ? coldCfl(run.variant) : run
  const destinations = FOCUS_IDS.filter((id) => CFL_FOCUSES[id].room === room)

  return (
    <CampusCanvas
      place={scenario.place}
      date={scenario.date}
      onRendererError={onRendererError}
      scene={
        <CflFloor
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
          activePath={activePath}
          holderId={holderId}
          workLampOn={workLampOn}
          workLampAim={workLampAim}
          walk={walk}
          visit={visit}
          onBench={onBench}
          onRoom={setRoom}
          onArrive={arrive}
          selectPart={choosePart}
          onPower={togglePower}
          onSelectPath={(path) => {
            leAudio.buildTick()
            setActivePath(path)
          }}
          onSelectHolder={(holder) => {
            leAudio.buildTick()
            setHolderId(holder)
          }}
          onToggleWorkLamp={() => {
            leAudio.switchClick(!workLampOn)
            setWorkLampOn((on) => !on)
          }}
        />
      }
    >
      <Hud
        location="1980–1989 · Philips Terneuzen"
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
                    <Footprints className="size-4" aria-hidden="true" /> Walk hall
                  </button>
                )}
                <button type="button" className={STATUS_BUTTON} onClick={() => records()}>
                  <BookOpen className="size-4" aria-hidden="true" /> Factory Records
                </button>
                {!focus && (
                  <button type="button" className={STATUS_BUTTON} disabled={job.disabled} onClick={job.toggleJob}>
                    {job.guided ? 'Pause SL-18 job' : 'Assemble SL-18'}
                  </button>
                )}
              </>
            )}
            {run.power && !focus && (
              <span role="status" className="self-center rounded-md bg-[#292219]/90 px-2 py-1 text-xs text-[#ffe1af]">
                240 V test · {cflStage(run)}
              </span>
            )}
          </CampusHeader>

          {stop ? (
            <CflTourCard index={tour} step={useExplorer.getState().stepTour} close={useExplorer.getState().endTour} />
          ) : focus ? (
            <CflStationPanel
              focus={focus}
              run={run}
              selected={selected}
              cutaway={cutaway}
              activePath={activePath}
              holderId={holderId}
              workLampOn={workLampOn}
              workLampAim={workLampAim}
              onPath={(path) => {
                leAudio.buildTick()
                setActivePath(path)
              }}
              onHolder={(holder) => {
                leAudio.buildTick()
                setHolderId(holder)
              }}
              onToggleWorkLamp={() => {
                leAudio.switchClick(!workLampOn)
                setWorkLampOn((on) => !on)
              }}
              onAimWorkLamp={setWorkLampAim}
              onPower={togglePower}
              onVariant={(variant: CflVariantId) => setRun((current) => ({ ...current, variant }))}
              onToggle100Hz={() => setRun((current) => ({ ...current, show100Hz: !current.show100Hz }))}
              onPart={choosePart}
              onCutaway={toggleCutaway}
              onRecords={records}
              onVisit={visit}
              onBuild={startBuild}
            />
          ) : (
            <CampusJobHud
              scenario={scenario}
              job={job}
              area={area}
              workLocation={(id) => CFL_BUILDINGS[CFL_BENCHES[id as CflBench].room].name}
              onYard={room === 'yard' ? undefined : () => walkTo(CFL_START)}
            >
              {destinations.map((id) => (
                <button type="button" key={id} className={STATUS_BUTTON} onClick={() => visit(id)}>
                  {CFL_FOCUSES[id].name}
                </button>
              ))}
            </CampusJobHud>
          )}
        </>
      )}

      <CflDialog kind={dialog} onClose={close}>
        {dialog === 'map' && (
          <CflMap
            position={mapPosition}
            visit={(id) => navigate({ ...CFL_FOCUSES[id].stand, focus: id })}
            enter={(id) => navigate(cflDoor(id))}
            visitYard={() => navigate(CFL_START)}
          />
        )}
        {dialog === 'records' && <CflRecords room={framing ? CFL_FOCUSES[framing].room : room} chronology={chronology} />}
        {dialog === 'help' && <CflHelp />}
      </CflDialog>
    </CampusCanvas>
  )
}
