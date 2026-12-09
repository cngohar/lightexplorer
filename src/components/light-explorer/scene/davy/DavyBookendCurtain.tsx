'use client'

import { useEffect, useId, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { ArrowLeft, ArrowRight, Check, Compass, Flame, RotateCcw, Sparkles, X } from 'lucide-react'
import { DAVY_BOOKENDS, type DavyEraKey, type DavySvgVariant } from '@/data/davy-bookends'
import { useUnlockedAchievements } from '@/lib/achievements'
import { useLabMilestones } from '@/lib/lab-milestones'
import { evaluateObservations } from './davy-bookends'

function PlatinumFusionPlateOverlay({ reduced }: { reduced: boolean }) {
  const glowId = useId()
  const slipId = useId()
  return (
    <svg
      viewBox="0 0 1152 864"
      className="pointer-events-none absolute inset-0 h-full w-full"
      aria-hidden="true"
    >
      <defs>
        <radialGradient id={glowId} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#fffbe8" stopOpacity="0.95" />
          <stop offset="35%" stopColor="#ffd37a" stopOpacity="0.55" />
          <stop offset="70%" stopColor="#d95f26" stopOpacity="0.2" />
          <stop offset="100%" stopColor="#d95f26" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={slipId} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#9d9991" />
          <stop offset="28%" stopColor="#f5a742" />
          <stop offset="50%" stopColor="#fffbe8" />
          <stop offset="72%" stopColor="#f5a742" />
          <stop offset="100%" stopColor="#9d9991" />
        </linearGradient>
      </defs>

      {/* Radiant bloom centered between the two brass jaws (x=882, y=368) */}
      <motion.circle
        cx={882}
        cy={368}
        r={92}
        fill={`url(#${glowId})`}
        animate={reduced ? { opacity: 0.78 } : { opacity: [0.15, 0.95, 0.85, 0.2], scale: [0.7, 1.15, 1.05, 0.75] }}
        transition={reduced ? { duration: 0 } : { duration: 4.4, repeat: Infinity, ease: 'easeInOut' }}
        style={{ transformOrigin: '882px 368px' }}
      />

      {/* Platinum slip mounted across the jaws */}
      <motion.path
        d="M 824 368 Q 882 372 938 368"
        fill="none"
        stroke={`url(#${slipId})`}
        strokeWidth={4.2}
        strokeLinecap="round"
        animate={reduced ? { opacity: 0.95 } : {
          d: [
            'M 824 368 Q 882 368 938 368',
            'M 824 368 Q 882 371 938 368',
            'M 824 368 Q 882 377 938 368',
            'M 824 368 Q 882 368 938 368',
          ],
          opacity: [0.7, 1, 0.95, 0.7],
        }}
        transition={reduced ? { duration: 0 } : { duration: 4.4, repeat: Infinity, ease: 'easeInOut' }}
      />

      {/* Scintillation sparks at the white-hot center */}
      {!reduced && [
        { cx: 874, cy: 355, dx: -12, dy: -22, delay: 1.5 },
        { cx: 886, cy: 356, dx: 14, dy: -26, delay: 1.75 },
        { cx: 882, cy: 376, dx: 4, dy: 24, delay: 1.95 },
      ].map((spark, index) => (
        <motion.circle
          key={index}
          cx={spark.cx}
          cy={spark.cy}
          r={2.5}
          fill="#fff5cf"
          animate={{
            opacity: [0, 1, 0],
            x: [0, spark.dx],
            y: [0, spark.dy],
            scale: [0.6, 1.3, 0.2],
          }}
          transition={{ duration: 1.1, delay: spark.delay, repeat: Infinity, repeatDelay: 3.3 }}
        />
      ))}
    </svg>
  )
}

function CarbonArcPlateOverlay({ reduced }: { reduced: boolean }) {
  const glowId = useId()
  return (
    <svg viewBox="0 0 1152 864" className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden="true">
      <defs>
        <radialGradient id={glowId} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.95" />
          <stop offset="45%" stopColor="#9fd6ff" stopOpacity="0.45" />
          <stop offset="100%" stopColor="#4f83b8" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx={882} cy={352} r={95} fill={`url(#${glowId})`} opacity={0.85} />
      <motion.path
        d="M 838 368 Q 882 318 926 368"
        fill="none"
        stroke="#f4fbff"
        strokeWidth={6}
        strokeLinecap="round"
        animate={reduced ? undefined : { opacity: [0.85, 1, 0.88] }}
        transition={reduced ? undefined : { duration: 1.2, repeat: Infinity }}
      />
    </svg>
  )
}

function EpilogueEmblem({ variant, reduced }: { variant: DavySvgVariant; reduced: boolean }) {
  return (
    <svg viewBox="0 0 140 52" className="h-11 w-28 shrink-0" aria-hidden="true">
      <rect x="6" y="18" width="22" height="16" rx="2" fill="#8b6b38" stroke="#533d1f" strokeWidth="1.5" />
      <rect x="112" y="18" width="22" height="16" rx="2" fill="#8b6b38" stroke="#533d1f" strokeWidth="1.5" />
      {variant === 'platinum-fusion' ? (
        <>
          <path d="M 28 26 Q 48 27 64 33" fill="none" stroke="#c8c4bc" strokeWidth="3.2" strokeLinecap="round" />
          <path d="M 112 26 Q 92 27 76 33" fill="none" stroke="#c8c4bc" strokeWidth="3.2" strokeLinecap="round" />
          <motion.circle
            cx={64}
            cy={33}
            r={3.8}
            fill="#ffd68a"
            animate={reduced ? undefined : { opacity: [0.65, 1, 0.65] }}
            transition={reduced ? undefined : { duration: 2.2, repeat: Infinity }}
          />
          <motion.circle
            cx={76}
            cy={33}
            r={3.8}
            fill="#ffd68a"
            animate={reduced ? undefined : { opacity: [0.65, 1, 0.65] }}
            transition={reduced ? undefined : { duration: 2.2, repeat: Infinity, delay: 0.4 }}
          />
        </>
      ) : (
        <path d="M 28 26 Q 70 6 112 26" fill="none" stroke="#e3f3ff" strokeWidth="4" strokeLinecap="round" />
      )}
    </svg>
  )
}

export function DavyBookendCurtain({
  eraId,
  mode,
  sceneReady,
  exitOnContinue = false,
  onCompletePrologue,
  onCloseEpilogue,
  onReturnToGateway,
}: {
  eraId: DavyEraKey
  mode: 'prologue' | 'epilogue' | null
  sceneReady: boolean
  exitOnContinue?: boolean
  onCompletePrologue: () => void
  onCloseEpilogue: () => void
  onReturnToGateway: () => void
}) {
  const config = DAVY_BOOKENDS[eraId] ?? DAVY_BOOKENDS['davy-1802']
  const reduced = useReducedMotion() ?? false
  const [beat, setBeat] = useState<1 | 2>(1)
  const [readyFallback, setReadyFallback] = useState(false)
  const titleId = useId()
  const descId = useId()
  const primaryButtonRef = useRef<HTMLButtonElement>(null)
  const unlocked = useUnlockedAchievements()
  const milestones = useLabMilestones()

  const observations = useMemo(
    () => evaluateObservations(config.epilogue, unlocked, milestones),
    [config.epilogue, unlocked, milestones],
  )

  useEffect(() => {
    if (mode !== 'prologue') return
    setBeat(1)
    setReadyFallback(false)
    const fallbackTimer = window.setTimeout(() => setReadyFallback(true), 4500)
    return () => {
      window.clearTimeout(fallbackTimer)
    }
  }, [mode])

  useEffect(() => {
    if (!mode) return
    const t = window.setTimeout(() => primaryButtonRef.current?.focus({ preventScroll: true }), 40)
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        if (mode === 'prologue') {
          if (sceneReady || readyFallback) onCompletePrologue()
        } else {
          onCloseEpilogue()
        }
      } else if (mode === 'prologue' && beat === 1 && (e.key === 'Enter' || e.key === ' ')) {
        if (e.target instanceof HTMLElement && e.target.closest('button')) return
        e.preventDefault()
        setBeat(2)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => {
      window.clearTimeout(t)
      window.removeEventListener('keydown', onKey)
    }
  }, [mode, beat, sceneReady, readyFallback, onCompletePrologue, onCloseEpilogue])

  const canEnterLab = sceneReady || readyFallback
  const remainingCount = observations.filter((o) => !o.recorded).length

  return (
    <AnimatePresence>
      {mode === 'prologue' && (
        <motion.div
          key="davy-prologue"
          role="dialog"
          aria-modal="true"
          aria-labelledby={titleId}
          aria-describedby={descId}
          initial={reduced ? { opacity: 1 } : { opacity: 0, scale: 1.02 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={reduced ? { opacity: 0 } : { opacity: 0, scale: 1.025 }}
          transition={{ duration: reduced ? 0 : 0.65, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-0 z-[75] overflow-hidden bg-[#1e1812] text-[#fbf2df]"
        >
          {!reduced && (
            <motion.div
              aria-hidden="true"
              initial={{ opacity: 1 }}
              animate={{ opacity: 0 }}
              transition={{ duration: 0.85, ease: 'easeOut' }}
              className="pointer-events-none absolute inset-0 z-30 bg-[#f6efe0]"
            />
          )}
          <AnimatePresence mode="wait">
            {beat === 1 ? (
              <motion.div
                key="beat-1"
                initial={reduced ? { opacity: 1 } : { opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={reduced ? { opacity: 0 } : { opacity: 0, y: -8 }}
                transition={{ duration: reduced ? 0 : 0.45 }}
                className="relative flex h-full w-full flex-col justify-between p-5 sm:p-10"
              >
                <motion.img
                  src={config.prologue.streetImage}
                  alt={config.prologue.streetAlt}
                  initial={reduced ? false : { opacity: 0, scale: 1.08, y: 10 }}
                  animate={reduced ? undefined : { opacity: 1, scale: 1, y: 0 }}
                  transition={reduced ? { duration: 0 } : { opacity: { duration: 0.9, delay: 0.15 }, scale: { duration: 14, ease: 'easeOut' }, y: { duration: 14, ease: 'easeOut' } }}
                  className="pointer-events-none absolute inset-0 h-full w-full object-cover"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_45%,rgba(24,19,14,0.38),rgba(20,16,11,0.88))]"
                />

                <div className="relative z-10 flex items-center justify-between gap-4">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.26em] text-[#e7c988]">
                    Prologue · 1 of 2
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      if (canEnterLab) onCompletePrologue()
                      else setBeat(2)
                    }}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#e7c988]/45 bg-[#1e1812]/70 px-3.5 py-1.5 text-xs font-medium text-[#fbf2df] backdrop-blur-sm transition hover:bg-[#2c241b] focus-visible:outline-2 focus-visible:outline-[#e7c988]"
                  >
                    Skip prologue <X className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>

                <div className="relative z-10 mx-auto my-auto max-w-3xl text-center">
                  <motion.div
                    aria-hidden="true"
                    initial={reduced ? false : { scaleX: 0, opacity: 0 }}
                    animate={{ scaleX: 1, opacity: 1 }}
                    transition={{ duration: reduced ? 0 : 0.55, delay: reduced ? 0 : 0.28 }}
                    className="mx-auto mb-4 h-px w-20 bg-[#e7c988]/75"
                  />
                  <motion.p
                    initial={reduced ? false : { opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: reduced ? 0 : 0.5, delay: reduced ? 0 : 0.36 }}
                    className="text-xs font-semibold uppercase tracking-[0.32em] text-[#e7c988]"
                  >
                    {config.prologue.eyebrow}
                  </motion.p>
                  <motion.h1
                    id={titleId}
                    initial={reduced ? false : { opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: reduced ? 0 : 0.65, delay: reduced ? 0 : 0.52 }}
                    className="mt-3 font-serif text-3xl font-semibold tracking-tight text-[#fff7e3] drop-shadow-[0_2px_12px_rgba(0,0,0,0.65)] sm:text-5xl"
                  >
                    {config.prologue.title}
                  </motion.h1>
                  <motion.p
                    id={descId}
                    initial={reduced ? false : { opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: reduced ? 0 : 0.5, delay: reduced ? 0 : 0.7 }}
                    className="mt-3 font-serif text-lg text-[#eadcc0] sm:text-xl"
                  >
                    {config.prologue.subtitle}
                  </motion.p>

                  <motion.div
                    initial={reduced ? false : { opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: reduced ? 0 : 0.45, delay: reduced ? 0 : 0.88 }}
                    className="mt-7 flex justify-center"
                  >
                    <button
                      ref={primaryButtonRef}
                      type="button"
                      onClick={() => setBeat(2)}
                      className="inline-flex items-center gap-2 rounded-md border border-[#d6b26f] bg-[#24392e]/95 px-5 py-2.5 text-sm font-semibold text-[#fff4dc] shadow-lg transition hover:bg-[#304d3e] focus-visible:outline-2 focus-visible:outline-[#e7c988]"
                    >
                      Continue <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </motion.div>
                </div>

                <p className="relative z-10 text-center text-xs text-[#ddd0b8]/85">
                  {config.prologue.streetCaption}
                </p>
              </motion.div>
            ) : (
              <motion.div
                key="beat-2"
                initial={reduced ? { opacity: 1 } : { opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={reduced ? { opacity: 0 } : { opacity: 0 }}
                transition={{ duration: reduced ? 0 : 0.45 }}
                className="flex h-full w-full items-center justify-center overflow-y-auto bg-[#f6efe0] p-4 text-[#3b3226] sm:p-8"
              >
                <div className="w-full max-w-5xl rounded-2xl border-2 border-[#b08d57]/70 bg-[#fcf7eb] p-4 shadow-[0_24px_60px_rgba(45,35,22,0.22)] sm:p-7">
                  <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-[#b08d57]/30 pb-3">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setBeat(1)}
                        className="inline-flex items-center gap-1 rounded border border-[#b08d57]/45 bg-[#f4ebd6] px-2.5 py-1 text-xs font-medium text-[#5c4b34] transition hover:bg-[#eaddc0]"
                      >
                        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" /> 1 / 2
                      </button>
                      <span className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#8a6a3a]">
                        {config.prologue.eyebrow}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => canEnterLab && onCompletePrologue()}
                      disabled={!canEnterLab}
                      className="text-xs font-medium text-[#6b5942] underline underline-offset-4 hover:text-[#3b3226] disabled:opacity-50"
                    >
                      Skip to street
                    </button>
                  </div>

                  <div className="grid items-center gap-5 md:grid-cols-[1.15fr_1fr] md:gap-7">
                    <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl border border-[#b08d57]/45 bg-[#f6efe0] shadow-inner">
                      <img
                        src={config.prologue.plateImage}
                        alt={config.prologue.plateAlt}
                        className="h-full w-full object-cover"
                      />
                      {config.prologue.svgVariant === 'platinum-fusion' ? (
                        <PlatinumFusionPlateOverlay reduced={reduced} />
                      ) : (
                        <CarbonArcPlateOverlay reduced={reduced} />
                      )}
                    </div>

                    <div className="flex flex-col justify-between">
                      <div>
                        <h1 id={titleId} className="font-serif text-2xl font-semibold leading-tight text-[#3b3226] sm:text-3xl">
                          {config.prologue.hookHeading}
                        </h1>
                        <div id={descId} className="mt-3.5 space-y-2.5 text-sm leading-relaxed text-[#4a3e2f]">
                          {config.prologue.lines.map((line, idx) => (
                            <motion.p
                              key={idx}
                              initial={reduced ? false : { opacity: 0, y: 6 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{ duration: reduced ? 0 : 0.4, delay: reduced ? 0 : 0.12 * idx }}
                            >
                              {line}
                            </motion.p>
                          ))}
                        </div>
                        <p className="mt-3.5 rounded-lg border border-[#b08d57]/30 bg-[#f4ebd6]/75 px-3 py-2 text-xs leading-relaxed text-[#6b5942]">
                          {config.prologue.evidenceNote}
                        </p>
                      </div>

                      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                        <span className="inline-flex items-center gap-1.5 text-xs text-[#5d6c53]">
                          <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                          {canEnterLab ? 'Royal Institution ready' : 'Preparing 3D theatre…'}
                        </span>
                        <button
                          ref={primaryButtonRef}
                          type="button"
                          disabled={!canEnterLab}
                          onClick={onCompletePrologue}
                          className="inline-flex items-center gap-2 rounded-md border border-[#24392e] bg-[#304d3e] px-5 py-2.5 text-sm font-semibold text-[#fff5e0] shadow-md transition hover:bg-[#263f32] disabled:cursor-wait disabled:opacity-65 focus-visible:outline-2 focus-visible:outline-[#b08d57]"
                        >
                          {canEnterLab ? config.prologue.enterLabel : 'Preparing theatre…'}
                          <ArrowRight className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      )}

      {mode === 'epilogue' && (
        <motion.div
          key="davy-epilogue"
          role="dialog"
          aria-modal="true"
          aria-labelledby={titleId}
          aria-describedby={descId}
          initial={reduced ? { opacity: 1 } : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reduced ? 0 : 0.3 }}
          className="fixed inset-0 z-[75] flex items-center justify-center bg-[#1e1812]/72 p-4 backdrop-blur-xs sm:p-6"
        >
          <motion.div
            initial={reduced ? false : { opacity: 0, y: 12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, y: 8 }}
            transition={{ duration: reduced ? 0 : 0.25 }}
            className="max-h-[90dvh] w-full max-w-3xl overflow-y-auto rounded-2xl border-2 border-[#b08d57]/75 bg-[#fcf7eb] p-5 text-[#3b3226] shadow-[0_24px_60px_rgba(30,24,18,0.45)] sm:p-7"
          >
            <div className="flex items-start justify-between gap-4 border-b border-[#b08d57]/35 pb-4">
              <div className="flex items-center gap-3.5">
                <div className="hidden rounded-xl border border-[#b08d57]/35 bg-[#f4ebd6] p-2 sm:block">
                  <EpilogueEmblem variant={config.epilogue.svgVariant} reduced={reduced} />
                </div>
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#8a6a3a]">
                    {config.epilogue.eyebrow}
                  </p>
                  <h2 id={titleId} className="mt-1 font-serif text-2xl font-semibold text-[#3b3226] sm:text-3xl">
                    {config.epilogue.title}
                  </h2>
                  <p id={descId} className="mt-0.5 text-sm text-[#645b49]">
                    {config.epilogue.subtitle}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onCloseEpilogue}
                aria-label="Close epilogue"
                className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-[#b08d57]/45 bg-[#f6efe0] text-[#5c4b34] transition hover:bg-[#eadcc0]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <section className="mt-4">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="font-serif text-base font-semibold text-[#3b3226]">Your recorded observations</h3>
                {remainingCount > 0 && (
                  <span className="text-xs text-[#645b49]">
                    {remainingCount} optional {remainingCount === 1 ? 'record' : 'records'} still open inside No. 21
                  </span>
                )}
              </div>
              <ul className="mt-2.5 grid gap-2 sm:grid-cols-2">
                {observations.map((entry) => (
                  <li
                    key={entry.id}
                    className={`flex items-center justify-between gap-2 rounded-lg border px-3 py-2 text-xs ${
                      entry.recorded
                        ? 'border-[#5c7857]/45 bg-[#e8efe2] text-[#274133]'
                        : 'border-[#b08d57]/30 bg-[#f5eddb]/70 text-[#645b49]'
                    }`}
                  >
                    <span className="font-medium">{entry.label}</span>
                    <span className="inline-flex shrink-0 items-center gap-1 font-semibold">
                      {entry.recorded ? (
                        <>
                          <Check className="h-3.5 w-3.5" aria-hidden="true" /> Recorded
                        </>
                      ) : (
                        'Open'
                      )}
                    </span>
                  </li>
                ))}
              </ul>
            </section>

            <section className="mt-4 grid gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-[#5c7857]/35 bg-[#eef3e8] p-3.5">
                <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#35543e]">
                  <Flame className="h-3.5 w-3.5" aria-hidden="true" /> {config.epilogue.provedLabel}
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-[#2f3b2e]">{config.epilogue.proved}</p>
              </div>
              <div className="rounded-xl border border-[#b0761c]/35 bg-[#faf0dc] p-3.5">
                <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#8a5a12]">
                  <Compass className="h-3.5 w-3.5" aria-hidden="true" /> What remained unsolved
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-[#4a3b27]">{config.epilogue.unsolved}</p>
              </div>
            </section>

            <section className="mt-4">
              <h3 className="font-serif text-base font-semibold text-[#3b3226]">Where this leads in the Tech Tree</h3>
              <div className="mt-2 grid gap-2.5 sm:grid-cols-2">
                {config.epilogue.nextNodes.map((next) => (
                  <div key={next.nodeId} className="rounded-xl border border-[#b08d57]/35 bg-[#f6eedb] p-3">
                    <span className="inline-block rounded-full border border-[#b08d57]/45 bg-[#fcf7eb] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#8a6a3a]">
                      {next.yearLabel}
                    </span>
                    <p className="mt-1.5 text-xs font-semibold text-[#3b3226]">{next.title}</p>
                    <p className="mt-1 text-xs leading-relaxed text-[#5e5140]">{next.summary}</p>
                  </div>
                ))}
              </div>
            </section>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#b08d57]/35 pt-4">
              <button
                type="button"
                onClick={onCloseEpilogue}
                className="inline-flex items-center gap-1.5 rounded-md border border-[#b08d57]/60 bg-[#f6efe0] px-4 py-2 text-xs font-semibold text-[#433b2e] transition hover:bg-[#eadcc0]"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" /> Stay &amp; explore No. 21
              </button>
              <button
                ref={primaryButtonRef}
                type="button"
                onClick={onReturnToGateway}
                className="inline-flex items-center gap-2 rounded-md border border-[#24392e] bg-[#304d3e] px-5 py-2.5 text-sm font-semibold text-[#fff5e0] shadow-sm transition hover:bg-[#263f32] focus-visible:outline-2 focus-visible:outline-[#b08d57]"
              >
                {exitOnContinue ? 'Continue to Tech Tree' : 'Return to Tech Tree'}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
