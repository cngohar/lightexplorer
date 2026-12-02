'use client'

/**
 * GasExperimentCard — "The 100-hour burn" (1913 era, opt-in): choose a
 * filament geometry and an atmosphere, then run a compressed life test
 * on the RACK lamp. The rack in the 3D scene glows and browns with the
 * run via the liveGasGame channel; the card scores the recipe.
 *
 * The verdict is history-honest:
 *   straight + vacuum  → passes (the 1904 lamp worked — it just aged)
 *   straight + N₂      → fails the brightness bar (the "naive fill")
 *   coiled + vacuum    → blacks out (dazzling but self-destructive)
 *   coiled + N₂        → THE 1913 RECIPE
 */

import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { ChevronLeft, Play } from 'lucide-react'
import { useExplorer, liveGasGame } from '@/lib/explorer-store'
import { unlockAchievement } from '@/lib/achievements'
import { leAudio } from '@/lib/explorer-audio'
import { PeriodCard, CardHeader, CardProse, MeterRow, FillMeter, CardButton, NoteBox } from '../card-kit'
import {
  GAME_HOURS_PER_SECOND,
  GAME_RUN_HOURS,
  GAME_REGULATOR_MIN,
  evaluateSettings,
  simulateRun,
  type GasGameSettings,
} from '@/data/gas-experiment'

type Phase = 'setup' | 'running' | 'verdict'

const BEST_KEY = 'le-gas-best'

export default function GasExperimentCard() {
  const gasGameOn = useExplorer((s) => s.gasGameOn)
  const setGasGameOn = useExplorer((s) => s.setGasGameOn)

  const [phase, setPhase] = useState<Phase>('setup')
  const [style, setStyle] = useState<GasGameSettings['style']>('straight')
  const [regulator, setRegulator] = useState(1)
  const [progress, setProgress] = useState(0)
  const [verdict, setVerdict] = useState<ReturnType<typeof simulateRun>['verdict'] | null>(null)
  const [best, setBest] = useState(0)
  const raf = useRef(0)

  // Best score — read once per open.
  useEffect(() => {
    if (!gasGameOn) return
    setPhase('setup')
    setVerdict(null)
    setProgress(0)
    try {
      const v = window.localStorage.getItem(BEST_KEY)
      if (v) setBest(Number(v) || 0)
    } catch {
      /* storage unavailable */
    }
  }, [gasGameOn])

  // The run loop — model time only (capped dt pauses when tab is hidden); the 3D rack reads liveGasGame.
  useEffect(() => {
    if (phase !== 'running') return
    const settings: GasGameSettings = { style, fill: regulator > 0 ? regulator : 0 }
    const { heat, brightness } = evaluateSettings(settings)
    const geo = style === 'coiled' ? 0.35 : 1
    const gasSup = 1 - 0.97 * Math.max(0, Math.min(1, settings.fill))
    const rate = Math.pow(Math.max(0, heat), 10) * geo * gasSup * 0.25
    liveGasGame.active = true
    liveGasGame.blackening = 0
    liveGasGame.glow = brightness

    const total = GAME_RUN_HOURS / GAME_HOURS_PER_SECOND
    let elapsed = 0
    let last = performance.now()
    const tick = (now: number) => {
      const dt = Math.min(0.1, Math.max(0, (now - last) / 1000))
      last = now
      elapsed += dt
      const f = Math.min(1, elapsed / total)
      const blackening = Math.min(1, rate * f)
      liveGasGame.blackening = blackening
      liveGasGame.glow = brightness * (1 - 0.12 * blackening)
      setProgress(f)
      if (f >= 1) {
        liveGasGame.active = false
        const { verdict: v } = simulateRun(settings)
        setVerdict(v)
        setPhase('verdict')
        try {
          const prev = Number(window.localStorage.getItem(BEST_KEY)) || 0
          if (v.score > prev) {
            window.localStorage.setItem(BEST_KEY, String(v.score))
            setBest(v.score)
          }
        } catch {
          /* storage unavailable */
        }
        if (v.pass && v.title === 'THE 1913 RECIPE') leAudio.osramChime()
        else if (v.pass) leAudio.sealTing()
        else leAudio.burnout()
        if (v.pass) unlockAchievement('gas-recipe-win')
        return
      }
      raf.current = requestAnimationFrame(tick)
    }
    raf.current = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(raf.current)
      liveGasGame.active = false
    }
  }, [phase, style, regulator])

  if (!gasGameOn) return null

  const close = () => setGasGameOn(false)
  const { brightness } = evaluateSettings({ style, fill: regulator > 0 ? regulator : 0 })
  const fill = regulator > 0 ? regulator : 0

  return (
    <PeriodCard
      label="The 100-hour burn — optional life-test challenge"
      className="w-[calc(100vw-1.5rem)] sm:w-[400px] inset-x-3 bottom-[8.75rem] sm:inset-x-auto sm:right-3 sm:bottom-[5.75rem] max-h-[72dvh] overflow-y-auto"
    >
      <CardHeader
        tag="Life test · GE research laboratory"
        title="The 100-hour burn"
        onClose={close}
        closeLabel="Close the life-test challenge"
      />

      {phase === 'setup' && (
        <>
          <CardProse>
            The rack burns lamps for a hundred hours and reads the glass. Fit a filament, choose
            the atmosphere — and see which recipe survives.
          </CardProse>

          <div className="mt-2.5 space-y-2.5">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#b08d57]">
                Filament
              </p>
              <div className="mt-1 grid grid-cols-2 gap-1.5">
                <CardButton
                  variant={style === 'straight' ? 'dark' : 'ghost'}
                  onClick={() => setStyle('straight')}
                  className="justify-center text-[10.5px]"
                >
                  Straight rod
                </CardButton>
                <CardButton
                  variant={style === 'coiled' ? 'dark' : 'ghost'}
                  onClick={() => setStyle('coiled')}
                  className="justify-center text-[10.5px]"
                >
                  Coiled (1913)
                </CardButton>
              </div>
            </div>

            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#b08d57]">
                Atmosphere
              </p>
              <div className="mt-1 grid grid-cols-2 gap-1.5">
                <CardButton
                  variant={fill === 0 ? 'dark' : 'ghost'}
                  onClick={() => setRegulator(0)}
                  className="justify-center text-[10.5px]"
                >
                  Evacuated
                </CardButton>
                <CardButton
                  variant={fill > 0 ? 'dark' : 'ghost'}
                  onClick={() => setRegulator(Math.max(GAME_REGULATOR_MIN, regulator || 1))}
                  className="justify-center text-[10.5px]"
                >
                  Nitrogen fill
                </CardButton>
              </div>
              {fill > 0 && (
                <div className="mt-1.5">
                  <div className="flex items-center justify-between text-[9.5px] font-semibold uppercase tracking-[0.14em] text-[#8a7a62]">
                    <span>Regulator</span>
                    <span className="font-mono tabular-nums text-[#3b3226]">
                      {Math.round(fill * 100)}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={25}
                    max={100}
                    value={Math.round(fill * 100)}
                    onChange={(e) => setRegulator(Number(e.target.value) / 100)}
                    aria-label="Test lamp regulator pressure"
                    className="mt-1 w-full accent-[#b08d57]"
                  />
                </div>
              )}
            </div>

            <MeterRow label="Predicted brightness" value={`${Math.round(brightness * 100)}%`} />
            <FillMeter
              className="mt-1"
              value={Math.min(1, brightness / 1.15)}
              label="Predicted brightness"
            />
          </div>

          <CardButton
            variant="brass"
            onClick={() => setPhase('running')}
            className="mt-3 flex w-full items-center justify-center gap-1.5"
          >
            <Play className="h-3.5 w-3.5" /> Start the 100-hour run
          </CardButton>

          {best > 0 && (
            <p className="mt-2 text-center text-[10px] font-semibold uppercase tracking-[0.16em] text-[#8a7a62]">
              Best score · {best}
            </p>
          )}
        </>
      )}

      {phase === 'running' && (
        <>
          <MeterRow
            label="Hours burned"
            value={`${Math.round(progress * GAME_RUN_HOURS)} h / ${GAME_RUN_HOURS} h`}
          />
          <MeterRow label="Light output" value={`${Math.round(liveGasGame.glow * 100)}%`} />
          <FillMeter
            className="mt-1"
            value={Math.min(1, liveGasGame.glow / 1.15)}
            label="Light output"
          />
          <div className="mt-2.5">
            <MeterRow
              label="Glass clarity"
              value={`${Math.round((1 - liveGasGame.blackening) * 100)}%`}
            />
          </div>
          <FillMeter
            className="mt-1"
            value={1 - liveGasGame.blackening}
            color="#8a7a62"
            label="Glass clarity"
          />
          <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-[#e5d9bd]">
            <div
              className="h-full rounded-full bg-[#b08d57] transition-all"
              style={{ width: `${Math.round(progress * 100)}%` }}
            />
          </div>
          <p className="mt-2 text-center text-[10.5px] italic text-[#8a7a62]">
            The rack lamp is burning on the comparison bench — watch the glass.
          </p>
        </>
      )}

      {phase === 'verdict' && verdict && (
        <>
          <motion.div
            initial={{ scale: 0.94, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: 'spring', stiffness: 220, damping: 18 }}
            className={`mt-1 rounded-xl border px-3 py-2.5 text-center ${
              verdict.pass
                ? 'border-[#7a8a4a] bg-[#eef0da]'
                : 'border-[#a85a2a] bg-[#f9e8de]'
            }`}
          >
            <p
              className={`text-[12px] font-bold uppercase tracking-[0.2em] ${
                verdict.pass ? 'text-[#4a5a20]' : 'text-[#8a4a2a]'
              }`}
            >
              {verdict.title}
            </p>
            <p className="mt-0.5 font-mono text-[26px] font-semibold tabular-nums text-[#3b3226]">
              {verdict.score}
            </p>
            <p className="text-[9.5px] font-semibold uppercase tracking-[0.16em] text-[#8a7a62]">
              rack score {verdict.score > best ? '· new best' : `· best ${best}`}
            </p>
          </motion.div>

          <CardProse>{verdict.line}</CardProse>

          <div className="mt-2 flex gap-2">
            <CardButton
              variant="ghost"
              onClick={() => {
                setPhase('setup')
                setVerdict(null)
              }}
              className="flex flex-1 items-center justify-center gap-1"
            >
              <ChevronLeft className="h-3.5 w-3.5" /> Run another
            </CardButton>
            <CardButton variant="dark" onClick={close} className="flex flex-1 justify-center">
              Done
            </CardButton>
          </div>
        </>
      )}

      <NoteBox>
        Model time: {GAME_HOURS_PER_SECOND} lamp-hours per second. The straight vacuum lamp passes
        — it worked! The rack was built to find something better.
      </NoteBox>
    </PeriodCard>
  )
}
