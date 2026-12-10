'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { useRuntimeReducedMotion } from '@/lib/motion-preference'
import { hasOpenDialog } from '@/components/ui/dialog'
import { useExplorer } from '@/lib/explorer-store'
import { leAudio } from '@/lib/explorer-audio'
import { unlockAchievement } from '@/lib/achievements'
import { recordLabMilestone } from '@/lib/lab-milestones'
import { prepareCharge } from '../voltaic/battery-charge'
import { workSpot } from '../campus/visitor-work'
import { useBatteryPour } from '../voltaic/HandledJug'
import { DAVY_JUG, troughPourSpot } from './DavyBattery'
import { SPECIMEN_IDS, type Inspection } from '@/data/davy-era'
import CampusCanvas from '../campus/CampusCanvas'
import { HouseControls, HouseHeader, HouseScene, useHouseKeys, WalkingPad } from './DavyHouse'
import { DavyApparatus } from './DavyApparatus'
import { faceStation, streetArrival } from './DavyNavigation'
import { CoatedJarNote, DavyArchive, HouseMap, StationPanel } from './DavyHud'
import { STREET, type StationId } from './davy-layout'
import { NEW_VISIT, davyObjective } from './davy-objectives'
import { ObjectiveCard } from './DavyObjective'
import type { Landmark } from './davy-route'
import { advanceDavy, chooseSpecimen, closeOrOpen, isActive, newExperiment, seatSpecimen, toggleLink, togglePour, turnClamp, LINKS, TROUGHS, type DavyControls, type TroughId } from './davy-simulation'
import { DavyBookendCurtain } from './DavyBookendCurtain'
import { shouldOpenEpilogueOnExit, shouldPromptEpilogueOnBack } from './davy-bookends'
import styles from './DavyCampus.module.css'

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
  const [overlay, setOverlay] = useState<'epilogue' | 'map' | 'archive' | 'controls' | 'jar' | null>(null)
  const [epilogueExitOnContinue, setEpilogueExitOnContinue] = useState(false)
  const epilogueShownRef = useRef(false)
  const prevLeftRef = useRef(visit.left)
  const [mapPosition, setMapPosition] = useState({ x: 0, y: 0, z: 0 })
  const [missedPosts, setMissedPosts] = useState(false)
  const [slowMotion, setSlowMotion] = useState(true)
  const quality = useExplorer((s) => s.effectiveQuality)
  const cabinet = useExplorer((s) => s.achievementsOpen), transitioning = useExplorer((s) => s.transitioning)
  const reduced = useRuntimeReducedMotion()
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
  const work = arrival.work
  const startPour = useCallback((id: TroughId) => setRun(r => togglePour(r, id)), [])
  const stopPour = useCallback(() => setRun(r => r.pouring ? { ...r, pouring: null } : r), [])
  const pour = useBatteryPour(work, run, 'wood', DAVY_JUG, troughPourSpot, startPour, stopPour)
  const operate = useCallback(() => {
    if (!atStation('stage') || closeOrOpen(run) === run) return
    work.handle(workSpot(0.28, 1.20, -2.18), () => {
      leAudio.switchClick(!run.closed)
      setRun(closeOrOpen)
    })
  }, [atStation, run, work])
  const controls: DavyControls = {
    examineJar() {
      if (atStation('battery')) setOverlay('jar')
    },
    prepare(action) {
      if (!atStation('battery')) return
      const spot = action.type === 'plates' ? workSpot((TROUGHS.indexOf(action.bank) - 1.5) * 0.64, 1.06, -7.175)
        : action.type === 'draw' ? DAVY_JUG : workSpot(-0.34 + (action.measure === 'nitric' ? 0.157 : 0), 1.33, -8.09, Math.PI)
      work.handle(spot, () => setRun(r => prepareCharge(r, 'wood', action)))
    },
    pour(id) {
      if (atStation('battery')) pour(id)
    },
    link(id) {
      if (!atStation('battery')) return
      const index = LINKS.indexOf(id)
      const spot = index === 1 ? workSpot(1.22, 1.18, -7.57, Math.PI / 2) : workSpot(0, 1.18, index ? -7.34 : -7.79, index ? 0 : Math.PI)
      work.handle(spot, () => { leAudio.buildTick(); setRun(r => toggleLink(r, id)) })
    },
    choose(id) {
      if (!atStation('tray')) return
      setMissedPosts(false)
      work.handle(workSpot(4.75 + 0.4 * SPECIMEN_IDS.indexOf(id), 1.08, -7.69), () => {
        leAudio.buildTick(); setRun(r => chooseSpecimen(r, id))
      })
    },
    place() {
      if (!atStation('stage') || !run.specimen || run.seated) return
      setMissedPosts(false)
      work.handle(workSpot(0, 1.17, -2.12), () => { leAudio.buildTick(); setRun(seatSpecimen) })
    },
    clamp(id) {
      if (!atStation('stage') || !run.seated || run.spent) return
      work.handle(workSpot(id === 'Left' ? -0.08 : 0.08, 1.22, -2.12), () => {
        leAudio.buildTick(); setRun(r => turnClamp(r, id))
      })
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
      v.work.cancel()
      v.cancelTool?.()
      setRun((r) => r.pouring ? { ...r, pouring: null } : r)
    }
  }, [overlay, externalOverlay, cabinet, transitioning])
  useHouseKeys(input, openMap, openArchive, operate)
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
  return <CampusCanvas place="Royal Institution of Great Britain" date="1802" onRendererError={onRendererError} onSceneReady={onSceneReady} scene={<HouseScene input={input} work={arrival.work} waypoint={waypoint} reduced={reduced} onLocation={onLocation}>
    <DavyApparatus work={work} run={run} inspection={inspection} quality={quality} reduced={reduced} slowMotion={slowMotion} controls={controls} input={input}
      onMiss={() => setMissedPosts(true)}
      onFolio={openArchive} />
  </HouseScene>}>
    <div className={styles.hud}>
      <HouseHeader date="1802" title="Royal Institution" back={back} openMap={openMap} openControls={() => setOverlay('controls')} />
      <ObjectiveCard objective={objective} room={room} station={station} run={run} visit={visit} input={input} waypoint={waypoint} onViewEpilogue={openEpilogue} />
      <div className={styles.stationArea}>
        <StationPanel work={work} key={station ?? 'walk'} station={station} run={run} inspect={inspection} onInspect={setInspection} controls={controls}
          missedPosts={missedPosts} face={() => faceStation(input.current)} openArchive={openArchive}
          slowMotion={slowMotion} changeSpeed={() => setSlowMotion((v) => !v)} />
      </div>
      <WalkingPad input={input} />
    </div>
    {overlay === 'map' && <HouseMap close={() => setOverlay(null)} position={mapPosition} target={objective.target} />}
    <DavyArchive open={overlay === 'archive'} close={() => setOverlay(null)} />
    {overlay === 'jar' && <CoatedJarNote close={() => setOverlay(null)} />}
    {overlay === 'controls' && <HouseControls close={() => setOverlay(null)} onOpenTextGuide={onOpenTextGuide}
      onReplayPrologue={onReplayPrologue} openEpilogue={visit.fused ? openEpilogue : undefined}
      benchHelp="Drag the tongs to place a specimen, or press Space at the bench to operate the contact." />}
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
