'use client'

/**
 * BuildPanel — shared stepper for "How It Was Built" / "How it was made".
 */

import { ChevronLeft, ChevronRight, X } from 'lucide-react'
import { motion } from 'framer-motion'
import { BUILD_STEPS } from '@/data/history'
import { useExplorer } from '@/lib/explorer-store'
import { toast } from '@/hooks/use-toast'

export interface BuildStepItem {
  index: number
  code: string
  title: string
  description: string
}

export default function BuildPanel({
  steps = BUILD_STEPS,
  badge = 'historical sequence',
  badgeClassName = 'bg-[#e5ead8] text-[#4a6a3a]',
  closeLabel = 'Exit construction sequence',
  widthClassName = 'sm:w-[420px]',
}: {
  steps?: readonly BuildStepItem[]
  badge?: string
  badgeClassName?: string
  closeLabel?: string
  widthClassName?: string
}) {
  const buildActive = useExplorer((s) => s.buildActive)
  const buildStep = useExplorer((s) => s.buildStep)
  const setBuildStep = useExplorer((s) => s.setBuildStep)
  const stopBuild = useExplorer((s) => s.stopBuild)

  if (!buildActive) return null
  const step = steps[buildStep]
  if (!step) return null

  return (
    <motion.section
      aria-label="Build the bulb"
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: 'spring', stiffness: 240, damping: 24 }}
      className={`pointer-events-auto fixed inset-x-3 bottom-3 z-40 mx-auto max-w-md rounded-2xl border border-[#d8c9a8] bg-[#fffdf6]/95 p-4 shadow-xl backdrop-blur sm:inset-x-auto sm:left-1/2 ${widthClassName} sm:-translate-x-1/2`}
    >
      <div className="flex items-center justify-between">
        <span className="rounded bg-[#3b3226] px-2 py-1 text-[10px] font-bold uppercase tracking-[0.2em] text-[#f6efe0]">
          Step {buildStep + 1} of {steps.length} · {step.code}
        </span>
        <button
          type="button"
          aria-label={closeLabel}
          onClick={stopBuild}
          className="rounded-full p-1.5 text-[#8a7a62] transition hover:bg-[#f3e9d2]"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <h3 aria-live="polite" className="mt-2 text-[15px] font-semibold text-[#3b3226]">{step.title}</h3>
      <p className="mt-0.5 text-[12px] leading-relaxed text-[#6a5a42]">{step.description}</p>

      <div className="mt-3 flex gap-1" aria-hidden>
        {steps.map((s) => (
          <span
            key={s.index}
            className={`h-1 flex-1 rounded-full ${
              s.index <= buildStep ? 'bg-[#b08d57]' : 'bg-[#e5d9bd]'
            }`}
          />
        ))}
      </div>

      <div className="mt-3 flex items-center justify-between">
        <button
          type="button"
          onClick={() => setBuildStep(Math.max(0, buildStep - 1))}
          disabled={buildStep === 0}
          className="flex items-center gap-1 rounded-xl border border-[#d8c9a8] px-3 py-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#5a4a35] transition hover:bg-[#f3e9d2] disabled:opacity-30"
        >
          <ChevronLeft className="h-3.5 w-3.5" /> Back
        </button>
        <span className={`inline-block rounded px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-[0.12em] ${badgeClassName}`}>
          {badge}
        </span>
        {buildStep < steps.length - 1 ? (
          <button
            type="button"
            onClick={() => setBuildStep(buildStep + 1)}
            className="flex items-center gap-1 rounded-xl bg-[#b08d57] px-3 py-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-white transition hover:bg-[#9a7a48]"
          >
            Continue <ChevronRight className="h-3.5 w-3.5" />
          </button>
        ) : (
          <button
            type="button"
            onClick={() => {
              stopBuild()
              toast({ title: 'Bulb build complete' })
            }}
            className="flex items-center gap-1 rounded-xl bg-[#3b3226] px-3 py-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#f6efe0] transition hover:bg-[#4a4033]"
          >
            Finish build
          </button>
        )}
      </div>
    </motion.section>
  )
}
