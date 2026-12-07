'use client'

import { useState } from 'react'
import { HALOGEN_MODES, HALOGEN_RATING, HALOGEN_TOUR, type HalogenMode } from '@/data/halogen-era'
import { unlockAchievement } from '@/lib/achievements'
import { useExplorer } from '@/lib/explorer-store'
import { CardButton, FillMeter, MeterRow, PeriodCard } from './card-kit'

export default function HalogenBench() {
  const powered = useExplorer((s) => s.powered)
  const setPowered = useExplorer((s) => s.setPowered)
  const halogenMode = useExplorer((s) => s.halogenMode)
  const setHalogenMode = useExplorer((s) => s.setHalogenMode)
  const blackening = useExplorer((s) => s.bulbBlackening)
  const mode = useExplorer((s) => s.mode)
  const setMode = useExplorer((s) => s.setMode)
  const startTour = useExplorer((s) => s.startTour)
  const hidden = useExplorer((s) => s.cleanUI || s.tourStep >= 0 || s.achievementsOpen)
  const [tested, setTested] = useState<Partial<Record<HalogenMode, boolean>>>({})

  if (hidden) return null

  const active = HALOGEN_MODES[halogenMode]
  const clarity = Math.max(0, 1 - blackening)

  const togglePower = () => {
    const next = !powered
    setPowered(next)
    if (next) {
      const updated = { ...tested, [halogenMode]: true }
      setTested(updated)
      if (updated.baseline && updated.iodine) unlockAchievement('comparison-1959')
    }
  }

  return (
    <PeriodCard
      label="Quartzline test bench"
      className="inset-x-3 bottom-3 max-h-[50dvh] overflow-y-auto sm:left-auto sm:right-5 sm:bottom-5 sm:max-h-[60dvh] sm:w-[420px]"
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 className="font-serif text-lg leading-tight text-[#3b3226]">GE Quartzline test bench</h2>
          <p className="mt-0.5 text-xs text-[#6c5540]">
            {HALOGEN_RATING.model} · {HALOGEN_RATING.lengthInches} in · {HALOGEN_RATING.watts} W · {HALOGEN_RATING.volts} V
          </p>
        </div>
        <CardButton variant="ghost" onClick={() => startTour(HALOGEN_TOUR.length)}>Guided tour</CardButton>
      </div>

      <div className="mt-2.5 flex flex-wrap gap-2" role="group" aria-label="Choose quartz lamp fill">
        {(Object.keys(HALOGEN_MODES) as HalogenMode[]).map((choice) => (
          <CardButton
            key={choice}
            variant={halogenMode === choice ? 'dark' : 'ghost'}
            disabled={powered}
            aria-pressed={halogenMode === choice}
            onClick={() => setHalogenMode(choice)}
          >
            {HALOGEN_MODES[choice].short}
          </CardButton>
        ))}
        <CardButton
          variant="ghost"
          aria-pressed={mode === 'cutaway'}
          onClick={() => setMode(mode === 'cutaway' ? 'assembly' : 'cutaway')}
        >
          Cutaway
        </CardButton>
      </div>

      <div className="mt-3 rounded-lg border border-[#c8bc9f] bg-[#f3eddf] px-3 py-2.5">
        <div role="status" className="text-xs leading-relaxed text-[#594a39]">
          <p className="font-semibold text-[#344945]">{active.name}</p>
          <p className="mt-0.5">{active.description}</p>
        </div>
        <div className="mt-2">
          <MeterRow
            label="Simulated quartz wall clarity"
            value={`${Math.round(clarity * 100)}%`}
            valueClassName={clarity > 0.8 ? 'text-[#344945]' : 'text-[#8a4a2a]'}
          />
          <FillMeter value={clarity} color={clarity > 0.8 ? '#4a7a52' : '#8a5a3a'} label="Simulated quartz wall clarity" />
        </div>
        {mode === 'cutaway' && (
          <p className="mt-2 text-xs leading-relaxed text-[#594a39]">
            {halogenMode === 'iodine'
              ? 'Simulated cycle: gold motes show tungsten moving toward the warm quartz; violet motes show halogenated tungsten vapor returning to the hot coil. The colors and path are schematic, not molecular scale. Tracer detail follows graphics quality.'
              : 'Without iodine, evaporated tungsten condenses directly onto the close quartz wall.'}
          </p>
        )}
      </div>

      <div className="mt-2.5 flex flex-wrap items-center gap-2">
        <CardButton variant="dark" onClick={togglePower}>
          {powered ? 'Switch off' : 'Energize lamp'}
        </CardButton>
        {powered && (
          <span className="text-xs font-medium text-[#594a39]">
            {halogenMode === 'iodine' ? 'Iodine cycle holding wall clear' : 'Accelerated wall darkening active'}
          </span>
        )}
      </div>

      <div className="mt-2.5 rounded-lg border border-[#e0d3b4] bg-[#faf4e2] px-3 py-2 text-[11px] leading-relaxed text-[#594a39]">
        <p className="font-semibold text-[#3b3226]">GE 1960 Catalog Comparison (Manufacturer Data)</p>
        <p>
          500T3Q/CL Quartzline: <strong>{HALOGEN_RATING.quartzLineLpw} lm/W</strong> (≈{HALOGEN_RATING.ratedLifeHours.toLocaleString()} h) · Conventional 500 W PS-40: <strong>{HALOGEN_RATING.ps40Lpw} lm/W</strong>. The cycle keeps the quartz clear; higher filament heat and fill pressure provide the gain.
        </p>
      </div>
    </PeriodCard>
  )
}
