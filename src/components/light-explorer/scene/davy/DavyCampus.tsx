'use client'

import { useCallback, useEffect, useRef, useState, type PointerEvent } from 'react'
import { useReducedMotion } from 'framer-motion'
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, BookOpen, ChevronLeft, Map, Moon, Settings, Sun, Trophy, Volume2, VolumeX } from 'lucide-react'
import { hasOpenDialog, Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog'
import { useExplorer } from '@/lib/explorer-store'
import { leAudio } from '@/lib/explorer-audio'
import { unlockAchievement } from '@/lib/achievements'
import { recordLabMilestone } from '@/lib/lab-milestones'
import type { Inspection } from '@/data/davy-era'
import CampusCanvas from '../campus/CampusCanvas'
import { DavyBuilding } from './DavyBuilding'
import { DavyApparatus } from './DavyApparatus'
import { DavyNavigation, faceStation, streetArrival } from './DavyNavigation'
import { DavyArchive, HouseMap, StationPanel } from './DavyHud'
import { STREET, type StationId } from './davy-layout'
import { NEW_VISIT, davyObjective } from './davy-objectives'
import { ObjectiveCard, WalkingMarker } from './DavyObjective'
import type { Landmark } from './davy-route'
import { advanceDavy, chooseSpecimen, closeOrOpen, isActive, newExperiment, seatSpecimen, toggleLink, togglePour, turnClamp, type DavyControls } from './davy-simulation'
import { DavyBookendCurtain } from './DavyBookendCurtain'
import { shouldOpenEpilogueOnExit, shouldPromptEpilogueOnBack } from './davy-bookends'
import { DavyStreetDoors } from './DavyStreetDoors'
import styles from './DavyCampus.module.css'

const MOVE = new Set(['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'pageup', 'pagedown'])
const arrows = [{ key: 'arrowleft', label: 'Turn left', Icon: ArrowLeft }, { key: 'arrowup', label: 'Walk forward', Icon: ArrowUp }, { key: 'arrowdown', label: 'Walk backward', Icon: ArrowDown }, { key: 'arrowright', label: 'Turn right', Icon: ArrowRight }]

export default function DavyCampus({
  onRendererError,
  onOpenTextGuide,
  externalOverlay = false,
  onSceneReady,
  onReplayPrologue,
}: {
  onRendererError: () => void
  onOpenTextGuide: () => void
  externalOverlay?: boolean
  onSceneReady?: () => void
  onReplayPrologue?: () => void
}) {
  const [run, setRun] = useState(newExperiment)
  const [inspection, setInspection] = useState<Inspection>('Assembly')
  const [station, setStation] = useState<StationId | null>(null)
  const [room, setRoom] = useState('Albemarle Street')
  const [visit, setVisit] = useState(NEW_VISIT)
  const [arrival] = useState(streetArrival)
  const input = useRef(arrival)
  const waypoint = useRef<Landmark | null>(null)
  const [overlay, setOverlay] = useState<'epilogue' | 'map' | 'archive' | 'controls' | null>(null)
  const [epilogueExitOnContinue, setEpilogueExitOnContinue] = useState(false)
  const epilogueShownRef = useRef(false)
  const prevLeftRef = useRef(visit.left)
  const [mapPosition, setMapPosition] = useState({ x: 0, y: 0, z: 0 })
  const [missedPosts, setMissedPosts] = useState(false)
  const [slowMotion, setSlowMotion] = useState(true)
  const night = useExplorer((s) => s.nightMode), muted = useExplorer((s) => s.muted)
  const quality = useExplorer((s) => s.effectiveQuality), setting = useExplorer((s) => s.quality)
  const cabinet = useExplorer((s) => s.achievementsOpen), transitioning = useExplorer((s) => s.transitioning)
  const reduced = useReducedMotion() ?? false
  const running = isActive(run)

  useEffect(() => {
    if (!running || transitioning || externalOverlay) return
    let previous = performance.now()
    const timer = window.setInterval(() => {
      const now = performance.now(), elapsed = Math.min((now - previous) / 1000, 0.5)
      previous = now
      if (!document.hidden) setRun((r) => advanceDavy(r, elapsed, slowMotion ? 0.25 : 1))
    }, 95)
    return () => window.clearInterval(timer)
  }, [running, transitioning, externalOverlay, slowMotion])
  useEffect(() => {
    if (!run.spent) return
    if (run.specimen === 'charcoal') unlockAchievement('charcoal-spark-observed')
    else if (run.specimen === 'platinum') {
      unlockAchievement('davy-platinum-fusion')
      const alreadyOutside = input.current.room === STREET.label
      setVisit((v) => v.fused ? v : { ...v, fused: true, left: alreadyOutside })
    } else if (run.specimen === 'steel') recordLabMilestone('davy-steel-contact')
    else if (run.specimen === 'copper') recordLabMilestone('davy-copper-edges')
  }, [run.specimen, run.spent])

  const onLocation = useCallback((name: string, nearby: StationId | null) => {
    setRoom(name)
    setStation(nearby)
    setVisit((v) => {
      const outside = name === STREET.label
      const entered = v.entered || !outside, left = outside && v.fused
      return entered === v.entered && left === v.left ? v : { ...v, entered, left }
    })
    if (nearby !== 'battery') setRun((r) => r.pouring ? { ...r, pouring: null } : r)
    if (nearby !== 'stage') setMissedPosts(false)
  }, [])
  const atStation = useCallback((id: StationId) => {
    const view = input.current
    if (view.station !== id || view.blocked || hasOpenDialog()) return false
    faceStation(view)
    return true
  }, [])
  const operate = useCallback(() => {
    if (!atStation('stage') || closeOrOpen(run) === run) return
    leAudio.switchClick(!run.closed)
    setRun(closeOrOpen)
  }, [atStation, run])
  const controls: DavyControls = {
    pour(id) {
      if (atStation('battery')) setRun((r) => togglePour(r, id))
    },
    link(id) {
      if (!atStation('battery')) return
      leAudio.buildTick()
      setRun((r) => toggleLink(r, id))
    },
    choose(id) {
      if (!atStation('tray')) return
      setMissedPosts(false)
      leAudio.buildTick()
      setRun((r) => chooseSpecimen(r, id))
    },
    place() {
      if (!atStation('stage') || !run.specimen || run.seated) return
      setMissedPosts(false)
      leAudio.buildTick()
      setRun(seatSpecimen)
    },
    clamp(id) {
      if (!atStation('stage') || !run.seated || run.spent) return
      leAudio.buildTick()
      setRun((r) => turnClamp(r, id))
    },
    contact: operate,
  }
  const openArchive = useCallback(() => {
    if (!atStation('folio')) return
    setOverlay('archive')
    setVisit((v) => v.fused && !v.readFolio ? { ...v, readFolio: true } : v)
  }, [atStation])
  const objective = davyObjective(run, station, visit)
  const openMap = useCallback(() => { setMapPosition({ ...input.current.position }); setOverlay('map') }, [])
  useEffect(() => {
    if (shouldOpenEpilogueOnExit(prevLeftRef.current, visit.left, epilogueShownRef.current)) {
      epilogueShownRef.current = true
      setEpilogueExitOnContinue(false)
      setOverlay('epilogue')
    }
    prevLeftRef.current = visit.left
  }, [visit.left])

  useEffect(() => {
    const v = input.current
    v.blocked = Boolean(overlay) || externalOverlay || cabinet || transitioning
    v.keys.clear()
    v.tap = null
    if (v.blocked) {
      v.cancelTool?.()
      setRun((r) => r.pouring ? { ...r, pouring: null } : r)
    }
  }, [overlay, externalOverlay, cabinet, transitioning])
  useEffect(() => {
    const v = input.current
    const down = (e: KeyboardEvent) => {
      if (v.blocked || e.defaultPrevented || e.isComposing || e.altKey || e.metaKey || e.ctrlKey || hasOpenDialog() ||
        (e.target instanceof HTMLElement && e.target.closest('input, select, textarea, [contenteditable]'))) return
      const key = e.key.toLowerCase()
      if (MOVE.has(key)) { e.preventDefault(); v.keys.add(key); return }
      if (e.repeat) return
      if (key === 'e') {
        e.preventDefault()
        if (v.station === 'folio') openArchive()
        else faceStation(v)
      } else if (key === ' ' && station === 'stage' && !(e.target instanceof HTMLElement && e.target.closest('button, a, summary'))) {
        e.preventDefault(); operate()
      } else if (key === 'g') openMap()
    }
    const up = (e: KeyboardEvent) => { v.keys.delete(e.key.toLowerCase()) }
    const reset = () => { v.keys.clear(); v.tap = null }
    window.addEventListener('keydown', down); window.addEventListener('keyup', up)
    window.addEventListener('blur', reset); document.addEventListener('visibilitychange', reset)
    return () => {
      window.removeEventListener('keydown', down); window.removeEventListener('keyup', up)
      window.removeEventListener('blur', reset); document.removeEventListener('visibilitychange', reset)
    }
  }, [openArchive, openMap, operate, station])
  useEffect(() => {
    const reset = () => {
      const v = input.current
      if (v.blocked || v.cancelTool) return
      if (v.station) faceStation(v)
      else v.pitch = 0
    }
    window.addEventListener('le:reset-camera', reset)
    return () => window.removeEventListener('le:reset-camera', reset)
  }, [])
  const walkButton = (key: string, event: PointerEvent<HTMLButtonElement>) => {
    event.preventDefault(); event.currentTarget.setPointerCapture(event.pointerId); input.current.keys.add(key)
  }
  const openEpilogue = () => {
    epilogueShownRef.current = true
    setEpilogueExitOnContinue(false)
    setOverlay('epilogue')
  }
  const back = () => {
    if (shouldPromptEpilogueOnBack(visit.fused, epilogueShownRef.current)) {
      epilogueShownRef.current = true
      setEpilogueExitOnContinue(true)
      setOverlay('epilogue')
      return
    }
    useExplorer.getState().returnToGateway()
  }
  return <CampusCanvas place="Royal Institution of Great Britain" date="1802" onRendererError={onRendererError} onSceneReady={onSceneReady} scene={<>
    <color attach="background" args={[night ? '#292c36' : '#c4cfd1']} />
    <hemisphereLight args={[night ? '#d7c3af' : '#fff4dc', night ? '#75634f' : '#c8b396', night ? 0.77 : 1.85]} />
    <directionalLight position={[1, 11, 2]} color={night ? '#ffc074' : '#fff1cb'} intensity={night ? 0.35 : 1.45} />
    <pointLight position={[0, 3.2, -3]} color={night ? '#ffb361' : '#fff0c9'} intensity={night ? 21 : 9} distance={14} />
    <pointLight position={[2, 3.1, -7.5]} color={night ? '#ffc482' : '#f1e2bd'} intensity={night ? 16 : 9} distance={10} />
    <DavyBuilding /><DavyStreetDoors input={input} reduced={reduced} />
    <WalkingMarker waypoint={waypoint} reduced={reduced} />
    <DavyApparatus run={run} inspection={inspection} quality={quality} reduced={reduced} controls={controls} input={input}
      onMiss={() => setMissedPosts(true)}
      onFolio={openArchive} />
    <DavyNavigation input={input} onLocation={onLocation} />
  </>}>
    <div className={styles.hud}>
      <header className={styles.header}><div className={styles.identity}>
        <button title="Return to tech tree" aria-label="Return to tech tree" onClick={back}><ChevronLeft size={21} /></button>
        <div><p>Albemarle Street · London · 1802</p><h1>Royal Institution</h1></div>
      </div><div className={styles.tools}>
        <button onClick={openMap} title="Building plan (G)" aria-label="Building plan"><Map size={18} /><span>Building plan</span></button>
        <button onClick={() => setOverlay('controls')} title="Visitor controls" aria-label="Visitor controls"><Settings size={17} /></button>
      </div></header>
      <ObjectiveCard objective={objective} room={room} station={station} run={run} visit={visit} input={input} waypoint={waypoint} onViewEpilogue={openEpilogue} />
      <div className={styles.stationArea}>
        <StationPanel key={station ?? 'walk'} station={station} run={run} inspect={inspection} onInspect={setInspection} controls={controls}
          missedPosts={missedPosts} face={() => faceStation(input.current)} openArchive={openArchive}
          slowMotion={slowMotion} changeSpeed={() => setSlowMotion((v) => !v)} />
      </div>
      <div className={styles.walkPad} aria-label="Walking controls">{arrows.map(({ key, label, Icon }) => <button key={key} aria-label={label} title={label} onClick={(e) => { if (e.detail === 0 && !input.current.blocked) input.current.tap = { key, time: 0.22 } }}
        onPointerDown={(e) => walkButton(key, e)} onPointerUp={() => input.current.keys.delete(key)} onPointerCancel={() => input.current.keys.delete(key)} onLostPointerCapture={() => input.current.keys.delete(key)}><Icon size={16} /></button>)}</div>
    </div>
    {overlay === 'map' && <HouseMap close={() => setOverlay(null)} position={mapPosition} target={objective.target} />}
    <DavyArchive open={overlay === 'archive'} close={() => setOverlay(null)} />
    <Dialog open={overlay === 'controls'} onOpenChange={(v) => { if (!v) setOverlay(null) }}><DialogContent className={styles.dialog}><DialogTitle>Visitor controls</DialogTitle><DialogDescription>Follow the gold diamond through the Royal Institution.</DialogDescription>
      <p>Walk with WASD or the on-screen arrows. Turn with the left and right arrows or drag to look around. Page Up and Page Down tilt the view. Press G for the floor plan.</p>
      <p>Approach a station to reveal its controls. E faces the apparatus or opens the nearby folio. Use Tab and Enter to handle the equipment, drag the tongs to place a specimen, or press Space at the bench to operate the contact.</p>
      <div className={styles.choices}>
        <button onClick={() => useExplorer.getState().toggleNight()}>{night ? <Sun size={15} /> : <Moon size={15} />}{night ? 'Use daylight' : 'Use candlelight'}</button>
        <button onClick={() => useExplorer.getState().setMuted(!muted)}>{muted ? <VolumeX size={15} /> : <Volume2 size={15} />}{muted ? 'Unmute' : 'Mute'}</button>
        <button onClick={() => { setOverlay(null); useExplorer.getState().setAchievementsOpen(true) }}><Trophy size={15} /> Achievements</button>
        <button onClick={() => { setOverlay(null); onOpenTextGuide() }}><BookOpen size={15} /> Text guide</button>
        {onReplayPrologue && <button onClick={() => { setOverlay(null); onReplayPrologue() }}><BookOpen size={15} /> Replay prologue</button>}
        {visit.fused && <button onClick={openEpilogue}><BookOpen size={15} /> Epilogue</button>}
      </div><fieldset><legend>Graphics quality</legend><div className={styles.choices}>{(['auto','low','medium','high'] as const).map((q) => <button key={q} aria-pressed={setting === q} onClick={() => useExplorer.getState().setQuality(q)}>{q}</button>)}</div></fieldset>
    </DialogContent></Dialog>
    <DavyBookendCurtain
      eraId="davy-1802"
      mode={overlay === 'epilogue' ? 'epilogue' : null}
      sceneReady
      exitOnContinue={epilogueExitOnContinue}
      onCompletePrologue={() => {}}
      onCloseEpilogue={() => setOverlay(null)}
      onReturnToGateway={() => {
        setOverlay(null)
        useExplorer.getState().returnToGateway()
      }}
    />
  </CampusCanvas>
}
