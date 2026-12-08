'use client'

/**
 * FilamentTrialsCard — the OPT-IN 1879 game: "The Great Filament
 * Trials". Opened only from the 1879 mode bar's "Filament trials"
 * button; closing it stops everything and the lab behaves exactly as
 * before. Nobody is ever forced to play.
 *
 * The play, in three beats (all documented Menlo Park history):
 *  1. PICK a documented material or a clearly marked game stand-in.
 *  2. CARBONIZE — press-and-hold the furnace feed; the strip sweeps
 *     dark → cherry-red → orange → white. Release inside the
 *     cherry-red window for a sound filament; early = brittle
 *     (shorter life), past the window = crumbled to powder (retry).
 *  3. BURN TEST — pick the bench voltage and close the circuit. The
 *     hours counter spins on an accelerated rig (100 V = gentle,
 *     110 V = model reference, 125 V = greedy); random flicker events must
 *     be eased within their window or the filament takes a wear spike.
 *     Conclude any time to bank the hours — or ride it to the burnout.
 *
 * Records (best credited hours, tests run, burnouts) persist in
 * localStorage via lib/filament-trials.ts. Burn-test visuals drive the
 * non-reactive `liveTrials` channel so the exhibit lamp glows with the
 * trial current while a test runs; the store itself stays silent.
 *
 * Chrome (shell, header, meters, buttons, notes) comes from the shared
 * card kit — the same primitives as the sinter challenge and tours.
 */

import { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { FlaskConical, RotateCcw, Trophy, Wind, Zap } from 'lucide-react'
import { liveTrials, useExplorer } from '@/lib/explorer-store'
import { unlockAchievement } from '@/lib/achievements'
import { recordLabMilestone } from '@/lib/lab-milestones'
import { leAudio } from '@/lib/explorer-audio'
import { NOVEMBER_NO40_OHMS, TRIAL_CANDIDATES, TRIAL_CATEGORIES, type TrialCandidate, type TrialCategory } from '@/data/trial-candidates'
import { menloMaterialLock } from '@/lib/menlo-progress'
import { getSources } from '@/data/sources'
import {
  formatBurnHours,
  loadTrialsRecord,
  recordTrialsRun,
  STAGED_BAKE,
  STAGED_TOLERANCE,
  sampleTrialProfile,
  TRIAL_FAILURES,
  type TrialsRecord,
} from '@/lib/filament-trials'
import {
  PeriodCard,
  CardHeader,
  CardProse,
  MeterRow,
  FillMeter,
  CardButton,
  NoteBox,
  NoteTitle,
  CardFootnote,
} from './card-kit'
import TrialLogbook from './TrialLogbook'

// ── Tuning ───────────────────────────────────────────────────

const VOLTAGE_OPTS = [100, 110, 125] as const
type TestVoltage = (typeof VOLTAGE_OPTS)[number]

/** Accelerated-rig hours per real second, per bench voltage. */
const HOUR_RATE: Record<TestVoltage, number> = { 100: 1.6, 110: 3.2, 125: 5.5 }
/** Condition wear multiplier (110 V is the simulation's reference setting). */
const WEAR_MULT: Record<TestVoltage, number> = { 100: 0.7, 110: 1, 125: 2.9 }
/** Trial-lamp glow factor while burning. */
const GLOW_K: Record<TestVoltage, number> = { 100: 0.62, 110: 0.8, 125: 1.0 }
/** Trial-lamp heat (glow tint) while burning. */
const HEAT: Record<TestVoltage, number> = { 100: 0.52, 110: 0.7, 125: 0.92 }
/** Flicker-event frequency multiplier. */
const EVENT_MULT: Record<TestVoltage, number> = { 100: 1.3, 110: 1, 125: 0.55 }

/** Strip position past which the charge crumbles to powder. */
const CRUMBLE_AT = 0.94
/** Releases below this charge are a mis-tap, not a bake — stay in the
 *  phase and coach the hold instead of silently resolving the run. */
const MISFIRE_TEMP = 0.12
/** Flicker-event warning window (seconds to ease the current). */
const EVENT_WINDOW = 2.6

const rand = (a: number, b: number) => a + Math.random() * (b - a)
const damp = (cur: number, target: number, lambda: number, dt: number) =>
  cur + (target - cur) * (1 - Math.exp(-lambda * dt))

type Phase = 'pick' | 'bake' | 'mount' | 'ready' | 'test' | 'result'
const FILTERS = ['All', 'Untested', 'Staged bake'] as const

interface BakeMirror {
  temp: number
  holding: boolean
}

interface TestMirror {
  hours: number
  condition: number
  /** Remaining seconds of the current flicker warning (0 = none). */
  eventT: number
  ended: boolean
  resistance?: number | null
}

interface RunResult {
  hours: number
  burnedOut: boolean
  isBest: boolean
  record: TrialsRecord
  candidate: TrialCandidate
  quality: number
  grade: string
  voltage: TestVoltage
  failureReason?: string
}

/** One-line verdict stamped on the carbonized filament. */
function gradeFor(temp: number, candidate: TrialCandidate): { quality: number; grade: string } {
  const dist = Math.abs(temp - candidate.bakeCenter)
  if (dist <= candidate.bakeHalf) {
    return { quality: 1, grade: 'Perfect cherry-red' }
  }
  if (temp < candidate.bakeCenter) {
    const q = Math.max(0.35, 1 - ((candidate.bakeCenter - temp) / candidate.bakeCenter) * 1.3)
    return { quality: q, grade: 'A shade pale — brittle, but it holds' }
  }
  const q = Math.max(0.55, 1 - ((temp - candidate.bakeCenter) / (CRUMBLE_AT - candidate.bakeCenter)) * 1.2)
  return { quality: q, grade: 'Near ash — crumbly, but it holds' }
}

/** Live furnace-charge word (and urgency color) for the strip readout. */
function bakeStatus(temp: number, candidate: TrialCandidate): { word: string; cls: string } {
  if (temp <= 0.001) return { word: 'cold', cls: 'text-[#8a7a62]' }
  if (Math.abs(temp - candidate.bakeCenter) <= candidate.bakeHalf)
    return { word: 'CHERRY WINDOW', cls: 'text-[#a83a1a]' }
  if (temp < candidate.bakeCenter) return { word: 'dark red', cls: 'text-[#8a5a20]' }
  if (temp < 0.8) return { word: 'orange', cls: 'text-[#b05a1a]' }
  if (temp < CRUMBLE_AT) return { word: 'WHITE — release!', cls: 'text-[#a83a1a]' }
  return { word: 'ash!', cls: 'text-[#a83a1a]' }
}

export default function FilamentTrialsCard({ onCandidate, onClose, sootSample, covered }: {
  onCandidate: (candidate: TrialCandidate | null) => void; onClose: () => void; sootSample: boolean; covered: boolean
}) {
  const trialsGameOn = useExplorer((s) => s.trialsGameOn)
  const cleanUI = useExplorer((s) => s.cleanUI)
  const progress = useExplorer((s) => s.menloProgress)

  const [phase, setPhase] = useState<Phase>('pick')
  const [candidate, setCandidate] = useState<TrialCandidate | null>(null)
  const [category, setCategory] = useState<TrialCategory>(TRIAL_CATEGORIES[0])
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>('All')
  const [bake, setBake] = useState<BakeMirror>({ temp: 0, holding: false })
  const [voltage, setVoltage] = useState<TestVoltage>(110)
  const [test, setTest] = useState<TestMirror>({ hours: 0, condition: 1, eventT: 0, ended: false })
  const [result, setResult] = useState<RunResult | null>(null)
  const [record, setRecord] = useState<TrialsRecord | null>(null)
  /** Bake verdict mirrored for the mount-beat stamp. */
  const [grade, setGrade] = useState('')
  /** A too-quick tap — coach the hold instead of resolving. */
  const [tapHint, setTapHint] = useState(false)
  /** The hold pad pulses until the visitor holds it once per material. */
  const [heldOnce, setHeldOnce] = useState(false)
  const [bakeStage, setBakeStage] = useState(0)

  // Latest-value refs for the rAF loops (never re-subscribe on mirror updates).
  const holding = useRef(false)
  const bakeTemp = useRef(0)
  const stageRef = useRef(0)
  const voltageRef = useRef<TestVoltage>(110)
  const qualityRef = useRef(1)
  const gradeRef = useRef('Perfect cherry-red')
  const testRef = useRef({ hours: 0, condition: 1, eventT: 0, nextEvent: 0, ended: false, burnedOut: false, recorded: false, atReferenceVoltage: true })
  const materialGroups = useRef<HTMLSelectElement>(null)
  const filtered = TRIAL_CANDIDATES.filter((c) => c.category === category &&
    (filter === 'All' || (filter === 'Untested' ? !record?.byMaterial[c.id] : c.staged)))

  // Fresh record read on each opening; a fresh card also resets the run.
  useEffect(() => {
    setPhase('pick')
    liveTrials.failure = null
    onCandidate(null)
    if (!trialsGameOn) return
    setRecord(loadTrialsRecord())
    setCandidate(null)
    setResult(null)
    setGrade('')
    setTapHint(false)
    setHeldOnce(false)
    setBake({ temp: 0, holding: false })
    setTest({ hours: 0, condition: 1, eventT: 0, ended: false })
  }, [trialsGameOn, onCandidate])

  // The mis-tap coaching hint clears itself.
  useEffect(() => {
    if (!tapHint) return
    const t = setTimeout(() => setTapHint(false), 2600)
    return () => clearTimeout(t)
  }, [tapHint])

  // ── Beat 2: carbonization ──────────────────────────────────
  useEffect(() => {
    if (!trialsGameOn || phase !== 'bake' || !candidate) return
    bakeTemp.current = 0
    stageRef.current = 0
    setBakeStage(0)
    holding.current = false
    let raf = 0
    let last = performance.now()
    let acc = 0
    // 0.25 s catch-up cap (SimulationRunner convention): game time stays
    // honest down to ~4 fps software renderers without teleporting after
    // a background-tab pause.
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick)
      const dt = Math.max(0, Math.min(0.25, (now - last) / 1000))
      last = now
      if (holding.current) {
        bakeTemp.current = Math.min(1, bakeTemp.current + candidate.bakeSpeed * dt)
        const limit = candidate.staged ? STAGED_BAKE[stageRef.current].target + STAGED_TOLERANCE : CRUMBLE_AT
        if (bakeTemp.current >= limit) {
          const failureReason = candidate.staged ? 'Yellow oil and white smoke. The carbon snapped at the platinum junction.' : 'The charge ran past the cherry-red window and crumbled.'
          const grade = candidate.staged ? 'Rapid heating broke the carbon' : 'Crumbled to powder'
          const { record } = recordTrialsRun({ hours: 0, materialId: candidate.id, voltage: null, grade, burnedOut: false, failureReason })
          holding.current = false
          leAudio.burnout()
          liveTrials.furnace = 0
          setBake({ temp: limit, holding: false })
          setPhase('result')
          setRecord(record)
          setResult({
            hours: 0,
            burnedOut: false,
            isBest: false,
            record,
            candidate,
            quality: 0,
            grade,
            voltage: voltageRef.current,
            failureReason,
          })
          return
        }
      }
      // The stove answers the visitor's hand (damped on the scene side).
      liveTrials.furnace = bakeTemp.current
      acc += dt
      if (acc > 1 / 30) {
        acc = 0
        setBake({ temp: bakeTemp.current, holding: holding.current })
      }
    }
    raf = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(raf)
      holding.current = false
      // Leaving the bake (mount / close / era switch) banks the fire —
      // the stove settles on its own scene-side damping.
      liveTrials.furnace = 0
    }
  }, [phase, candidate, trialsGameOn])

  /** Release of the furnace feed resolves the carbonization grade. */
  const resolveBake = (down: boolean) => {
    holding.current = down
    if (down || phase !== 'bake' || !candidate) return
    if (candidate.staged) {
      if (bakeTemp.current < STAGED_BAKE[stageRef.current].target - STAGED_TOLERANCE) {
        setTapHint(true)
        return
      }
      if (stageRef.current < STAGED_BAKE.length - 1) {
        // The temperature holds here until the visitor advances the furnace feed.
        bakeTemp.current = STAGED_BAKE[stageRef.current].target
        setTapHint(false)
        setBakeStage(++stageRef.current)
        setBake({ temp: bakeTemp.current, holding: false })
        return
      }
      if (candidate.profile === 'bake-break') {
        const grade = 'Tarred cotton broke during carbonizing'
        const { reason: failureReason } = TRIAL_FAILURES['bake-break']
        const { record } = recordTrialsRun({ hours: 0, materialId: candidate.id, voltage: null, grade, burnedOut: false, failureReason })
        leAudio.burnout()
        liveTrials.failure = 'bake-break'
        setRecord(record)
        setResult({ hours: 0, burnedOut: false, isBest: false, record, candidate, quality: 0, grade, voltage: voltageRef.current, failureReason })
        setPhase('result')
        return
      }
      qualityRef.current = 1
      gradeRef.current = 'Staged bake'
      setGrade(gradeRef.current)
      setPhase('mount')
      return
    }
    if (bakeTemp.current < MISFIRE_TEMP) {
      // A tap is not a bake — coach the hold, keep the run alive.
      bakeTemp.current = 0
      liveTrials.furnace = 0
      setBake({ temp: 0, holding: false })
      setTapHint(true)
      return
    }
    if (bakeTemp.current < CRUMBLE_AT) {
      const { quality, grade } = gradeFor(bakeTemp.current, candidate)
      qualityRef.current = quality
      gradeRef.current = grade
      setGrade(grade)
      setBake({ temp: bakeTemp.current, holding: false })
      setPhase('mount')
    }
  }

  // ── Beat 2½: mount & evacuate (brief choreographed pause) ──
  useEffect(() => {
    if (!trialsGameOn || phase !== 'mount') return
    const stopTrialPump = () => {
      if (!useExplorer.getState().vacuumRunning) leAudio.pumpStop()
    }
    if (!useExplorer.getState().vacuumRunning) leAudio.pumpStart()
    const t = setTimeout(() => {
      stopTrialPump()
      leAudio.sealTing()
      setPhase('ready')
    }, 1700)
    return () => {
      clearTimeout(t)
      stopTrialPump()
    }
  }, [phase, trialsGameOn])

  // ── Beat 3: the burn test ──────────────────────────────────
  useEffect(() => {
    if (!trialsGameOn || phase !== 'test' || !candidate) return

    const gs = testRef.current
    gs.hours = 0
    gs.condition = 1
    gs.eventT = 0
    gs.nextEvent = rand(6, 12) * EVENT_MULT[voltageRef.current]
    gs.ended = false
    gs.burnedOut = false
    gs.recorded = false
    gs.atReferenceVoltage = true

    liveTrials.active = true
    liveTrials.glow = 0
    liveTrials.heat = 0
    // Reduced-motion visitors get a steady, calm trial lamp (sampled
    // once per run, not per frame).
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches

    let raf = 0
    let last = performance.now()
    let acc = 0
    let elapsed = 0
    let failureReason: string | undefined
    const profile = candidate.profile

    const finish = () => {
      if (gs.recorded) return
      gs.recorded = true
      if (gs.burnedOut) leAudio.burnout()
      const res = recordTrialsRun({
        hours: gs.hours,
        materialId: candidate.id,
        burnedOut: gs.burnedOut,
        grade: gradeRef.current,
        voltage: voltageRef.current,
        atReferenceVoltage: gs.atReferenceVoltage,
        failureReason,
      })
      setRecord(res.record)
      if (res.isBest) unlockAchievement('trials-record')
      if (candidate.id === 'carbon-bamboo' || candidate.id === 'bamboo-splint') recordLabMilestone('bamboo-1880')
      setResult({
        hours: gs.hours,
        burnedOut: gs.burnedOut,
        isBest: res.isBest,
        record: res.record,
        candidate,
        quality: qualityRef.current,
        grade: gradeRef.current,
        voltage: voltageRef.current,
        failureReason,
      })
      setPhase('result')
    }

    const tick = (now: number) => {
      raf = requestAnimationFrame(tick)
      // Same 0.25 s catch-up cap as the bake loop / SimulationRunner:
      // honest game time down to ~4 fps, still safe after tab pauses.
      const dt = Math.max(0, Math.min(0.25, (now - last) / 1000))
      last = now
      const v = voltageRef.current
      if (!gs.ended) elapsed += dt
      const sample = profile ? sampleTrialProfile(profile, elapsed, reduced) : null

      if (!gs.ended && profile && sample) {
        if (v !== 110) gs.atReferenceVoltage = false
        if (profile !== 'dark') gs.hours += HOUR_RATE[v] * dt
        gs.condition = sample.condition
        if (sample.ended) {
          gs.ended = true
          gs.burnedOut = profile !== 'dark' && profile !== 'arc'
          failureReason = TRIAL_FAILURES[profile].reason
          liveTrials.failure = profile
        }
      } else if (!gs.ended) {
        if (v !== 110) gs.atReferenceVoltage = false
        gs.hours += HOUR_RATE[v] * dt
        // Wear: simulated perfect-bake life at 110 V is enduranceHours/HOUR_RATE.110
        // seconds; quality scales it, voltage multiplies it.
        const lifeFactor = 0.3 + 0.7 * qualityRef.current
        const wearPerSec = (HOUR_RATE[110] / (candidate.enduranceHours * lifeFactor)) * WEAR_MULT[v]
        gs.condition = Math.max(0, gs.condition - wearPerSec * dt)

        // Flicker events — the filament's distress warnings. A missed
        // warning takes a -0.18 wear spike (which can itself finish an
        // already-tired filament); a caught one costs almost nothing.
        if (gs.eventT > 0) {
          gs.eventT -= dt
          if (gs.eventT <= 0) {
            gs.eventT = 0
            gs.condition -= 0.18
          }
        } else {
          gs.nextEvent -= dt
          if (gs.nextEvent <= 0) {
            gs.eventT = EVENT_WINDOW
            gs.nextEvent = rand(7, 15) * EVENT_MULT[v]
          }
        }

        if (gs.condition <= 0) {
          gs.condition = 0
          gs.ended = true
          gs.burnedOut = true
        }
      }

      // Trial-lamp visuals ride the shared non-reactive channel.
      const noise =
        gs.eventT > 0 && !reduced
          ? 1 + Math.sin(now * 0.045) * 0.3 + Math.sin(now * 0.013) * 0.12
          : 1
      const targetGlow = gs.ended
        ? 0
        : (sample?.glow ?? candidate.brightness * (0.35 + 0.65 * gs.condition) * noise) * GLOW_K[v]
      const targetHeat = gs.ended ? 0 : sample?.heat ?? HEAT[v]
      liveTrials.glow = damp(liveTrials.glow, targetGlow, gs.ended ? 9 : 5, dt)
      liveTrials.heat = damp(liveTrials.heat, targetHeat, gs.ended ? 9 : 3, dt)
      liveTrials.flash = gs.ended ? 0 : sample?.flash ?? 0

      // Once the glow has guttered out, bank the run and close the loop.
      if (gs.ended && liveTrials.glow <= 0.012 && liveTrials.heat <= 0.02) {
        liveTrials.active = false
        liveTrials.glow = 0
        liveTrials.heat = 0
        finish()
        return
      }

      acc += dt
      if (acc > 1 / 30) {
        acc = 0
        setTest({
          hours: gs.hours,
          condition: gs.condition,
          eventT: gs.eventT,
          ended: gs.ended,
          resistance: sample?.resistance,
        })
      }
    }
    raf = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(raf)
      liveTrials.flash = 0
      // Closing the card mid-run abandons the trial — dark, immediately.
      if (liveTrials.active) {
        liveTrials.active = false
        liveTrials.glow = 0
        liveTrials.heat = 0
      }
    }
  }, [phase, candidate, trialsGameOn])

  /** The flicker-response catch: ease the current inside the window. */
  const easeCurrent = () => {
    const gs = testRef.current
    if (phase === 'test' && gs.eventT > 0 && !gs.ended) {
      gs.eventT = 0
      gs.condition = Math.max(0, gs.condition - 0.02)
    }
  }

  /** Visitor banks the run — the lamp is concluded still glowing. */
  const conclude = () => {
    const gs = testRef.current
    if (phase === 'test' && !gs.ended) gs.ended = true
  }

  /** Back to the candidate bench for another trial. */
  const runAnother = () => {
    liveTrials.failure = null
    setResult(null)
    setGrade('')
    setTapHint(false)
    setBake({ temp: 0, holding: false })
    setTest({ hours: 0, condition: 1, eventT: 0, ended: false })
    setPhase(candidate ? 'bake' : 'pick')
  }

  const newMaterial = () => {
    liveTrials.failure = null
    onCandidate(null)
    setResult(null)
    setCandidate(null)
    setGrade('')
    setTapHint(false)
    setHeldOnce(false)
    setBake({ temp: 0, holding: false })
    setTest({ hours: 0, condition: 1, eventT: 0, ended: false })
    setPhase('pick')
  }

  if (!trialsGameOn || cleanUI || covered) return null

  const jumpToCategory = (group: TrialCategory) => {
    newMaterial()
    setCategory(group)
    setFilter('All')
    requestAnimationFrame(() => materialGroups.current?.focus())
  }

  return (
    <PeriodCard
      label="Filament trials — optional mini game"
      className="w-[calc(100vw-1.5rem)] sm:w-[320px] inset-x-3 bottom-[4.25rem] sm:inset-x-auto sm:right-3 sm:bottom-16 max-h-[48dvh] sm:max-h-[calc(100dvh-9rem)] overflow-y-auto [scrollbar-width:thin] [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-[#d8c9a8]"
    >
      <CardHeader
        icon={FlaskConical}
        tag="Optional · the great filament trials"
        title={
          phase === 'pick'
            ? 'Find the filament'
            : phase === 'result' && result?.quality === 0
              ? 'Carbonization failed'
              : candidate
                ? candidate.short
                : 'The trials'
        }
        onClose={onClose}
        closeLabel="Close the filament trials"
      />

      {/* ── Beat 1 · pick ── */}
      {phase === 'pick' && (
        <>
          <CardProse size="sm">
            Bake, mount and compare notebook specimens and later previews. This accelerated rig uses simulated voltage and burn life.
          </CardProse>
          {sootSample && <CardButton variant="ghost" className="mt-2" onClick={() => {
            const sample = TRIAL_CANDIDATES.find(({ id }) => id === 'tar-lampblack')!
            setCategory(sample.category)
            setFilter('All')
            setCandidate(sample)
            onCandidate(sample)
          }}>Use collected lampblack</CardButton>}
          <label className="mt-2 block text-xs font-semibold">Material group
            <select ref={materialGroups} className="ml-2 max-w-full rounded border border-[#d8c9a8] bg-[#fffdf6] p-1.5"
              value={category} onChange={(event) => {
                setCategory(TRIAL_CATEGORIES.find((group) => group === event.target.value) ?? TRIAL_CATEGORIES[0])
                setCandidate(null)
                onCandidate(null)
              }}>
              {TRIAL_CATEGORIES.map((group) => <option key={group}>{group}</option>)}
            </select>
          </label>
          <div role="group" aria-label="Filter trial candidates" className="mt-2 flex flex-wrap gap-1.5">
            {FILTERS.map((option) => <button key={option} type="button" aria-pressed={filter === option}
              className="rounded-full border border-[#d8c9a8] px-2.5 py-1.5 text-xs aria-pressed:border-[#986b33] aria-pressed:bg-[#efe1bf]"
              onClick={() => { setFilter(option); setCandidate(null); onCandidate(null) }}>{option}</button>)}
          </div>
          {filtered.length === 0 && <p className="mt-2 text-xs" role="status">No matching candidates in this group.</p>}
          <div className="mt-3 grid grid-cols-2 gap-1.5" role="group" aria-label="Trial candidates">
            {filtered.map((c) => {
              const entry = record?.byMaterial[c.id]
              const lock = c.id === 'bamboo-splint' ? menloMaterialLock(progress, 'bamboo-splint')
                : c.id === 'cardboard' ? menloMaterialLock(progress, 'bristol-cardboard') : ''
              return (
                <button
                  key={c.id}
                  type="button"
                  disabled={Boolean(lock)}
                  aria-pressed={candidate?.id === c.id}
                  onClick={() => { setCandidate(c); onCandidate(c) }}
                  className={`rounded-xl border px-2.5 py-2 text-left transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#3f6e8c] disabled:opacity-60 ${
                    candidate?.id === c.id
                      ? 'border-[#b08d57] bg-[#faf4e2] shadow-sm'
                      : 'border-[#e0d3b4] hover:bg-[#faf4e2]/60'
                  }`}
                >
                  <span className="block text-[11px] font-semibold leading-tight text-[#3b3226]">
                    {c.short}
                  </span>
                  <span className="mt-0.5 block text-[9px] font-semibold uppercase tracking-[0.12em] text-[#8a7a62]">
                    {lock || c.year}
                  </span>
                  {entry && <span className="mt-1 inline-block rounded bg-[#e5ead8] px-1.5 py-0.5 text-[10px] text-[#425438]">
                    {entry.hours > 0 ? `✓ ${formatBurnHours(entry.hours)}` : '✓ Screened'}
                  </span>}
                </button>
              )
            })}
          </div>
          {candidate && (
            <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}>
              <NoteBox className="mt-2.5 text-[11px] leading-relaxed text-[#6a5a42]">
                {candidate.blurb}
                <ul className="mt-2 flex flex-wrap gap-x-3 gap-y-1 border-t border-[#d8c9a8] pt-2">
                  {getSources(candidate.sourceRefs).map((source) => (
                    <li key={source.id}>
                      <a
                        href={source.url}
                        target="_blank"
                        rel="noreferrer"
                        className="text-[9px] text-[#8a6a3a] underline underline-offset-2"
                      >
                        {source.organization}
                      </a>
                    </li>
                  ))}
                </ul>
              </NoteBox>
              <CardButton
                variant="dark"
                onClick={() => {
                  setBake({ temp: 0, holding: false })
                  bakeTemp.current = 0
                  setPhase('bake')
                }}
                className="mt-2.5 w-full py-2.5"
              >
                {candidate.profile === 'oxide' || candidate.id === 'platinum-wire' ? 'Start furnace screening' : 'Begin carbonization'}
              </CardButton>
            </motion.div>
          )}
        </>
      )}

      {/* ── Beat 2 · carbonize ── */}
      {phase === 'bake' && candidate && (
        <>
          <CardProse size="sm">
            {candidate.staged ? 'Release the feed inside each marked window to complete its simulated soak. Holding past the window breaks the carbon.'
              : 'Hold the feed to heat the charge. Pull it out in the cherry-red window. Too pale and it stays brittle. White heat crumbles it.'}
          </CardProse>
          {candidate.staged && <NoteBox className="mt-2 text-[11px]">
            {STAGED_BAKE.map((stage, i) => <span key={stage.fahrenheit} className={i === bakeStage ? 'font-bold' : undefined}>
              {i ? ' → ' : ''}{stage.fahrenheit}°F · {stage.hold}
            </span>)}. Stage {bakeStage + 1} of 3 · Simulated use of the October 21 straight-carbon heating schedule.
            {candidate.id === 'boiling-tar-cotton' && ' The notebook reports that these samples broke during carbonizing.'}
          </NoteBox>}
          <div className="mt-3">
            <MeterRow
              label="Furnace charge"
              value={candidate.staged ? `Target ${STAGED_BAKE[bakeStage].fahrenheit}°F` : bakeStatus(bake.temp, candidate).word}
              valueClassName={bakeStatus(bake.temp, candidate).cls}
            />
            <div className="relative mt-1.5 h-6 overflow-hidden rounded-full border border-[#e0d3b4] bg-[linear-gradient(to_right,#241c16_0%,#4a2418_28%,#a83a1a_55%,#d87830_78%,#f0e0c0_100%)]">
              {candidate.staged && STAGED_BAKE.map((stage) => <span key={stage.fahrenheit} aria-hidden="true"
                className="absolute inset-y-0 w-px bg-[#ffd98a]/85" style={{ left: `${stage.target * 100}%` }} />)}
              {/* the cherry-red window */}
              <div
                className="absolute inset-y-0 border-x border-[#ffd98a]/80 bg-[#ffd98a]/35"
                style={{
                  left: `${((candidate.staged ? STAGED_BAKE[bakeStage].target - STAGED_TOLERANCE : candidate.bakeCenter - candidate.bakeHalf)) * 100}%`,
                  width: `${(candidate.staged ? STAGED_TOLERANCE : candidate.bakeHalf) * 200}%`,
                }}
              />
              {/* charge marker — glows while the feed is held */}
              <div
                className={`absolute inset-y-0 w-1.5 rounded transition-none ${
                  bake.holding
                    ? 'bg-[#2a221a] shadow-[0_0_8px_2px_rgba(255,190,90,0.95)]'
                    : 'bg-[#3b3226]'
                }`}
                style={{ left: `calc(${bake.temp * 100}% - 3px)` }}
              />
            </div>
            {/* heat-scale legend */}
            <div
              className="relative mt-1 h-4 text-[9px] font-semibold text-[#755e42]"
              aria-hidden
            >
              {candidate.staged ? STAGED_BAKE.map((stage, i) => <span key={stage.fahrenheit} className={`absolute -translate-x-1/2 ${i === bakeStage ? 'text-[#903619]' : ''}`}
                style={{ left: `${stage.target * 100}%` }}>{stage.fahrenheit}°F</span>) : <>
              <span className="absolute left-0">dark</span>
              <span className="absolute left-[38%] -translate-x-1/2">cherry</span>
              <span className="absolute left-[68%] -translate-x-1/2">orange</span>
              <span className="absolute right-0">white</span></>}
            </div>
          </div>
          {tapHint && (
            <div role="status">
              <NoteBox className="mt-2 text-[10.5px]">
                Hold the feed until the charge reaches the marked window, then let go.
              </NoteBox>
            </div>
          )}
          <CardButton
            variant="hold"
            aria-label="Hold to heat the charge in the furnace and release inside the marked window"
            onPointerDown={(e) => {
              // Capture the pointer: a 1-px drift off the pad no longer
              // resolves the bake (the old pointer-leave trap).
              try {
                e.currentTarget.setPointerCapture(e.pointerId)
              } catch {
                /* capture is a robustness upgrade, never a requirement */
              }
              leAudio.unlock()
              holding.current = true
              setHeldOnce(true)
            }}
            onPointerUp={() => {
              resolveBake(false)
            }}
            onPointerCancel={() => {
              resolveBake(false)
            }}
            onKeyDown={(e) => {
              if (e.key === ' ' || e.key === 'Enter') {
                e.preventDefault()
                if (!holding.current) {
                  leAudio.unlock()
                  holding.current = true
                  setHeldOnce(true)
                }
              }
            }}
            onKeyUp={(e) => {
              if (e.key === ' ' || e.key === 'Enter') resolveBake(false)
            }}
            className={`mt-3 w-full py-3.5 text-[11px] tracking-[0.18em] ${
              heldOnce ? '' : 'animate-pulse'
            }`}
          >
            {(() => {
              const inWindow =
                bake.holding &&
                Math.abs(bake.temp - (candidate.staged ? STAGED_BAKE[bakeStage].target : candidate.bakeCenter)) <= (candidate.staged ? STAGED_TOLERANCE : candidate.bakeHalf)
              if (inWindow) return candidate.staged ? 'Release now to soak' : 'Release now — cherry-red!'
              if (bake.temp >= 0.8) return 'White-hot — let go!'
              return 'Press & hold — heat the charge'
            })()}
          </CardButton>
        </>
      )}

      {/* ── Beat 2½ · mount ── */}
      {phase === 'mount' && candidate && (
        <>
          <CardProse size="sm">
            <span className="font-semibold text-[#3b3226]">{grade || 'The filament'}</span> —{' '}
            fitting it and exhausting the trial bulb…
          </CardProse>
          <div className="mt-3">
            <MeterRow label="Bulb vacuum" value="Reconstructed pump running" />
            <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-[#e5d9bd]">
              <motion.div
                className="h-full rounded-full bg-[#b08d57]"
                initial={{ width: '4%' }}
                animate={{ width: '100%' }}
                transition={{ duration: 1.55, ease: 'linear' }}
              />
            </div>
          </div>
          <NoteBox className="mt-2.5 flex items-start gap-2 text-[10.5px]">
            <Wind className="mt-0.5 h-3 w-3 shrink-0" aria-hidden />
            <span>
              Sealed under vacuum. The pump shown is a reconstruction; the exact setup for this lamp is not established.
            </span>
          </NoteBox>
        </>
      )}

      {/* ── Beat 3 · burn test ── */}
      {(phase === 'ready' || phase === 'test') && candidate && (
        <>
          <CardProse size="sm">
            {phase === 'ready' ? 'Choose a model voltage, then close the circuit.' : candidate.profile
              ? 'Watch this specimen’s simulated response. Compare the recorded observations below.'
              : 'When the filament flickers, ease the current before it takes the strain.'}
          </CardProse>

          {phase === 'test' && <><div className="mt-3">
            <MeterRow label="Hours burned" value={formatBurnHours(test.hours)} />
          </div>
          {test.resistance != null && <div className="mt-2">
            <MeterRow label="Model resistance" value={`${test.resistance.toLocaleString(undefined, { maximumFractionDigits: 1 })} Ω`} />
            <MeterRow label="Model current" value={`${(voltage / test.resistance).toFixed(3)} A`} />
          </div>}
          {candidate.profile && <NoteBox className="mt-2 text-[11px]">
            {candidate.profile === 'oxide' ? candidate.benchmarkNote : `Historical · ${candidate.benchmarkNote}`}
          </NoteBox>}
          </>}
          <div className="mt-2">
            <MeterRow
              label="Filament condition"
              value={`${Math.max(0, Math.round(test.condition * 100))}%`}
              valueClassName={test.condition > 0.5 ? 'text-[#4a6a2a]' : 'text-[#8a3a1a]'}
            />
            <FillMeter
              value={test.condition}
              color={test.condition > 0.5 ? '#4a7a52' : test.condition > 0.25 ? '#b08d57' : '#a8502a'}
              label="Filament condition"
            />
          </div>

          {/* voltage selector — live, part of the game */}
          <div className="mt-3">
            <MeterRow label="Bench voltage" />
            <p className="mt-1 text-[9px] leading-snug text-[#8a7a62]">
              Test voltage and endurance are simulated; burn hours are accelerated.
            </p>
            <div className="mt-1.5 grid grid-cols-3 gap-1.5" role="group" aria-label="Test voltage">
              {VOLTAGE_OPTS.map((v) => (
                <button
                  key={v}
                  type="button"
                  aria-pressed={voltage === v}
                  onClick={() => {
                    voltageRef.current = v
                    setVoltage(v)
                  }}
                  className={`flex items-center justify-center gap-1 rounded-xl border px-2 py-2 font-mono text-[11px] font-bold tabular-nums transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#3f6e8c] ${
                    voltage === v
                      ? 'border-[#b08d57] bg-[#faf4e2] text-[#3b3226] shadow-sm'
                      : 'border-[#e0d3b4] text-[#8a7a62] hover:bg-[#faf4e2]/60'
                  }`}
                >
                  <Zap className="h-3 w-3" aria-hidden /> {v} V
                </button>
              ))}
            </div>
          </div>

          {/* flicker warning — react inside the window */}
          <AnimatePresence>
            {test.eventT > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 8 }}
                role="status"
                className="mt-3"
              >
                <NoteBox tone="soot">
                  <NoteTitle>
                    <span className="text-[#8a3a1a]">The filament flickers!</span>
                  </NoteTitle>
                  <p className="mt-1 text-[11px] leading-relaxed">
                    Ease the current before it takes the strain.
                  </p>
                  <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-[#d8c2ae]">
                    <div
                      className="h-full rounded-full bg-[#a8502a] transition-all"
                      style={{ width: `${Math.max(0, (test.eventT / EVENT_WINDOW) * 100)}%` }}
                    />
                  </div>
                  <CardButton
                    variant="success"
                    onClick={easeCurrent}
                    className="mt-2 w-full py-2.5 animate-pulse"
                  >
                    Ease the current
                  </CardButton>
                </NoteBox>
              </motion.div>
            )}
          </AnimatePresence>

          {phase === 'ready' ? <CardButton variant="dark" onClick={() => setPhase('test')} className="mt-3 w-full py-2.5">Close circuit</CardButton> : <CardButton
            variant="dark"
            onClick={conclude}
            disabled={test.ended || candidate.profile === 'dark'}
            className="mt-3 w-full py-2.5"
          >
            Conclude the test
          </CardButton>}
        </>
      )}

      {/* ── Result ── */}
      {phase === 'result' && result && (
        <>
          {result.failureReason ? (
            <motion.div
              initial={{ x: 0 }}
              animate={{ x: [0, -8, 7, -5, 3, 0] }}
              transition={{ duration: 0.45, ease: 'easeOut' }}
            >
              <NoteBox tone="soot">
                <NoteTitle>
                  <span className="text-[#8a3a1a]">{result.quality === 0 ? result.grade : result.candidate.profile === 'dark' ? 'No incandescence' : 'Test circuit opened'}</span>
                </NoteTitle>
                <p className="mt-1 text-[11.5px] leading-relaxed">
                  {result.failureReason}
                </p>
                {result.quality > 0 && <p className="mt-1 text-[11px]">Simulated · {result.voltage} V · {formatBurnHours(result.hours)}{result.candidate.profile === 'dark' && ` · ${(result.voltage / NOVEMBER_NO40_OHMS).toFixed(3)} A`}</p>}
                <p className="mt-1.5 text-[11px]">{result.candidate.benchmarkNote}</p>
              </NoteBox>
            </motion.div>
          ) : (
            <NoteBox tone={result.burnedOut ? 'soot' : 'success'}>
              {result.burnedOut ? (
                <>
                  <NoteTitle>
                    <span className="text-[#8a3a1a]">Burned out at {formatBurnHours(result.hours)}</span>
                  </NoteTitle>
                  <p className="mt-1 text-[11.5px] leading-relaxed">
                    A flash, a wisp of smoke, and the trial bulb goes dark — hours {formatBurnHours(result.hours)},{' '}
                    {result.candidate.short.toLowerCase()}, {result.voltage} V, {result.grade.toLowerCase()}.
                    Every burned-out lamp taught the laboratory something.
                  </p>
                </>
              ) : (
                <>
                  <NoteTitle>Test concluded — the lamp still glows</NoteTitle>
                  <p className="mt-1 text-[11.5px] leading-relaxed">
                    {formatBurnHours(result.hours)} banked — {result.candidate.short.toLowerCase()},{' '}
                    {result.voltage} V, {result.grade.toLowerCase()}.
                    {result.isBest
                      ? ' A new laboratory record!'
                      : record?.bestHours != null
                        ? ` Your best stays ${formatBurnHours(record.bestHours)}.`
                        : ''}
                  </p>
                </>
              )}
              <p className="mt-1.5 text-[10.5px] leading-relaxed text-[#8a7a62]">
                {result.candidate.benchmarkNote}
              </p>
            </NoteBox>
          )}

          <div className="mt-2.5 flex gap-2">
            <CardButton variant="ghost" onClick={newMaterial} className="flex-1 justify-center">
              New material
            </CardButton>
            {result.candidate.id !== 'boiling-tar-cotton' && (
              <CardButton variant="dark" onClick={runAnother} className="flex flex-1 items-center justify-center gap-1.5">
                <RotateCcw className="h-3 w-3" /> Another trial
              </CardButton>
            )}
          </div>
        </>
      )}
      {(phase === 'pick' || phase === 'result') && <TrialLogbook record={record} onCategory={jumpToCategory} />}

      {/* career record — tiny, factual, purely encouraging */}
      {record && record.testsRun > 0 && (
        <CardFootnote icon={<Trophy className="h-3 w-3" aria-hidden />}>
          {record.bestHours != null && record.bestMaterial
            ? `Best ${formatBurnHours(record.bestHours)} · ${trialShort(record.bestMaterial)} · ${record.testsRun} ${record.testsRun === 1 ? 'test' : 'tests'}`
            : `${record.testsRun} ${record.testsRun === 1 ? 'test' : 'tests'} run`}
        </CardFootnote>
      )}

      <NoteBox className="mt-2.5">
        Bake conditions, brightness and accelerated burn hours are simulated.
      </NoteBox>
    </PeriodCard>
  )
}

function trialShort(id: string): string {
  return TRIAL_CANDIDATES.find((c) => c.id === id)?.short ?? id
}
