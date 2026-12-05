'use client'

import { useEffect, useRef, useState } from 'react'
import { Check, ChevronDown, ListChecks } from 'lucide-react'
import { leAudio } from '@/lib/explorer-audio'
import { MODEL_OVERLOAD_THRESHOLD } from '@/lib/explorer-physics'
import { useExplorer } from '@/lib/explorer-store'
import { useToast } from '@/hooks/use-toast'
import { STATUS_BUTTON } from '../scene/campus/CampusJobHud'

const STEPS = [
  { id: 'vacuum', title: 'Evacuate the globe', hint: 'Run Geissler roughing and Sprengel fall-tubes, then warm and degas at the Vacuum Bench' },
  { id: 'seal', title: 'Seal the tip', hint: 'Use Seal the tip at the Vacuum Bench' },
  { id: 'switch', title: 'Throw the switch', hint: 'Use Power at the Test Bench' },
  { id: 'glow', title: 'Reach incandescence', hint: 'Use the 110 V model reference and let the filament heat' },
  { id: 'beyond', title: 'Explore overload', hint: 'Raise the voltage past the 130 V model threshold' },
  { id: 'recover', title: 'Recover from burnout', hint: 'Use Reset in Power after the filament fails' },
] as const

type StepId = (typeof STEPS)[number]['id']

export default function MissionTracker({ available }: { available: boolean }) {
  const focus = useExplorer((state) => state.menloFocus)
  const [earned, setEarned] = useState<Partial<Record<StepId, true>> | null>(null)
  const { toast } = useToast()
  const celebrated = useRef(false)
  const doneCount = STEPS.filter(({ id }) => earned?.[id]).length
  const complete = doneCount === STEPS.length

  useEffect(() => {
    if (!available || !earned || complete) return
    return useExplorer.subscribe((state, previous) => {
      if (state.view !== 'lab' || state.transitioning || state.menloFocus !== previous.menloFocus) return
      const atVacuum = state.menloFocus === 'vacuum'
      const atTest = state.menloFocus === 'test' && state.octoberRun === 'idle' &&
        state.menloSpecimen === previous.menloSpecimen && state.filamentMaterial === previous.filamentMaterial
      const switched = atTest && state.powered && !previous.powered
      const testing = atTest && state.powered && (switched || earned.switch)
      const live = {
        vacuum: atVacuum && state.warmingVacuum && previous.vacuumLevel < 0.999 && state.vacuumLevel >= 0.999,
        seal: atVacuum && !previous.sealed && state.sealed && previous.vacuumLevel >= 0.999,
        switch: switched,
        glow: testing && (state.uiBrightness > 0.68 || state.uiHeat > 0.92),
        beyond: testing && state.voltage > MODEL_OVERLOAD_THRESHOLD,
        recover: atTest && previous.broken && !state.broken,
      }
      const steps = STEPS.filter(({ id }) => live[id] && !earned[id])
      if (!steps.length) return
      setEarned((previous) => {
        const next = { ...previous }
        for (const { id } of steps) next[id] = true
        return next
      })
    })
  }, [available, complete, earned])

  useEffect(() => {
    if (!complete || celebrated.current) return
    celebrated.current = true
    leAudio.sealTing()
    toast({ title: 'First Light Protocol complete', description: 'You completed the bench practice.' })
  }, [complete, toast])

  if (!available || (focus !== 'test' && focus !== 'vacuum')) return null

  return (
    <details key={focus} className="group" onToggle={(event) => {
      if (!earned && event.currentTarget.open) setEarned({})
    }}>
      <summary className={`${STATUS_BUTTON} cursor-pointer`}>
        <ListChecks className="size-3.5" aria-hidden="true" />
        First Light{earned && ` · ${doneCount}/${STEPS.length}`}
        <ChevronDown className="size-3.5 group-open:rotate-180" aria-hidden="true" />
      </summary>
      <section aria-label="First Light Protocol steps"
        className="absolute inset-x-3 top-full z-50 max-h-[40dvh] overflow-y-auto rounded-xl border border-[#d8c9a8] bg-[#fffdf6] p-3 text-[#4a4033] shadow-xl sm:inset-x-auto sm:right-6 sm:w-72">
        <h2 className="font-serif text-lg">First Light Protocol</h2>
        <p className="text-xs text-[#725b41]">Optional practice with the Vacuum and Test Bench controls.</p>
        <ol className="mt-2 space-y-1.5">
          {STEPS.map(({ id, title, hint }) => <li key={id} className="text-xs">
            <span className="flex items-center gap-1.5 font-semibold">
              {earned?.[id] && <><Check className="size-3.5 text-[#617039]" aria-hidden="true" /><span className="sr-only">Complete. </span></>}
              {title}
            </span>
            {!earned?.[id] && <span className="text-[#725b41]">{hint}</span>}
          </li>)}
        </ol>
      </section>
    </details>
  )
}
