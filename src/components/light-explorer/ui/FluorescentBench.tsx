'use client'

import { useState } from 'react'
import { FLUORESCENT_RATING, FLUORESCENT_SAMPLES, FLUORESCENT_STAGES, FLUORESCENT_TOUR, type FluorescentSample } from '@/data/fluorescent-era'
import { unlockAchievement } from '@/lib/achievements'
import { useExplorer } from '@/lib/explorer-store'
import { CardButton, PeriodCard } from './card-kit'

export default function FluorescentBench() {
  const stage = useExplorer((s) => s.fluorescentStage)
  const sample = useExplorer((s) => s.fluorescentSample)
  const advance = useExplorer((s) => s.stepFluorescentStarter)
  const fitSample = useExplorer((s) => s.fitFluorescentSample)
  const mode = useExplorer((s) => s.mode)
  const setMode = useExplorer((s) => s.setMode)
  const startTour = useExplorer((s) => s.startTour)
  const hidden = useExplorer((s) => s.cleanUI || s.tourStep >= 0 || s.achievementsOpen)
  const [readings, setReadings] = useState<Partial<Record<FluorescentSample, number>>>({})
  if (hidden) return null

  const lamp = FLUORESCENT_SAMPLES[sample]
  const { watts, lengthInches, diameterInches, lampVolts, lineVolts, ultravioletNm } = FLUORESCENT_RATING
  const output = lamp.efficacy * watts
  const { title, action, detail } = FLUORESCENT_STAGES[stage]
  const record = () => {
    const next = { ...readings, [sample]: output }
    setReadings(next)
    if (next.white && next.green) unlockAchievement('photometry-1938')
  }

  return (
    <PeriodCard label="Fluorescent test bench" className="inset-x-3 bottom-3 max-h-[49dvh] overflow-y-auto sm:left-auto sm:right-5 sm:bottom-5 sm:max-h-[57dvh] sm:w-[410px]">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 className="font-serif text-lg leading-tight text-[#3b3226]">Fluorescent test bench</h2>
          <p className="mt-0.5 text-xs text-[#6c5540]">{lengthInches} × {diameterInches} in · {watts} W lamp</p>
        </div>
        <CardButton variant="ghost" onClick={() => startTour(FLUORESCENT_TOUR.length)}>Guided tour</CardButton>
      </div>
      <div className="mt-2.5 flex flex-wrap gap-2" aria-label="Fit a comparison tube" role="group">
        {(Object.keys(FLUORESCENT_SAMPLES) as FluorescentSample[]).map((choice) => (
          <CardButton key={choice} variant={sample === choice ? 'dark' : 'ghost'} disabled={stage !== 'off'}
            aria-pressed={sample === choice} onClick={() => fitSample(choice)}>{FLUORESCENT_SAMPLES[choice].name} tube</CardButton>
        ))}
        <CardButton variant="ghost" aria-pressed={mode === 'cutaway'}
          onClick={() => setMode(mode === 'cutaway' ? 'assembly' : 'cutaway')}>Cutaway</CardButton>
      </div>
      <div className="mt-3 rounded-lg border border-[#c8bc9f] bg-[#f3eddf] px-3 py-2.5">
        <div role="status" className="text-xs leading-relaxed text-[#594a39]">
          <p className="font-semibold text-[#344945]">{title}</p>
          <p>{detail}</p>
          {stage === 'running' && <p className="mt-1 font-semibold text-[#344945]">≈{output} lm · {lamp.efficacy} lm/W · {lampVolts} V across the lamp</p>}
        </div>
        {mode === 'cutaway' && <p className="mt-1 text-xs leading-relaxed text-[#594a39]">The violet line represents invisible {ultravioletNm} nm UV from mercury vapor. A brief brightening marks the starter opening and choke kick. The two coils are the cathodes.</p>}
      </div>
      <div className="mt-2.5 flex flex-wrap items-center gap-2">
        <CardButton variant="dark" onClick={advance}>{action}</CardButton>
        {stage === 'running' && <CardButton variant="ghost" disabled={Boolean(readings[sample])} onClick={record}>Record {lamp.name.toLowerCase()}</CardButton>}
      </div>
      {(readings.white || readings.green) && <p role="status" className="mt-2 text-xs font-semibold text-[#344945]">
        {readings.white && `White ≈${readings.white} lm`}{readings.white && readings.green && ' · '}{readings.green && `Green ≈${readings.green} lm`}
      </p>}
      <p className="mt-2 text-[11px] leading-relaxed text-[#6c5540]">
        {lineVolts} V line. Approximate initial output from Inman’s 1938 data, based on lamp power before ballast losses.
      </p>
    </PeriodCard>
  )
}
