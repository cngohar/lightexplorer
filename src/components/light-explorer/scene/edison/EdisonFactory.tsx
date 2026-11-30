'use client'

import { lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { useReducedMotion } from 'framer-motion'
import { ArrowLeft, ArrowRight, Check, FlaskConical, Hand, LampDesk, MapPin, RotateCcw } from 'lucide-react'
import { DPR_BY_QUALITY, resolveInitialEffectiveQuality } from '@/lib/explorer-quality'
import type { EraId } from '@/lib/store/types'
import EraFreeLab from '../../ui/EraFreeLab'
import { CAMPUS_SCENARIOS } from './campus-scenarios'
import { useExplorer } from '@/lib/explorer-store'
import { leAudio } from '@/lib/explorer-audio'
import { unlockAchievement } from '@/lib/achievements'
import { createSafePointerEvents } from '@/lib/safe-canvas-events'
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
import LaboratoryRuntime, { clearBenchSelection, configureCampusCanvas } from '../LaboratoryRuntime'
import AudioDirector from '../AudioDirector'
import FactoryFloor, { type FactoryControls, type WalkTarget } from './FactoryFloor'
import { CampusMap, CampusRecords } from './CampusHud'
import { START, YARD_PATH, areaAt, entrance, type Building, type CampusArea, type CampusPoint } from './campus-layout'
import { demoFor, practiceAt, standAt, tongsAction, workSpot, type TongsLocation } from './campus-work'
import { finishAction, matchesAction, nextAction, SLOTS, type Action, type StationId } from './factory-work'

import { MenloDialog, MenloMap, MenloRecords, StationActions } from '../menlo/MenloHud'
import { INSPECT, INSPECT_NAMES, ROOM_NAMES, START as MENLO_START, canWalkMenlo, menloWorkSpot, nearWork, placeAt, stationRoom, workStand, type MenloFocus, type MenloRoom } from '../menlo/menlo-layout'
const TungstenLaboratory = lazy(() => import('../tungsten/TungstenLaboratory'))
const LangmuirLaboratory = lazy(() => import('../langmuir/LangmuirLaboratory'))
const FluorescentLaboratory = lazy(() => import('../fluorescent/FluorescentLaboratory'))

const MOVEMENT = new Set(['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'])
const INITIAL_QUALITY = resolveInitialEffectiveQuality()
const STATUS_BUTTON = 'inline-flex min-h-10 items-center gap-2 rounded-md border border-[#d1b58c]/45 bg-[#292219]/90 px-3 text-xs font-semibold text-[#fff0d2] transition hover:bg-[#503a28] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ffd48d]'
const WORK_BUTTON = 'inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-lg bg-[#ffd08a] px-4 text-sm font-bold text-[#2f2015] shadow-md transition hover:bg-[#ffdfa9] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#ffd08a] aria-disabled:cursor-wait aria-disabled:opacity-65 sm:w-auto'

export default function CampusGame({ era, onRendererError }: { era: EraId; onRendererError: () => void }) {
  const menlo = era === 'edison-1879'
  const scenario = CAMPUS_SCENARIOS[era]
  const { buildings, stations, orders, initial, names, toolName, toolTrial, practices, upstairs, year, place, date } = scenario
  const freeLabSpot = useMemo(() => standAt('test', -4.31, stations), [stations])
  const [shift, setShift] = useState(initial)
  const [animation, setAnimation] = useState<Action | null>(null)
  const [sample, setSample] = useState<Action | null>(null)
  const [tongs, setTongs] = useState<TongsLocation>('shopTongs')
  const [message, setMessage] = useState('')
  const [guided, setGuided] = useState(false)
  const [area, setArea] = useState<CampusArea>('yard')
  const [selected, setSelected] = useState<StationId | null>(null)
  const [records, setRecords] = useState(false)
  const [mapPosition, setMapPosition] = useState<CampusPoint | null>(null)
  const mapOpen = mapPosition !== null
  const [room, setRoom] = useState<MenloRoom>('yard')
  const focus = useExplorer((s) => s.menloFocus)
  const tour = useExplorer((s) => menlo ? s.tourStep : -1)
  const photo = useExplorer((s) => menlo && s.photoMode)
  const clean = useExplorer((s) => menlo && s.cleanUI)
  const build = useExplorer((s) => menlo && s.buildActive)
  const powered = useExplorer((s) => menlo && s.powered)
  const pumping = useExplorer((s) => menlo && s.vacuumRunning)
  const [fittedJob, setFittedJob] = useState(false)
  const pendingSpecimen = useRef<'october' | 'december' | null>(null)
  const liveShift = useRef(initial)
  const controls = useRef<FactoryControls>({ keys: new Set(), target: null, position: { ...(menlo ? MENLO_START : START) }, busy: false })
  const title = useRef<HTMLHeadingElement>(null)
  const quality = useExplorer((s) => s.effectiveQuality)
  const atBench = useExplorer((s) => !menlo && s.entered)
  const transitioning = useExplorer((s) => s.transitioning)
  const reducedMotion = useReducedMotion() ?? false
  const action = guided ? nextAction(shift, orders, names) : undefined
  const order = orders[shift.index]
  const station = action ? SLOTS[action.slot].station : null
  const carried = shift.held ? names[shift.held] : tongs === 'hand' ? toolName : null
  const done = shift.index === orders.length
  const disabled = Boolean(animation) || transitioning
  const spotFor = useCallback((a: Action) => menlo ? menloWorkSpot(a) : workSpot(a, stations), [menlo, stations])
  const leaveStation = useCallback(() => {
    const state = useExplorer.getState()
    if (state.menloFocus || state.tourStep >= 0) state.focusMenlo(null)
  }, [])

  useEffect(() => { title.current?.focus({ preventScroll: true }) }, [atBench, focus])

  const watchCanvas = useCallback((canvas: HTMLCanvasElement | null) => {
    if (!canvas) return
    canvas.addEventListener('webglcontextcreationerror', onRendererError)
    return () => canvas.removeEventListener('webglcontextcreationerror', onRendererError)
  }, [onRendererError])

  const walkTo = useCallback((target: WalkTarget) => {
    const state = useExplorer.getState()
    if ((!menlo && state.entered) || state.transitioning || controls.current.busy || (menlo && (state.photoMode || state.panel || state.achievementsOpen))) return
    if (menlo && !canWalkMenlo(target)) return
    if (menlo) leaveStation()
    setMessage('')
    controls.current.keys.clear()
    controls.current.target = target
  }, [leaveStation, menlo])

  const onArea = (location: CampusArea) => {
    setArea(location)
    setSelected(null)
  }
  const walkToDoor = (building: Building) => walkTo(entrance(building, upstairs))
  const useDoor = (building: Building) => {
    walkTo(areaAt(controls.current.position) === building ? { x: buildings[building].x, z: YARD_PATH + 0.4 } : entrance(building, upstairs))
  }
  const requestFreeLab = () => { if (!menlo) walkTo({ ...freeLabSpot, freeLab: true }) }
  const visit = useCallback((id: MenloFocus) => {
    if (useExplorer.getState().menloFocus === id) return
    pendingSpecimen.current = null
    walkTo({ ...INSPECT[id], focus: id })
  }, [walkTo])
  const arrive = useCallback((id: MenloFocus) => {
    const st = useExplorer.getState()
    st.focusMenlo(id)
    if (id === 'vacuum') st.setActiveTool('vacuum')
    if (id === 'filament') st.setActiveTool('power')
    if (id === 'trials') st.setTrialsGameOn(true)
    const specimen = pendingSpecimen.current
    pendingSpecimen.current = null
    if (id === 'test' && specimen) {
      st.loadMenloSpecimen(specimen)
      st.setActiveTool('power')
    }
  }, [])

  useEffect(() => {
    if (!menlo) return
    const load = () => {
      const st = useExplorer.getState()
      st.setPanel(null)
      if (st.menloFocus === 'test') {
        st.loadMenloSpecimen('october')
        st.setActiveTool('power')
      } else {
        visit('test')
        if (controls.current.target?.focus === 'test') pendingSpecimen.current = 'october'
      }
    }
    window.addEventListener('le:menlo-october', load)
    return () => window.removeEventListener('le:menlo-october', load)
  }, [menlo, visit])
  const enterFreeLab = useCallback(() => {
    const state = useExplorer.getState()
    if (menlo || state.entered || state.transitioning || controls.current.busy) return
    controls.current.keys.clear()
    controls.current.target = null
    state.enterLab()
  }, [menlo])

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

  const operate = useCallback((requested: Action) => {
    const input = controls.current
    const state = useExplorer.getState()
    if (input.busy || (!menlo && state.entered) || state.transitioning) return
    const spot = spotFor(requested)
    if ((menlo ? placeAt(input.position) !== placeAt(spot) : areaAt(input.position) !== areaAt(spot)) || !nearWork(input.position, spot)) return
    if (requested.index >= 0) {
      if (!guided || tongs === 'hand' || !matchesAction(nextAction(liveShift.current, orders, names), requested)) return
    } else if (guided) return
    else if (requested.part === 'tongs') {
      if (requested.verb === 'take' && (requested.slot !== tongs || liveShift.current.held)) return
      if (requested.verb === 'place' && tongs !== 'hand') return
    } else if (!demoFor(requested, practices, toolTrial) || (requested === toolTrial.action && tongs !== 'hand')) return
    input.busy = true
    input.target = null
    setMessage('')
    setSample(null)
    setAnimation(requested)
  }, [guided, menlo, names, orders, practices, spotFor, tongs, toolTrial])

  const queue = useCallback((next: Action) => walkTo({ ...spotFor(next), action: next }), [spotFor, walkTo])
  const request = () => { if (action) queue(action) }
  const selectBench = (id: StationId) => {
    if (guided && id === station) request()
    else if (menlo && (id === 'test' || id === 'vacuum' || id === 'filament')) visit(id)
    else {
      if (!guided) setSelected(id)
      walkTo(menlo ? workStand(id) : standAt(id, undefined, stations))
    }
  }

  const handleTongs = () => {
    if (disabled) return
    if (guided) { setMessage('Pause the lamp job to borrow practice tools.'); return }
    if (shift.held) { setMessage('Place the lamp part before picking up another tool.'); return }
    queue(tongs === 'hand'
      ? tongsAction(area === 'shop' ? 'shopTongs' : 'glassTongs', false, toolName)
      : tongsAction(tongs, true, toolName))
  }

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const state = useExplorer.getState()
      if ((!menlo && state.entered) || state.transitioning || records || mapOpen || event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey) return
      if (menlo && (state.panel || state.achievementsOpen || state.photoMode)) return
      if (event.target instanceof HTMLElement && event.target.closest('input, textarea, select, [contenteditable]')) return
      const input = controls.current
      const key = event.key.toLowerCase()
      if (menlo && key === 'escape' && (state.menloFocus || state.tourStep >= 0)) {
        if (state.selectedId || state.isolatedId) return
        leaveStation()
      } else if (MOVEMENT.has(key)) {
        event.preventDefault()
        if (!input.busy) {
          if (menlo) leaveStation()
          input.keys.add(key)
          input.target = null
          setMessage('')
        }
      } else if (key === 'e' && !event.repeat && !input.busy) {
        const near = (point: CampusPoint) => nearWork(input.position, point, 0.87)
        const current = guided ? nextAction(liveShift.current, orders, names) : undefined
        if (menlo) {
          if (state.menloFocus || state.tourStep >= 0) { leaveStation(); return }
          if (current && near(spotFor(current))) { operate(current); return }
          const inspect = (Object.keys(INSPECT) as MenloFocus[]).find((id) => near(INSPECT[id]))
          if (inspect) { arrive(inspect); return }
        } else if (near(freeLabSpot) && (!current || !near(spotFor(current)))) {
          enterFreeLab(); return
        }
        if (guided) {
          if (current && near(spotFor(current))) operate(current)
          else if (current) setMessage(`Walk up to the marked spot at ${stations[SLOTS[current.slot].station].name}.`)
          return
        }
        const candidates = practiceAt(menlo ? area : areaAt(input.position), practices, stations).map(({ action: practice }) => practice)
        if (tongs === 'hand') candidates.unshift(toolTrial.action)
        else if (!liveShift.current.held) candidates.unshift(tongsAction(tongs, true, toolName))
        const closest = candidates.map((candidate) => {
          const spot = spotFor(candidate)
          return { candidate, distance: nearWork(input.position, spot) ? Math.hypot(spot.x - input.position.x, spot.z - input.position.z) : Infinity }
        }).sort((a, b) => a.distance - b.distance)[0]
        if (closest && closest.distance <= 0.87) operate(closest.candidate)
        else setMessage('Walk up to a bench to work.')
      }
    }
    const onKeyUp = (event: KeyboardEvent) => { controls.current.keys.delete(event.key.toLowerCase()) }
    const clearKeys = () => { controls.current.keys.clear() }
    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('keyup', onKeyUp)
    window.addEventListener('blur', clearKeys)
    document.addEventListener('visibilitychange', clearKeys)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('keyup', onKeyUp)
      window.removeEventListener('blur', clearKeys)
      document.removeEventListener('visibilitychange', clearKeys)
    }
  }, [area, arrive, enterFreeLab, guided, leaveStation, mapOpen, menlo, operate, records, tongs, names, orders, practices, spotFor, stations, toolTrial, toolName, freeLabSpot])

  const complete = useCallback((completed: Action) => {
    if (completed.index < 0) {
      if (completed.part === 'tongs') setTongs(completed.verb === 'take' ? 'hand' : completed.slot === 'shopTongs' ? 'shopTongs' : 'glassTongs')
      else {
        setSample(completed)
        setMessage(demoFor(completed, practices, toolTrial)?.note ?? '')
      }
    } else {
      const next = finishAction(liveShift.current, completed, orders)
      liveShift.current = next
      setShift(next)
      if (menlo && next.index === orders.length) setFittedJob(true)
      if (era === 'incandescent-era' && next.index === orders.length) unlockAchievement('shift-1936')
      if (era === 'fluorescent' && next.index === orders.length) unlockAchievement('shift-1938')
    }
    if (completed.effect === 'seal' || completed.effect === 'light') leAudio.sealTing()
    else leAudio.buildTick()
    setAnimation(null)
    controls.current.busy = false
  }, [era, menlo, orders, practices, toolTrial])

  const toggleJob = () => {
    if (disabled || controls.current.busy) return
    if (tongs === 'hand') { setMessage('Set down the tongs before starting the lamp job.'); return }
    controls.current.target = null
    setSelected(null)
    setSample(null)
    setMessage('')
    setGuided(!guided)
  }
  const playAgain = () => {
    controls.current.target = null
    liveShift.current = initial
    setShift(initial)
    setMessage('')
  }
  const showRecords = (open: boolean) => {
    if (open) {
      controls.current.keys.clear()
      controls.current.target = null
    }
    setRecords(open)
  }
  const showMap = (open: boolean) => {
    if (open) {
      controls.current.keys.clear()
      controls.current.target = null
    }
    setMapPosition(open ? { ...controls.current.position } : null)
  }
  const practice = practiceAt(area, practices, stations).filter(({ action: demo }) => {
    const id = SLOTS[demo.slot].station
    return (!menlo || stationRoom(id) === room) && (!selected || id === selected)
  })
  const localFocus = (Object.keys(INSPECT) as MenloFocus[]).filter((id) => placeAt(INSPECT[id]) === room)
  const intro = shift.index === 0 && !shift.held

  return (
    <main className="absolute inset-0 isolate overflow-hidden bg-[#27221b] text-[#fff1d5]" aria-label={place + ' campus, ' + date}>
      <div className="absolute inset-0">
        <Canvas
          ref={watchCanvas}
          shadows="percentage"
          dpr={DPR_BY_QUALITY[quality]}
          camera={{ fov: 43, near: 0.05, far: 125 }}
          gl={{ antialias: INITIAL_QUALITY !== 'low', alpha: false, stencil: false, powerPreference: 'high-performance' }}
          events={createSafePointerEvents}
          onCreated={configureCampusCanvas}
          onPointerMissed={clearBenchSelection}
          role="img"
          aria-label={atBench ? 'Interactive 3D Free Lab at ' + place : 'Walkable 3D ' + place + ' campus'}
        >
          <LaboratoryRuntime />
          {atBench && (era === 'tungsten'
            ? <TungstenLaboratory /> : era === 'fluorescent'
              ? <FluorescentLaboratory /> : <LangmuirLaboratory incandescent={era === 'incandescent-era'} />)}
          <FactoryFloor scenario={scenario} shift={shift} action={action} animation={animation} sample={sample} tongs={tongs} area={area}
            controls={controls} reducedMotion={reducedMotion} atBench={atBench}
            onRequest={request} onBench={selectBench} onTongs={handleTongs} onOperate={operate} onFinish={complete}
            onDoor={useDoor} onArea={onArea} onRequestFreeLab={requestFreeLab} onEnterFreeLab={enterFreeLab}
            menlo={menlo ? { room, onRoom: setRoom, onVisit: visit, onArrive: arrive, walk: walkTo, blocked: mapOpen || records } : undefined} />
        </Canvas>
      </div>
      {menlo && <>
        <Hud onMap={() => showMap(true)} busy={disabled} />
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
          <MenloRecords room={room} scenario={scenario} />
        </MenloDialog>
      </>}
      {atBench && era !== 'edison-1879' ? <>
        <h1 ref={title} tabIndex={-1} className="sr-only">Free Lab · {buildings.lab.name}</h1>
        <EraFreeLab era={era} onReturnToCampus={returnToCampus} />
      </> : !(menlo && (clean || photo || tour >= 0)) && (
        <>
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(24,19,15,0.8),transparent_24%,transparent_69%,rgba(24,19,15,0.84))]" />
          <header className={`pointer-events-none absolute inset-x-0 flex items-start justify-between gap-2 p-3 sm:p-6 lg:px-10 ${menlo ? 'top-20 max-[360px]:top-27 sm:top-19 lg:top-12' : 'top-0'}`}>
            <div className="min-w-0">
              <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#ffd394] sm:text-xs">{place} · {date}</p>
              <h1 tabIndex={-1} ref={title} className="mt-0.5 font-serif text-[clamp(1.4rem,4.1vw,2.8rem)] leading-none tracking-tight focus:outline-none">
                {menlo ? focus ? INSPECT_NAMES[focus] : ROOM_NAMES[room] : area === 'yard' ? scenario.yard : buildings[area].name}
              </h1>
              <div className="pointer-events-auto mt-2 flex flex-wrap gap-1.5 sm:mt-3 sm:gap-2">
                {!menlo && <button type="button" className={STATUS_BUTTON} disabled={transitioning} onClick={() => useExplorer.getState().returnToGateway()}>
                  <ArrowLeft className="size-4 shrink-0" aria-hidden="true" /> Timeline
                </button>}
                {!menlo && <button type="button" className={STATUS_BUTTON} disabled={disabled} onClick={requestFreeLab}>
                  <FlaskConical className="size-4 shrink-0" aria-hidden="true" /> Free Lab
                </button>}
                {(!menlo || !focus) && <button type="button" className={STATUS_BUTTON} disabled={disabled} onClick={toggleJob}>
                  <LampDesk className="size-4 shrink-0" aria-hidden="true" />
                  {guided ? 'Explore & practice' : intro ? 'Build the ' + year + ' lamp' : done ? 'View completed job' : 'Resume lamp job'}
                </button>}
                {menlo && !focus && <button type="button" className={STATUS_BUTTON} onClick={() => showRecords(true)}>Campus records</button>}
                {menlo && (powered || pumping) && <span role="status" className="self-center rounded-md bg-[#292219]/90 px-2 py-1 text-xs text-[#ffe1af]">
                  {[powered ? 'Test lamp on' : '', pumping ? 'Pump running' : ''].filter(Boolean).join(' · ')}
                </span>}
              </div>
            </div>
            {!menlo && <CampusMap scenario={scenario} controls={controls} area={area} next={station ?? undefined} onDoor={walkToDoor}
              onExit={() => { if (area !== 'yard') walkTo({ x: buildings[area].x, z: YARD_PATH + 0.4 }) }}
              onRecords={() => showRecords(true)} onBench={selectBench} />}
          </header>
          {!focus && <footer className="pointer-events-none absolute inset-x-0 bottom-0 p-2.5 sm:p-5 lg:px-10">
            {guided && action && station && order ? (
              <section aria-label={year + ' lamp job'} className="pointer-events-auto mx-auto grid max-w-3xl gap-2 rounded-xl border border-[#c49b63]/75 bg-[#272017]/95 px-3.5 py-2.5 shadow-2xl sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end sm:gap-5 sm:px-5 sm:py-3">
                <div className="min-w-0">
                  <p className="flex items-center justify-between gap-3 text-[10px] font-bold uppercase tracking-[0.12em] text-[#ffd48d] sm:text-xs">
                    <span>Lamp job · {order.phase}</span><span className="tabular-nums">{shift.index + 1} / {orders.length}</span>
                  </p>
                  <div className="mt-1 h-1 overflow-hidden rounded bg-[#68533a]" aria-hidden="true">
                    <div className="h-full rounded bg-[#ffca79]" style={{ width: `${100 * shift.index / orders.length}%` }} />
                  </div>
                  <h2 aria-live="polite" className="mt-1 font-serif text-[clamp(1.03rem,3vw,1.36rem)] leading-tight">{action.label}</h2>
                  <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-[#e9d3b3]">
                    <span className="inline-flex items-center gap-1"><MapPin className="size-3" aria-hidden="true" />{menlo ? ROOM_NAMES[stationRoom(station)] : buildings[stations[station].building].name} · {stations[station].name}</span>
                    {carried && <span className="inline-flex items-center gap-1"><Hand className="size-3" aria-hidden="true" />Carrying {carried.toLowerCase()}</span>}
                  </p>
                  {order.kind === 'work' && <p className={era === 'fluorescent' ? 'mt-1 text-xs text-[#e0c7a7]' : 'mt-1 hidden text-xs text-[#e0c7a7] sm:block'}>{order.description}</p>}
                  <p role="status" className="mt-1 text-[11px] text-[#efcd9c]">{message || (animation ? 'Working…' : 'WASD, arrows, or tap to walk · E or tap at the work spot')}</p>
                </div>
                <button type="button" aria-disabled={disabled} className={WORK_BUTTON} onClick={request} aria-label={action.label}>
                  {animation ? 'Working…' : 'Walk to the work spot'} <ArrowRight className="size-4" aria-hidden="true" />
                </button>
              </section>
            ) : guided && done ? (
              <section aria-label="Shift complete" className="pointer-events-auto mx-auto max-w-lg rounded-xl border border-[#d5a66b] bg-[#272017]/95 px-5 py-4 shadow-2xl">
                <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-[#ffd48d]"><Check className="size-4" aria-hidden="true" /> Lamp test passed</p>
                <h2 aria-live="polite" className="mt-1 font-serif text-2xl">{scenario.finish}</h2>
                <p className="mt-1 text-sm text-[#ebd4b5]">{scenario.result}</p>
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <button type="button" onClick={playAgain} className={STATUS_BUTTON}><RotateCcw className="size-4" aria-hidden="true" /> Build another</button>
                  <a className={STATUS_BUTTON} href={scenario.artifact} target="_blank" rel="noreferrer"><LampDesk className="size-4" aria-hidden="true" /> {era === 'incandescent-era' ? 'See the patent drawing' : era === 'fluorescent' ? 'See the Mazda F sales kit' : 'See the historical lamp'}</a>
                </div>
              </section>
            ) : (
              <section aria-label="Free roam and practice" className="pointer-events-auto mx-auto max-w-3xl rounded-xl border border-[#c49b63]/65 bg-[#272017]/95 px-3.5 py-2.5 shadow-xl sm:px-5 sm:py-3">
                <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                  <h2 className="font-serif text-lg">{selected ? stations[selected].name : area === 'yard' ? 'Explore the campus' : 'Practice at a bench'}</h2>
                  {carried && <span className="inline-flex items-center gap-1 text-xs text-[#ffd48d]"><Hand className="size-3" aria-hidden="true" />Carrying {carried.toLowerCase()}</span>}
                  {selected && <button className="min-h-8 px-1 text-xs underline underline-offset-2" type="button" onClick={() => setSelected(null)}>All benches</button>}
                </div>
                <p role="status" className="mt-0.5 text-[11px] text-[#efcd9c]">{message || (animation ? 'Working…' : area === 'yard' ? 'Walk to any door or choose a building on the map.' : 'Tap a bench or choose a tool to practice.')}</p>
                {((menlo ? room !== 'yard' : area !== 'yard') || tongs === 'hand') && (
                  <div className="mt-2 flex max-h-[26dvh] flex-wrap gap-1.5 overflow-y-auto">
                    {menlo && localFocus.map((id) => <button key={id} type="button" className={STATUS_BUTTON} onClick={() => visit(id)}>{INSPECT_NAMES[id]}</button>)}
                    {practice.map(({ action: demo }) => <button key={demo.label} type="button" className={STATUS_BUTTON} disabled={disabled} onClick={() => queue(demo)}>{demo.label}</button>)}
                    {(tongs === 'hand' || (tongs === 'shopTongs' && area === 'shop') || (tongs === 'glassTongs' && area === 'glass')) &&
                      <button type="button" className={STATUS_BUTTON} disabled={disabled} onClick={handleTongs}>{tongs === 'hand' ? 'Set down the ' + toolName : 'Pick up ' + toolName}</button>}
                    {tongs === 'hand' && <button type="button" className={STATUS_BUTTON} disabled={disabled} onClick={() => queue(toolTrial.action)}>{toolTrial.action.label}</button>}
                    {sample && <button type="button" className={STATUS_BUTTON} disabled={disabled} onClick={() => { setSample(null); setMessage('') }}>Clear sample</button>}
                    {(menlo ? room !== 'yard' : area !== 'yard') && <button type="button" className={STATUS_BUTTON} disabled={disabled} onClick={() => walkTo(menlo ? MENLO_START : area !== 'yard' ? { x: buildings[area].x, z: YARD_PATH + 0.4 } : START)}>Return to the yard</button>}
                  </div>
                )}
              </section>
            )}
          </footer>}
          {!menlo && <CampusRecords scenario={scenario} open={records} onOpenChange={showRecords} />}
        </>
      )}
      <AudioDirector />
    </main>
  )
}
