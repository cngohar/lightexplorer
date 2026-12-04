'use client'

/**
 * MissionTracker — "First Light Protocol".
 *
 * A collapsible brass checklist floating top-center that live-tracks the
 * 1879 golden path: evacuate → seal → switch → incandescence → overload
 * experiment → recover from burnout. Once a step is earned it stays checked
 * (monotonic local fold — lowering the voltage never un-earns a badge).
 * Completing all six fires a one-time chime + toast.
 */

import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Check, ChevronDown, ListChecks } from 'lucide-react'
import { useExplorer } from '@/lib/explorer-store'
import { MODEL_OVERLOAD_THRESHOLD } from '@/lib/explorer-physics'
import { useToast } from '@/hooks/use-toast'
import { leAudio } from '@/lib/explorer-audio'

interface StepDef {
  id: string
  title: string
  hint: string
}

const STEPS: StepDef[] = [
  { id: 'vacuum', title: 'Evacuate the globe', hint: 'Pump, then warm and degas at the upstairs Vacuum Bench' },
  { id: 'seal', title: 'Seal the tip', hint: 'Use Seal tip at the Vacuum Bench' },
  { id: 'switch', title: 'Throw the switch', hint: 'At the upstairs Test Bench, use Space or Power' },
  { id: 'glow', title: 'Reach incandescence', hint: 'Use the 110 V model reference and let it heat' },
  { id: 'beyond', title: 'Explore overload', hint: 'Push past the 130 V model threshold — mind the stress' },
  { id: 'recover', title: 'Recover from burnout', hint: 'Use Reset in Power after the filament fails' },
]

export default function MissionTracker() {
  const entered = useExplorer((s) => s.entered)
  const cleanUI = useExplorer((s) => s.cleanUI)
  const sealed = useExplorer((s) => s.sealed)
  const vacuumLevel = useExplorer((s) => s.vacuumLevel)
  const powered = useExplorer((s) => s.powered)
  const voltage = useExplorer((s) => s.voltage)
  const broken = useExplorer((s) => s.broken)
  const burnoutSeen = useExplorer((s) => s.burnoutSeen)
  const uiHeat = useExplorer((s) => s.uiHeat)
  const uiBrightness = useExplorer((s) => s.uiBrightness)

  const [open, setOpen] = useState(false)
  const [earned, setEarned] = useState<Record<string, boolean>>({})
  const { toast } = useToast()
  const celebrated = useRef(false)

  // Monotonic fold: live conditions earn steps; nothing is ever un-earned.
  useEffect(() => {
    const live: Record<string, boolean> = {
      seal: sealed,
      vacuum: vacuumLevel >= 0.99,
      switch: powered,
      glow: uiBrightness > 0.68 || uiHeat > 0.92,
      beyond: powered && voltage > MODEL_OVERLOAD_THRESHOLD,
      recover: burnoutSeen && !broken,
    }
    setEarned((prev) => {
      let changed = false
      for (const k of Object.keys(live)) {
        if (live[k] && !prev[k]) changed = true
      }
      if (!changed) return prev
      const copy = { ...prev }
      for (const k of Object.keys(live)) if (live[k]) copy[k] = true
      return copy
    })
  }, [sealed, vacuumLevel, powered, voltage, broken, burnoutSeen, uiHeat, uiBrightness])

  const doneCount = STEPS.reduce((n, s) => n + (earned[s.id] ? 1 : 0), 0)
  const complete = doneCount === STEPS.length

  // One-time celebration when the last step lands.
  useEffect(() => {
    if (!complete || celebrated.current) return
    celebrated.current = true
    leAudio.sealTing()
    toast({
      title: 'First Light Protocol — complete',
      description: 'Every step of the 1879 golden path, mastered. The laboratory is yours.',
    })
  }, [complete, toast])

  if (!entered || cleanUI) return null

  const firstPending = STEPS.find((s) => !earned[s.id])

  return (
    <div className="pointer-events-auto fixed left-3 top-13 z-40 flex flex-col items-start max-[360px]:top-21 sm:left-1/2 sm:top-14 sm:-translate-x-1/2 sm:items-center 2xl:top-3">
      {/* Collapsed pill */}
      <button
        type="button"
        aria-expanded={open}
        aria-controls="mission-tracker-card"
        onClick={() => setOpen((v) => !v)}
        title="First Light Protocol — your progress through the 1879 golden path"
        className={`flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.16em] shadow-sm backdrop-blur transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#3f6e8c] ${
          complete
            ? 'border-[#8a5a20] bg-[#8a5a20] text-[#fdf6e3] hover:bg-[#6f4818]'
            : 'border-[#cbb98e] bg-[#fffdf6]/90 text-[#5a4a35] hover:bg-[#fff3d8]'
        }`}
      >
        {complete ? (
          <Check className="h-3.5 w-3.5" aria-hidden />
        ) : (
          <ListChecks className="h-3.5 w-3.5 text-[#b08d57]" aria-hidden />
        )}
        First Light · {doneCount}/{STEPS.length}
        <ChevronDown
          className={`h-3 w-3 opacity-60 transition-transform ${open ? 'rotate-180' : ''}`}
          aria-hidden
        />
      </button>

      {/* Expanded card */}
      <AnimatePresence>
        {open && (
          <motion.div
            id="mission-tracker-card"
            role="group"
            aria-label="First Light Protocol steps"
            initial={{ opacity: 0, y: -8, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.97 }}
            transition={{ duration: 0.22, ease: 'easeOut' }}
            className="mt-2 w-[268px] origin-top rounded-2xl border border-[#d8c9a8] bg-[#fffdf6]/95 p-3 shadow-xl backdrop-blur"
          >
            <div className="flex items-baseline justify-between gap-2 px-0.5">
              <p className="text-[10.5px] font-bold uppercase tracking-[0.2em] text-[#5a4a35]">
                First Light Protocol
              </p>
              <p className="text-[10px] font-semibold tabular-nums text-[#8a5a20]">
                {doneCount}/{STEPS.length}
              </p>
            </div>
            <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-[#e5d9bd]">
              <div
                className="h-full rounded-full bg-[#b08d57] transition-all duration-500"
                style={{ width: `${(doneCount / STEPS.length) * 100}%` }}
              />
            </div>

            <ol className="mt-2.5 space-y-1">
              {STEPS.map((s) => {
                const done = Boolean(earned[s.id])
                const isNext = firstPending?.id === s.id
                return (
                  <li
                    key={s.id}
                    className={`flex items-start gap-2 rounded-lg px-1.5 py-1.5 ${
                      isNext ? 'bg-[#faf0da]' : ''
                    }`}
                  >
                    <span
                      aria-hidden
                      className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${
                        done
                          ? 'border-[#7a8a4a] bg-[#7a8a4a] text-white'
                          : isNext
                            ? 'border-[#b08d57] bg-[#fffdf6]'
                            : 'border-[#d8c9a8] bg-transparent'
                      }`}
                    >
                      {done && <Check className="h-2.5 w-2.5" strokeWidth={3.5} />}
                      {isNext && <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#b08d57]" />}
                    </span>
                    <span className="min-w-0">
                      <span
                        className={`block text-[11.5px] font-semibold leading-tight ${
                          done ? 'text-[#8a7a62] line-through decoration-[#c9b998]' : 'text-[#3b3226]'
                        }`}
                      >
                        {s.title}
                      </span>
                      {!done && (
                        <span className="mt-0.5 block text-[10px] leading-snug text-[#8a7a62]">
                          {isNext ? `→ ${s.hint}` : s.hint}
                        </span>
                      )}
                    </span>
                  </li>
                )
              })}
            </ol>

            <p className="mt-2 border-t border-[#eadcbc] px-0.5 pt-1.5 text-[9.5px] leading-snug text-[#a89878]">
              {complete
                ? 'All six steps mastered — experiment freely.'
                : 'Steps stay earned once completed — experiment freely.'}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
