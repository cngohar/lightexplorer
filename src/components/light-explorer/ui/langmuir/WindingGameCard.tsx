'use client'

/**
 * WindingGameCard — the 1913 era's OPT-IN winding challenge. Opened only
 * from the mode bar's "Winding game" button; closing it fully stops the
 * game and the mandrel returns to its idle drift. Nobody is ever forced
 * to play — same contract as the sinter and trials games.
 *
 * The play: hold the feed to turn the mandrel while the wire tension
 * drifts — keep the needle inside the green band. In-band time winds
 * the coil; a slack or over-tight wire halts progress (and over-tension
 * risks a snapped wire — three snaps and the attempt is lost).
 * 100% = the helix is wound — the 1913 coiled geometry that lets a
 * filament run hot enough to be efficient without burning away.
 *
 * Simulation lives in `liveWinding` (non-reactive) so the 3D winding
 * bench can react every frame; the card mirrors it into React state at
 * ~30 Hz. Chrome comes from the shared card kit.
 */

import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { Cog, RotateCcw, Trophy } from 'lucide-react'
import { liveWinding, useExplorer } from '@/lib/explorer-store'
import { unlockAchievement } from '@/lib/achievements'
import {
  formatWindingTime,
  loadWindingRecord,
  recordWindingWin,
  type WindingRecord,
} from '@/lib/winding-records'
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

/** Tension band half-width (fraction of the track). */
const BAND_HALF = 0.09
/** Tension band center — the winding sweet spot drifts slightly. */
const BAND_CENTER = 0.62
/** Wire breaks when tension saturates the track for a moment. */
const SNAP_AT = 0.97
/** Progress rate in-band / out-of-band drain (per second). */
const WIND_RATE = 0.11
const DRAIN_RATE = 0.14

interface GameMirror {
  tension: number
  progress: number
  won: boolean
  bandCenter: number
  snaps: number
  elapsed: number
  /** True while the wire is feeding (holding) — drives the winding copy. */
  feeding: boolean
}

export default function WindingGameCard() {
  const view = useExplorer((s) => s.view)
  const windingGameOn = useExplorer((s) => s.windingGameOn)
  const setWindingGameOn = useExplorer((s) => s.setWindingGameOn)

  const [m, setM] = useState<GameMirror>({
    tension: 0.35,
    progress: 0,
    won: false,
    bandCenter: BAND_CENTER,
    snaps: 0,
    elapsed: 0,
    feeding: false,
  })
  const holding = useRef(false)
  const elapsed = useRef(0)
  const snaps = useRef(0)
  const [record, setRecord] = useState<WindingRecord | null>(null)
  const [justBest, setJustBest] = useState(false)

  useEffect(() => {
    if (!windingGameOn) return
    elapsed.current = 0
    snaps.current = 0
    holding.current = false
    setJustBest(false)
    setRecord(loadWindingRecord())
    liveWinding.tension = 0.35
    liveWinding.feed = 0
    liveWinding.progress = 0
    liveWinding.won = false
    liveWinding.active = false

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

      liveWinding.active = !liveWinding.won
      const center = BAND_CENTER + 0.045 * Math.sin(t * 0.4) + 0.02 * Math.sin(t * 0.17 + 1.2)

      if (!liveWinding.won) {
        elapsed.current += dt
        if (holding.current) {
          liveWinding.feed = Math.min(1, liveWinding.feed + 2.6 * dt)
          // winding pulls tension UP (wire pays off the spool under load)
          liveWinding.tension = Math.min(1.05, liveWinding.tension + 0.42 * dt)
        } else {
          liveWinding.feed = Math.max(0, liveWinding.feed - 3.2 * dt)
          // released: the spring tension relaxes back below the band
          liveWinding.tension = Math.max(0, liveWinding.tension - 0.55 * dt)
        }
        // constant ambient drift so the needle is never static
        liveWinding.tension += Math.sin(t * 0.9) * 0.02 * dt

        const inBand = Math.abs(liveWinding.tension - center) < BAND_HALF
        if (inBand && holding.current) {
          liveWinding.progress = Math.min(1, liveWinding.progress + WIND_RATE * dt)
        } else if (holding.current && liveWinding.tension > center) {
          // pulling too hard — the coil deforms, progress drains
          liveWinding.progress = Math.max(0, liveWinding.progress - DRAIN_RATE * dt)
        }

        // snap check — sustained over-tension breaks the wire
        if (liveWinding.tension >= SNAP_AT) {
          snaps.current += 1
          liveWinding.tension = 0.2
          liveWinding.feed = 0
          if (snaps.current >= 3) {
            // three broken wires: the attempt fails, restart required
            liveWinding.progress = 0
            elapsed.current = 0
            snaps.current = 0
          }
        }

        if (liveWinding.progress >= 1) {
          liveWinding.won = true
          const result = recordWindingWin(elapsed.current)
          setRecord(result.record)
          setJustBest(result.isBest)
          unlockAchievement('coil-wound')
        }
      }

      acc += dt
      if (acc > 1 / 30) {
        acc = 0
        setM({
          tension: liveWinding.tension,
          progress: liveWinding.progress,
          won: liveWinding.won,
          bandCenter: center,
          snaps: snaps.current,
          elapsed: elapsed.current,
          feeding: holding.current,
        })
      }
    }
    raf = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('blur', onBlur)
      holding.current = false
      liveWinding.active = false
    }
  }, [windingGameOn])

  const reset = () => {
    liveWinding.tension = 0.35
    liveWinding.feed = 0
    liveWinding.progress = 0
    liveWinding.won = false
    liveWinding.active = true
    elapsed.current = 0
    snaps.current = 0
    setJustBest(false)
    setM((prev) => ({
      ...prev,
      tension: 0.35,
      progress: 0,
      won: false,
      bandCenter: BAND_CENTER,
      snaps: 0,
      elapsed: 0,
    }))
  }

  // The card lives only inside the 1913 branch — the era check keeps a
  // stray mounted card from rendering during the exit sweep.
  if (!windingGameOn || view !== 'langmuir') return null

  const inBand = Math.abs(m.tension - m.bandCenter) < BAND_HALF

  return (
    <PeriodCard
      label="Winding challenge — optional mini game"
      className="w-[calc(100vw-1.5rem)] sm:w-[300px] inset-x-3 bottom-[4.25rem] sm:inset-x-auto sm:right-3 sm:bottom-16"
    >
      <CardHeader
        icon={Cog}
        tag="Optional · winding challenge"
        title="Wind the helix"
        onClose={() => setWindingGameOn(false)}
        closeLabel="Close the winding challenge"
      />

      <CardProse size="sm">
        Hold the feed to turn the mandrel and keep the tension needle inside the green band — too
        slack and the coil never forms, too hard and the wire snaps. Three snaps and the wire
        starts over.
      </CardProse>

      {/* tension track */}
      <div className="mt-3">
        <MeterRow
          label="Wire tension"
          value={m.tension >= SNAP_AT ? 'SNAP!' : `${Math.round(Math.min(1, m.tension) * 100)}%`}
          valueClassName={inBand ? 'text-[#4a6a2a]' : 'text-[#3b3226]'}
        />
        <div className="relative mt-1.5 h-4 overflow-hidden rounded-full border border-[#e0d3b4] bg-gradient-to-r from-[#d8e2da] via-[#e8ddb8] to-[#c87a4a]">
          {/* drifting band */}
          <div
            className="absolute inset-y-0 border-x border-[#4c6a5a]/60 bg-[#9ec4ac]/60"
            style={{
              left: `${Math.max(0, (m.bandCenter - BAND_HALF) * 100)}%`,
              width: `${BAND_HALF * 2 * 100}%`,
            }}
          />
          {/* tension marker */}
          <div
            className="absolute inset-y-0 w-[3px] rounded bg-[#3b3226]"
            style={{ left: `calc(${Math.min(100, m.tension * 100)}% - 1.5px)` }}
          />
        </div>
        <div className="relative mt-0.5 h-3.5 text-[9px] text-[#8a7a62]">
          <span className="absolute left-0">slack</span>
          <span className="absolute right-0">snap</span>
        </div>
      </div>

      {/* progress */}
      <div className="mt-2.5">
        <MeterRow
          label="Coiling progress"
          value={`${Math.round(m.progress * 100)}% · ${formatWindingTime(m.elapsed)}`}
        />
        <FillMeter value={m.progress} color={m.won ? '#4a7a52' : '#5a7a6a'} />
      </div>

      {/* the one control — hold to feed the wire */}
      {!m.won ? (
        <CardButton
          variant="hold"
          aria-label="Hold to feed the wire onto the mandrel"
          onPointerDown={(e) => {
            try {
              e.currentTarget.setPointerCapture(e.pointerId)
            } catch {
              /* capture is a robustness upgrade, never a requirement */
            }
            holding.current = true
          }}
          onPointerUp={() => {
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
          {m.feeding ? 'Winding… watch the needle' : 'Press & hold — wind the coil'}
        </CardButton>
      ) : (
        <motion.div
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-3"
        >
          <NoteBox tone="success">
            <NoteTitle>Helix wound</NoteTitle>
            <p className="mt-1 text-[11.5px] leading-relaxed">
              Wound in {formatWindingTime(m.elapsed)}
              {justBest
                ? ' — a new personal best!'
                : record?.bestSeconds != null
                  ? ` — your best stays ${formatWindingTime(record.bestSeconds)}.`
                  : '.'}{' '}
              An even pitch means a steady dead-gas layer — exactly what the 1913 design needed.
              Watch the mandrel settle.
            </p>
            <CardButton
              variant="success"
              onClick={reset}
              className="mt-2 flex items-center gap-1.5"
            >
              <RotateCcw className="h-3 w-3" /> Wind another
            </CardButton>
          </NoteBox>
        </motion.div>
      )}

      {/* career record — tiny, factual, purely encouraging */}
      {record && (record.coilsWound > 0 || record.bestSeconds != null) && (
        <CardFootnote icon={<Trophy className="h-3 w-3" aria-hidden />}>
          {record.bestSeconds != null
            ? `Best ${formatWindingTime(record.bestSeconds)} · ${record.coilsWound} ${record.coilsWound === 1 ? 'coil' : 'coils'} wound`
            : `${record.coilsWound} coils wound`}
        </CardFootnote>
      )}

      <NoteBox className="mt-2.5">
        Purely optional — the rest of the lab behaves exactly the same whether or not you play.
      </NoteBox>
    </PeriodCard>
  )
}
