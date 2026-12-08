'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useReducedMotion } from 'framer-motion'
import { BookOpen, Flag, Footprints, NotebookPen } from 'lucide-react'
import { hasOpenDialog } from '@/components/ui/dialog'
import type {
  LedEpitaxyLayerId,
  LedOriginId,
  LedProductRecordId,
  LedSystemPart,
  LedWhiteMode,
} from '@/data/led-era'
import { unlockAchievement } from '@/lib/achievements'
import { recordLabMilestone } from '@/lib/lab-milestones'
import { consumePendingLedChapter } from '@/lib/tech-tree'
import { leAudio } from '@/lib/explorer-audio'
import { useExplorer } from '@/lib/explorer-store'
import Hud from '../../ui/Hud'
import CampusCanvas from '../campus/CampusCanvas'
import { CampusHeader, STATUS_BUTTON } from '../campus/CampusJobHud'
import { nearWork, type CampusPoint } from '../campus/campus-position'
import { useCampusControls, useCampusKeys } from '../campus/useCampusControls'
import { LedCampaignDialog, LedChapterHud } from './LedCampaign'
import LedFloor, { type LedTarget } from './LedFloor'
import {
  LedDialog,
  LedHelp,
  LedMap,
  LedNotebookDialog,
  LedRecords,
  LedStationPanel,
  LedTourCard,
  type LedOverlay,
} from './LedHud'
import {
  LED_CHAPTERS,
  readLedProgress,
  saveLedProgress,
  type LedCampaignProgress,
} from './led-campaign'
import { LED_TOUR } from './led-evidence'
import {
  FOCUS_IDS,
  LED_BUILDINGS,
  LED_FOCUSES,
  LED_START,
  canWalkLed,
  ledDoor,
  type LedFocus,
  type LedRoom,
} from './led-layout'
import { LED_HEADER_SCENARIO } from './led-scenario'
import { ledSimulatedReading, type LedNotebookEntry } from './led-simulation'

const TOUR = { label: 'Guided tour of LED campus', length: LED_TOUR.length }

function movementBlocked() {
  const { photoMode, tourStep, panel, achievementsOpen, transitioning } = useExplorer.getState()
  return photoMode || tourStep >= 0 || Boolean(panel) || achievementsOpen || transitioning
}

const canWalkTo = (point: LedTarget) => !movementBlocked() && canWalkLed(point)

function addUnique<T>(list: T[], item: T): T[] {
  return list.includes(item) ? list : [...list, item]
}

export default function LedCampus({
  onRendererError,
  onOpenTextGuide,
}: {
  onRendererError: () => void
  onOpenTextGuide: () => void
}) {
  const [room, setRoom] = useState<LedRoom>('yard')
  const [focus, setFocus] = useState<LedFocus | null>(null)
  const [overlay, setOverlay] = useState<Exclude<LedOverlay, 'help'> | null>(null)
  const [recordsTab, setRecordsTab] = useState<'room' | 'chronology' | 'lprize'>('room')
  const [mapPosition, setMapPosition] = useState<CampusPoint>(LED_START)

  // Persistent station state across room walks
  const [originId, setOriginId] = useState<LedOriginId>('red-1962')
  const [inspectedOrigins, setInspectedOrigins] = useState<LedOriginId[]>(['red-1962'])
  const [nitrideLayer, setNitrideLayer] = useState<LedEpitaxyLayerId>('sapphire')
  const [inspectedLayers, setInspectedLayers] = useState<LedEpitaxyLayerId[]>(['sapphire'])
  const [nitrideLit, setNitrideLit] = useState(false)
  const [whiteMode, setWhiteMode] = useState<LedWhiteMode>('blue-only')
  const [testedWhiteModes, setTestedWhiteModes] = useState<LedWhiteMode[]>(['blue-only'])
  const [whitePower, setWhitePower] = useState(true)
  const [systemPart, setSystemPart] = useState<LedSystemPart | undefined>('die')
  const [inspectedParts, setInspectedParts] = useState<LedSystemPart[]>(['die'])
  const [systemCutaway, setSystemCutaway] = useState(false)
  const [systemExploded, setSystemExploded] = useState(false)
  const [heatsinkMounted, setHeatsinkMounted] = useState(true)
  const [heatsinkToggled, setHeatsinkToggled] = useState(false)
  const [systemPower, setSystemPower] = useState(true)
  const [productId, setProductId] = useState<LedProductRecordId>('entry-2011')
  const [bayPower, setBayPower] = useState(false)
  const [dimmer, setDimmer] = useState(1)
  const [notebook, setNotebook] = useState<LedNotebookEntry[]>([])
  const [loggedProductIds, setLoggedProductIds] = useState<LedProductRecordId[]>([])
  const [yardPower, setYardPower] = useState(false)
  const [yardAimDeg, setYardAimDeg] = useState(0)
  const [yardLens, setYardLens] = useState<'white' | 'green'>('white')
  const [yardAimed, setYardAimed] = useState(false)
  const [reviewed2013, setReviewed2013] = useState(false)

  // Campaign state
  const [progress, setProgress] = useState<LedCampaignProgress>(() => readLedProgress())
  const [campaignOpen, setCampaignOpen] = useState(false)
  const [activeChapterId, setActiveChapterId] = useState<number | null>(() => consumePendingLedChapter() ?? 1)

  const heading = useRef<HTMLHeadingElement>(null)
  const panel = useExplorer((s) => s.panel)
  const clean = useExplorer((s) => s.cleanUI)
  const photo = useExplorer((s) => s.photoMode)
  const tour = useExplorer((s) => s.tourStep)
  const achievements = useExplorer((s) => s.achievementsOpen)
  const transitioning = useExplorer((s) => s.transitioning)
  const reducedMotion = useReducedMotion() ?? false

  const leave = useCallback(() => {
    setFocus(null)
  }, [])
  const walking = useCampusControls<LedTarget>(LED_START, canWalkTo, leave)
  const { controls, walkTo, stopWalking, message, setMessage } = walking
  const dialog = panel === 'help' ? 'help' : overlay
  const walk = useCallback(
    (point: CampusPoint) => {
      if (!dialog && !campaignOpen) walkTo(point)
    },
    [campaignOpen, dialog, walkTo],
  )

  useEffect(() => {
    if (focus) heading.current?.focus({ preventScroll: true })
  }, [focus])

  useEffect(() => {
    if (tour >= 0 || photo || panel || campaignOpen) stopWalking()
  }, [campaignOpen, panel, photo, stopWalking, tour])

  const toggleActiveStationPower = useCallback(() => {
    if (focus === 'nitride') {
      leAudio.switchClick(!nitrideLit)
      setNitrideLit((v) => !v)
    } else if (focus === 'whitelight') {
      leAudio.switchClick(!whitePower)
      setWhitePower((v) => !v)
    } else if (focus === 'package') {
      leAudio.switchClick(!systemPower)
      setSystemPower((v) => !v)
    } else if (focus === 'photometry') {
      leAudio.switchClick(!bayPower)
      setBayPower((v) => !v)
    } else if (focus === 'yardDemo') {
      leAudio.switchClick(!yardPower)
      setYardPower((v) => !v)
    }
  }, [bayPower, focus, nitrideLit, systemPower, whitePower, yardPower])

  useEffect(() => {
    const onPowerKey = (event: KeyboardEvent) => {
      if (event.defaultPrevented || hasOpenDialog() || !focus) return
      const target = event.target instanceof HTMLElement ? event.target : null
      if (event.key !== ' ' || event.repeat || event.ctrlKey || event.metaKey || event.altKey || overlay || campaignOpen || movementBlocked()) return
      if (target?.closest('button, a, input, textarea, summary, [contenteditable]')) return
      event.preventDefault()
      toggleActiveStationPower()
    }
    window.addEventListener('keydown', onPowerKey)
    return () => window.removeEventListener('keydown', onPowerKey)
  }, [campaignOpen, focus, overlay, toggleActiveStationPower])

  const visit = useCallback(
    (id: LedFocus) => {
      if (id === focus) return
      walkTo({ ...LED_FOCUSES[id].stand, focus: id })
    },
    [focus, walkTo],
  )

  const arrive = (target: LedTarget) => {
    if (target.focus) {
      setFocus(target.focus)
      const matching = LED_CHAPTERS.find((c) => c.focus === target.focus)
      if (matching && (progress.sandbox || matching.id === 1 || progress.completed.includes(matching.id - 1))) {
        setActiveChapterId(matching.id)
      }
    }
  }

  useCampusKeys({
    controls,
    blocked: () => Boolean(overlay) || campaignOpen || movementBlocked(),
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
      const nearby = FOCUS_IDS.find((id) => nearWork(controls.current.position, LED_FOCUSES[id].stand, 1.05))
      if (nearby) {
        stopWalking()
        setFocus(nearby)
      } else {
        setMessage('Walk to a bench or choose a destination on the map.')
      }
    },
  })

  const open = (next: Exclude<LedOverlay, 'help'>) => {
    stopWalking()
    if (next === 'map') setMapPosition({ ...controls.current.position })
    setOverlay(next)
  }
  const openRecords = (tab: 'room' | 'chronology' | 'lprize' = 'room') => {
    if (tab === 'chronology' || tab === 'lprize') setReviewed2013(true)
    setRecordsTab(tab)
    open('records')
  }
  const close = () => {
    if (panel === 'help') useExplorer.getState().setPanel(null)
    setOverlay(null)
  }
  const navigate = (destination: LedTarget) => {
    close()
    if (tour >= 0) useExplorer.getState().endTour()
    walkTo(destination)
  }

  useEffect(() => {
    if (inspectedOrigins.includes('gan-1971-73')) recordLabMilestone('led-1969')
    if (inspectedOrigins.includes('sic-1989')) recordLabMilestone('led-1989')
  }, [inspectedOrigins])

  // Chapter completion predicates
  const chapterDone: Record<number, boolean> = useMemo(
    () => ({
      1: inspectedOrigins.length >= 4,
      2: inspectedLayers.length >= 5 && nitrideLit,
      3: testedWhiteModes.length >= 3,
      4: inspectedParts.length >= 7 && heatsinkToggled,
      5: loggedProductIds.includes('entry-2011') && loggedProductIds.includes('production-2012'),
      6: yardPower && yardAimed && reviewed2013,
    }),
    [
      heatsinkToggled,
      inspectedLayers.length,
      inspectedOrigins.length,
      inspectedParts.length,
      loggedProductIds,
      nitrideLit,
      reviewed2013,
      testedWhiteModes.length,
      yardAimed,
      yardPower,
    ],
  )

  const activeChapter = activeChapterId ? LED_CHAPTERS.find((c) => c.id === activeChapterId) ?? null : null

  useEffect(() => {
    if (!activeChapter || !chapterDone[activeChapter.id]) return
    if (progress.completed.includes(activeChapter.id)) return
    const next: LedCampaignProgress = {
      ...progress,
      completed: [...progress.completed, activeChapter.id].sort((a, b) => a - b),
    }
    setProgress(next)
    saveLedProgress(next)
    if (next.completed.length >= LED_CHAPTERS.length) {
      unlockAchievement('campaign-2000')
    }
  }, [activeChapter, chapterDone, progress])

  const chapterProgressLabel = useMemo(() => {
    if (!activeChapter) return ''
    switch (activeChapter.id) {
      case 1:
        return `${inspectedOrigins.length}/4 exhibits inspected`
      case 2:
        return `${inspectedLayers.length}/5 layers · ${nitrideLit ? '1993 LED lit' : 'LED off'}`
      case 3:
        return `${testedWhiteModes.length}/3 white-light modes tested`
      case 4:
        return `${inspectedParts.length}/7 DOE parts · ${heatsinkToggled ? 'thermal tested' : 'toggle heat sink'}`
      case 5:
        return `${loggedProductIds.length}/2 LED specs logged`
      default:
        return `${yardPower ? 'Yard lit' : 'Light yard'} · ${yardAimed ? 'aimed' : 'aim beam'} · ${reviewed2013 ? 'chronology read' : 'open chronology'}`
    }
  }, [
    activeChapter,
    heatsinkToggled,
    inspectedLayers.length,
    inspectedOrigins.length,
    inspectedParts.length,
    loggedProductIds.length,
    nitrideLit,
    reviewed2013,
    testedWhiteModes.length,
    yardAimed,
    yardPower,
  ])

  const handleLogNotebook = () => {
    if (!bayPower) {
      setMessage('Switch on the Photometric Test Bay before logging a reading.')
      return
    }
    const reading = ledSimulatedReading(productId, dimmer, bayPower)
    const entry: LedNotebookEntry = {
      id: Date.now(),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
      recordLabel:
        productId === 'entry-2011'
          ? '2011 L Prize Entry (200-sample avg)'
          : productId === 'production-2012'
            ? '2012 Philips Retail Production Lamp'
            : '60 W Incandescent Reference Target',
      watts: reading.watts,
      lumens: reading.lumens,
      efficacy: reading.efficacyLmPerW,
      cctK: reading.cctK,
      cri: reading.cri,
      status: reading.isHistorical ? 'Historical record' : 'Simulated dimmed',
    }
    leAudio.buildTick()
    setNotebook((list) => [entry, ...list])
    if (productId === 'entry-2011' || productId === 'production-2012') {
      const nextLogged = addUnique(loggedProductIds, productId)
      setLoggedProductIds(nextLogged)
      if (nextLogged.includes('entry-2011') && nextLogged.includes('production-2012')) {
        unlockAchievement('photometry-2000')
      }
    }
  }

  const stop = LED_TOUR[tour]
  const framing = stop?.focus ?? focus
  const title = framing
    ? LED_FOCUSES[framing].name
    : room === 'yard'
      ? 'Anan SSL Courtyard (Reconstruction)'
      : LED_BUILDINGS[room].name
  const destinations = FOCUS_IDS.filter((id) => LED_FOCUSES[id].room === room)

  return (
    <CampusCanvas
      place={LED_HEADER_SCENARIO.place}
      date={LED_HEADER_SCENARIO.date}
      onRendererError={onRendererError}
      scene={
        <LedFloor
          controls={controls}
          room={room}
          focus={focus}
          framing={framing}
          campaignTarget={activeChapter && !chapterDone[activeChapter.id] ? activeChapter.focus : null}
          blocked={Boolean(dialog || stop || panel || achievements || transitioning || campaignOpen)}
          reducedMotion={reducedMotion}
          originId={originId}
          inspectedOrigins={inspectedOrigins}
          nitrideLayer={nitrideLayer}
          nitrideLit={nitrideLit}
          whiteMode={whiteMode}
          whitePower={whitePower}
          systemPart={systemPart}
          systemCutaway={systemCutaway}
          systemExploded={systemExploded}
          heatsinkMounted={heatsinkMounted}
          systemPower={systemPower}
          productId={productId}
          bayPower={bayPower}
          dimmer={dimmer}
          yardPower={yardPower}
          yardAimDeg={yardAimDeg}
          yardLens={yardLens}
          walk={walk}
          visit={visit}
          onRoom={setRoom}
          onArrive={arrive}
          onSelectOrigin={(id) => {
            leAudio.buildTick()
            setOriginId(id)
            setInspectedOrigins((list) => addUnique(list, id))
          }}
          onSelectNitrideLayer={(id) => {
            leAudio.buildTick()
            setNitrideLayer(id)
            setInspectedLayers((list) => addUnique(list, id))
          }}
          onSelectSystemPart={(part) => {
            leAudio.buildTick()
            setSystemPart(part)
            setInspectedParts((list) => addUnique(list, part))
          }}
          onToggleBayPower={() => {
            leAudio.switchClick(!bayPower)
            setBayPower((v) => !v)
          }}
        />
      }
    >
      <Hud
        location="2000 · LED General Lighting"
        tour={TOUR}
        onMap={() => open('map')}
        onReadHistory={() => {
          stopWalking()
          onOpenTextGuide()
        }}
      />

      {!clean && !photo && (
        <>
          <CampusHeader
            scenario={LED_HEADER_SCENARIO}
            title={title}
            titleRef={heading}
            position="z-30 top-20 sm:top-15 lg:top-12"
            compact
          >
            {!stop && (
              <>
                {focus && (
                  <button type="button" className={STATUS_BUTTON} onClick={leave}>
                    <Footprints className="size-4" aria-hidden="true" /> Walk campus
                  </button>
                )}
                <button type="button" className={STATUS_BUTTON} onClick={() => setCampaignOpen(true)}>
                  <Flag className="size-4" aria-hidden="true" /> Campaign ({progress.completed.length}/{LED_CHAPTERS.length})
                </button>
                <button type="button" className={STATUS_BUTTON} onClick={() => openRecords('room')}>
                  <BookOpen className="size-4" aria-hidden="true" /> Campus Records
                </button>
                <button type="button" className={STATUS_BUTTON} onClick={() => open('notebook')}>
                  <NotebookPen className="size-4" aria-hidden="true" /> Notebook ({notebook.length})
                </button>
              </>
            )}
          </CampusHeader>

          {stop ? (
            <LedTourCard
              index={tour}
              step={useExplorer.getState().stepTour}
              close={useExplorer.getState().endTour}
            />
          ) : focus ? (
            <LedStationPanel
              focus={focus}
              originId={originId}
              inspectedOrigins={inspectedOrigins}
              onSelectOrigin={(id) => {
                leAudio.buildTick()
                setOriginId(id)
                setInspectedOrigins((list) => addUnique(list, id))
              }}
              nitrideLayer={nitrideLayer}
              inspectedLayers={inspectedLayers}
              nitrideLit={nitrideLit}
              onSelectNitrideLayer={(id) => {
                leAudio.buildTick()
                setNitrideLayer(id)
                setInspectedLayers((list) => addUnique(list, id))
              }}
              onToggleNitrideLit={() => {
                leAudio.switchClick(!nitrideLit)
                setNitrideLit((v) => !v)
              }}
              whiteMode={whiteMode}
              testedWhiteModes={testedWhiteModes}
              whitePower={whitePower}
              onSelectWhiteMode={(mode) => {
                leAudio.buildTick()
                setWhiteMode(mode)
                setTestedWhiteModes((list) => addUnique(list, mode))
              }}
              onToggleWhitePower={() => {
                leAudio.switchClick(!whitePower)
                setWhitePower((v) => !v)
              }}
              systemPart={systemPart}
              inspectedParts={inspectedParts}
              systemCutaway={systemCutaway}
              systemExploded={systemExploded}
              heatsinkMounted={heatsinkMounted}
              systemPower={systemPower}
              onSelectSystemPart={(part) => {
                leAudio.buildTick()
                setSystemPart(part)
                setInspectedParts((list) => addUnique(list, part))
              }}
              onToggleSystemCutaway={() => {
                leAudio.buildTick()
                setSystemCutaway((v) => !v)
              }}
              onToggleSystemExploded={() => {
                leAudio.buildTick()
                setSystemExploded((v) => !v)
              }}
              onToggleHeatsink={() => {
                leAudio.buildTick()
                setHeatsinkMounted((v) => !v)
                setHeatsinkToggled(true)
              }}
              onToggleSystemPower={() => {
                leAudio.switchClick(!systemPower)
                setSystemPower((v) => !v)
              }}
              productId={productId}
              bayPower={bayPower}
              dimmer={dimmer}
              loggedProductIds={loggedProductIds}
              onSelectProduct={(id) => {
                leAudio.buildTick()
                setProductId(id)
              }}
              onToggleBayPower={() => {
                leAudio.switchClick(!bayPower)
                setBayPower((v) => !v)
              }}
              onChangeDimmer={setDimmer}
              onLogNotebook={handleLogNotebook}
              onOpenNotebook={() => open('notebook')}
              yardPower={yardPower}
              yardAimDeg={yardAimDeg}
              yardLens={yardLens}
              onToggleYardPower={() => {
                leAudio.switchClick(!yardPower)
                setYardPower((v) => !v)
              }}
              onChangeYardAim={(deg) => {
                setYardAimDeg(deg)
                setYardAimed(true)
              }}
              onChangeYardLens={(lens) => {
                leAudio.buildTick()
                setYardLens(lens)
              }}
              onRecords={openRecords}
              onVisit={visit}
              activeChapter={activeChapter}
              chapterDone={activeChapter ? chapterDone[activeChapter.id] : false}
              onNextChapter={() => {
                if (!activeChapter) return
                const nextId = activeChapter.id + 1
                const nextChapter = LED_CHAPTERS.find((c) => c.id === nextId)
                if (nextChapter) {
                  setActiveChapterId(nextId)
                  visit(nextChapter.focus)
                }
              }}
            />
          ) : activeChapter ? (
            <LedChapterHud
              chapter={activeChapter}
              completed={progress.completed.includes(activeChapter.id)}
              done={chapterDone[activeChapter.id]}
              progressLabel={chapterProgressLabel}
              onWalkToTarget={(targetFocus) => visit(targetFocus)}
              onNextChapter={() => {
                const nextId = activeChapter.id + 1
                const nextChapter = LED_CHAPTERS.find((c) => c.id === nextId)
                if (nextChapter) {
                  setActiveChapterId(nextId)
                  visit(nextChapter.focus)
                }
              }}
              onOpenPicker={() => setCampaignOpen(true)}
              onExitCampaign={() => setActiveChapterId(null)}
              destinations={destinations}
              onVisit={visit}
            />
          ) : (
            <footer className="pointer-events-none absolute inset-x-0 bottom-0 p-2.5 sm:p-5 lg:px-10">
              <section
                aria-label="Free roam and stations"
                className="pointer-events-auto mx-auto max-w-3xl rounded-xl border border-[#8fb3d4]/65 bg-[#18212b]/95 px-3.5 py-2.5 shadow-xl sm:px-5 sm:py-3"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                  <h2 className="font-serif text-lg">
                    {room === 'yard' ? 'Explore the campus' : LED_BUILDINGS[room].name}
                  </h2>
                  <button type="button" className={STATUS_BUTTON} onClick={() => setCampaignOpen(true)}>
                    Resume Campaign
                  </button>
                </div>
                <p role="status" className="mt-0.5 text-[11px] text-[#bfd3e5]">
                  {message ||
                    (room === 'yard'
                      ? 'WASD, arrows, or click to walk to any pavilion or open the Map.'
                      : 'Choose a station in this pavilion to inspect it.')}
                </p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {destinations.map((id) => (
                    <button key={id} type="button" className={STATUS_BUTTON} onClick={() => visit(id)}>
                      {LED_FOCUSES[id].name}
                    </button>
                  ))}
                  {room !== 'yard' && (
                    <button type="button" className={STATUS_BUTTON} onClick={() => walkTo(LED_START)}>
                      Return to courtyard
                    </button>
                  )}
                </div>
              </section>
            </footer>
          )}
        </>
      )}

      <LedCampaignDialog
        open={campaignOpen}
        onOpenChange={setCampaignOpen}
        progress={progress}
        activeId={activeChapterId}
        onToggleSandbox={(sandbox) => {
          const next = { ...progress, sandbox }
          setProgress(next)
          saveLedProgress(next)
        }}
        onSelectChapter={(id) => {
          setCampaignOpen(false)
          setActiveChapterId(id)
          const ch = LED_CHAPTERS.find((c) => c.id === id)
          if (ch) visit(ch.focus)
        }}
      />

      <LedDialog kind={dialog} onClose={close}>
        {dialog === 'map' && (
          <LedMap
            position={mapPosition}
            visit={(id) => navigate({ ...LED_FOCUSES[id].stand, focus: id })}
            enter={(id) => navigate(ledDoor(id))}
            visitYard={() => navigate(LED_START)}
          />
        )}
        {dialog === 'records' && (
          <LedRecords room={framing ? LED_FOCUSES[framing].room : room} initialTab={recordsTab} />
        )}
        {dialog === 'notebook' && (
          <LedNotebookDialog entries={notebook} onClear={() => setNotebook([])} />
        )}
        {dialog === 'help' && <LedHelp />}
      </LedDialog>
    </CampusCanvas>
  )
}
