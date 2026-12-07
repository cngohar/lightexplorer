'use client'

import { DEPOSITION_STAGES } from '@/data/tungsten-tour'
import { useExplorer } from '@/lib/explorer-store'
import { currentTungstenBench } from '../../scene/tungsten/tungsten-campus'

export default function DepositionCard({ stage, onStage }: { stage: number; onStage: (stage: number) => void }) {
  const visible = useExplorer((s) => currentTungstenBench(s) === 5 && s.tourStep < 0 && !s.buildActive && !s.cleanUI && !s.photoMode)
  if (!visible) return null
  const step = DEPOSITION_STAGES[stage]
  const isLast = stage === DEPOSITION_STAGES.length - 1
  return (
    <section aria-label="1904 vapor deposition experiment" className="fixed bottom-20 right-3 z-30 w-[min(22rem,calc(100%-1.5rem))] rounded-xl border border-[#c9a86a] bg-[#fff9eb]/95 p-4 text-[#453625] shadow-xl backdrop-blur">
      <p className="text-[11px] font-semibold text-[#775b35]">Hungarian Patent 34,541 · SIMULATED apparatus reconstruction</p>
      <div aria-live="polite">
        <h2 className="mt-1 font-serif text-xl font-semibold">{step.title}</h2>
        <p className="mt-1 text-sm leading-snug">{step.text}</p>
      </div>
      <p className="mt-1 text-[10px] text-[#8a7356]">Glass and particle detail follows graphics quality.</p>
      <div className="mt-3 flex items-center justify-between gap-2">
        <span className="text-xs text-[#775b35]">{stage + 1} of {DEPOSITION_STAGES.length}</span>
        <button type="button" onClick={() => onStage(isLast ? 0 : stage + 1)}
          className="rounded-lg bg-[#694e2f] px-3 py-2 text-xs font-semibold text-white hover:bg-[#4d3923] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#694e2f]">
          {isLast ? 'Restart' : DEPOSITION_STAGES[stage + 1].title}
        </button>
      </div>
    </section>
  )
}
