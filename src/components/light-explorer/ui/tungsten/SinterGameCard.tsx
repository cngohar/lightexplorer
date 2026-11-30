'use client'

/**
 * SinterGameCard — the OPT-IN sintering challenge. Opened only from the
 * mode bar's "Sinter game" button; closing it fully stops the game and
 * the furnace returns to its idle life. Nobody is ever forced to play:
 * the whole lab works exactly as before while the card is closed.
 *
 * The play: hold the current feed to keep the pastille inside the
 * sintering band (~2,400–2,700 °C model band) while the sweet spot
 * drifts. In-band time sinters the grains together; overshoot risks
 * the charge, undershoot just cools. 100% = the rod is fired.
 *
 * Simulation lives in `liveSinter` (non-reactive) so the 3D furnace can
 * react every frame; the card mirrors it into React state at ~30 Hz.
 *
 * Chrome (shell, header, meters, buttons, notes) comes from the shared
 * card kit; only the thermometer track below is custom to this game.
 */

import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { Flame, RotateCcw, Trophy } from 'lucide-react'
import { liveSinter, useExplorer } from '@/lib/explorer-store'
import { unlockAchievement } from '@/lib/achievements'
import {
  formatSinterTime,
  loadSinterRecord,
  recordSinterWin,
  type SinterRecord,
} from '@/lib/sinter-records'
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
} from '../card-kit'

/** Model thermometer range shown on the track. */
const T_MIN = 600
const T_MAX = 3300
/** Half-width of the sintering band (fraction of the track). */
const BAND_HALF = 0.075

interface GameMirror {
  temp: number
  progress: number
  won: boolean
  bandCenter: number
  /** Seconds since the current attempt started (runs while unfired). */
  elapsed: number
}

export default function SinterGameCard() {
  const sinterGameOn = useExplorer((s) => s.sinterGameOn)
  const setSinterGameOn = useExplorer((s) => s.setSinterGameOn)

  const [m, setM] = useState<GameMirror>({ temp: 0.12, progress: 0, won: false, bandCenter: 0.62, elapsed: 0 })
  const holding = useRef(false)
  // Time-to-fire clock for the current attempt — accumulated in the rAF
  // loop (never wall-clock deltas, so a background tab pauses the clock).
  const elapsed = useRef(0)
  // Persisted career record; loaded when the card opens, updated on win.
  const [record, setRecord] = useState<SinterRecord | null>(null)
  const [justBest, setJustBest] = useState(false)

  useEffect(() => {
    if (!sinterGameOn) return
    // Fresh attempt + fresh read of the persisted record each opening.
    elapsed.current = 0
    setJustBest(false)
    setRecord(loadSinterRecord())
    // A reopened card must be a genuinely fresh attempt: without this,
    // the previous run's temp/progress/won leak into the new opening
    // and the furnace idles on a stale "sintered" panel.
    liveSinter.temp = 0.12
    liveSinter.progress = 0
    liveSinter.won = false
    liveSinter.active = false
    holding.current = false
    // A window blur mid-hold would otherwise leave the feed stuck on
    // (rAF pauses in background, so no tick can release it).
    const onBlur = () => {
      holding.current = false
    }
    window.addEventListener('blur', onBlur)

    let raf = 0
    let last = performance.now()
    let acc = 0

    const tick = (now: number) => {
      raf = requestAnimationFrame(tick)
      const dt = Math.min(0.1, (now - last) / 1000)
      last = now
      const t = now / 1000

      // drifting sweet spot — two slow sines so it never feels scripted
      liveSinter.active = !isDone()
      const center = 0.62 + 0.1 * Math.sin(t * 0.35) + 0.05 * Math.sin(t * 0.13 + 2)

      if (!liveSinter.won) {
        elapsed.current += dt
        if (holding.current) {
          liveSinter.temp = Math.min(1, liveSinter.temp + 0.5 * dt)
        } else {
          liveSinter.temp = Math.max(0, liveSinter.temp - 0.34 * dt)
        }
        const inBand = Math.abs(liveSinter.temp - center) < BAND_HALF
        liveSinter.progress = Math.min(
          1,
          Math.max(0, liveSinter.progress + (inBand ? 0.085 : -0.13) * dt),
        )
        if (liveSinter.progress >= 1) {
          liveSinter.won = true
          // First (and only) win bookkeeping for this attempt: elapsed
          // stopped accruing above, so this is the final fire time.
          const result = recordSinterWin(elapsed.current)
          setRecord(result.record)
          setJustBest(result.isBest)
          unlockAchievement('sinter-won')
        }
      }
      liveSinter.temp += Math.sin(t * 7.3) * 0.0012 // instrument noise

      acc += dt
      if (acc > 1 / 30) {
        acc = 0
        setM({
          temp: liveSinter.temp,
          progress: liveSinter.progress,
          won: liveSinter.won,
          bandCenter: center,
          elapsed: elapsed.current,
        })
      }
    }
    raf = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('blur', onBlur)
      liveSinter.active = false
    }
  }, [sinterGameOn])

  const reset = () => {
    liveSinter.temp = 0.12
    liveSinter.progress = 0
    liveSinter.won = false
    elapsed.current = 0
    setJustBest(false)
    setM((prev) => ({ ...prev, temp: 0.12, progress: 0, won: false, elapsed: 0 }))
  }

  if (!sinterGameOn) return null

  const celsius = Math.round(T_MIN + m.temp * (T_MAX - T_MIN))
  const inBand = Math.abs(m.temp - m.bandCenter) < BAND_HALF

  return (
    <PeriodCard
      label="Sintering challenge — optional mini game"
      className="w-[calc(100vw-1.5rem)] sm:w-[300px] inset-x-3 bottom-[4.25rem] sm:inset-x-auto sm:right-3 sm:bottom-16"
    >
      <CardHeader
        icon={Flame}
        tag="Optional · sintering challenge"
        title="Fire the pastille"
        onClose={() => setSinterGameOn(false)}
        closeLabel="Close the sintering challenge"
      />

      <CardProse size="sm">
        Hold the current feed and keep the charge inside the drifting sintering band. Pop out of
        the band and progress drains — exactly as unfused grains would.
      </CardProse>

      {/* thermometer track */}
      <div className="mt-3">
        <MeterRow
          label="Charge temperature"
          value={`${celsius.toLocaleString()} °C`}
          valueClassName={inBand ? 'text-[#4a6a2a]' : 'text-[#3b3226]'}
        />
        <div className="relative mt-1.5 h-4 overflow-hidden rounded-full border border-[#e0d3b4] bg-gradient-to-r from-[#e8e2d2] via-[#e0b070] to-[#b85820]">
          {/* drifting band */}
          <div
            className="absolute inset-y-0 border-x border-[#8a6a3a]/60 bg-[#ffd98a]/60"
            style={{
              left: `${Math.max(0, (m.bandCenter - BAND_HALF) * 100)}%`,
              width: `${BAND_HALF * 2 * 100}%`,
            }}
          />
          {/* temperature marker */}
          <div
            className="absolute inset-y-0 w-[3px] rounded bg-[#3b3226]"
            style={{ left: `calc(${m.temp * 100}% - 1.5px)` }}
          />
        </div>
        {/* scale labels — the middle one sits at the true 2,000 °C
            position of the 600–3,300 track (51.85%), not the midpoint */}
        <div className="relative mt-0.5 h-3.5 text-[9px] text-[#8a7a62]">
          <span className="absolute left-0">600 °C</span>
          <span className="absolute -translate-x-1/2" style={{ left: '51.85%' }}>
            2,000 °C
          </span>
          <span className="absolute right-0">3,300 °C</span>
        </div>
      </div>

      {/* progress */}
      <div className="mt-2.5">
        <MeterRow
          label="Sintering progress"
          value={`${Math.round(m.progress * 100)}% · ${formatSinterTime(m.elapsed)}`}
        />
        <FillMeter value={m.progress} color={m.won ? '#4a7a52' : '#b08d57'} />
      </div>

      {/* the one control — hold to feed current */}
      {!m.won ? (
        <CardButton
          variant="hold"
          aria-label="Hold to feed current into the furnace"
          onPointerDown={() => {
            holding.current = true
          }}
          onPointerUp={() => {
            holding.current = false
          }}
          onPointerLeave={() => {
            holding.current = false
          }}
          onPointerCancel={() => {
            holding.current = false
          }}
          onKeyDown={(e) => {
            if (e.key === ' ' || e.key === 'Enter') {
              e.preventDefault()
              holding.current = true
            }
          }}
          onKeyUp={(e) => {
            if (e.key === ' ' || e.key === 'Enter') holding.current = false
          }}
          className="mt-3 w-full py-3 text-[11px] tracking-[0.18em]"
        >
          Press &amp; hold — feed the current
        </CardButton>
      ) : (
        <motion.div
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-3"
        >
          <NoteBox tone="success">
            <NoteTitle>Pastille sintered</NoteTitle>
            <p className="mt-1 text-[11.5px] leading-relaxed">
              Fired in {formatSinterTime(m.elapsed)}
              {justBest
                ? ' — a new personal best!'
                : record?.bestSeconds != null
                  ? ` — your best stays ${formatSinterTime(record.bestSeconds)}.`
                  : '.'}{' '}
              The grains fused into solid metal — a brittle, brilliant rod, exactly the kind Just
              &amp; Hanaman clamped into their first lamps. Watch the furnace settle.
            </p>
            <CardButton
              variant="success"
              onClick={reset}
              className="mt-2 flex items-center gap-1.5"
            >
              <RotateCcw className="h-3 w-3" /> Fire another
            </CardButton>
          </NoteBox>
        </motion.div>
      )}

      {/* career record — tiny, factual, purely encouraging */}
      {record && (record.rodsFired > 0 || record.bestSeconds != null) && (
        <CardFootnote icon={<Trophy className="h-3 w-3" aria-hidden />}>
          {record.bestSeconds != null
            ? `Best ${formatSinterTime(record.bestSeconds)} · ${record.rodsFired} ${record.rodsFired === 1 ? 'rod' : 'rods'} fired`
            : `${record.rodsFired} rods fired`}
        </CardFootnote>
      )}

      <NoteBox className="mt-2.5">
        Purely optional — the rest of the lab behaves exactly the same whether or not you play.
      </NoteBox>
    </PeriodCard>
  )
}

function isDone() {
  return liveSinter.won
}
