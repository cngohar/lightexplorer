'use client'

import TimelineRail from '@/components/light-explorer/ui/TimelineRail'
import BuildPanel from '@/components/light-explorer/ui/BuildPanel'
import LangmuirModeBar from '@/components/light-explorer/ui/langmuir/LangmuirModeBar'
import LangmuirInspector from '@/components/light-explorer/ui/langmuir/LangmuirInspector'
import LangmuirPowerPanel from '@/components/light-explorer/ui/langmuir/LangmuirPowerPanel'
import LangmuirGasPanel from '@/components/light-explorer/ui/langmuir/LangmuirGasPanel'
import GasExperimentCard from '@/components/light-explorer/ui/langmuir/GasExperimentCard'
import WindingGameCard from '@/components/light-explorer/ui/langmuir/WindingGameCard'
import TourCard from '@/components/light-explorer/ui/TourCard'
import { LANGMUIR_BUILD_STEPS, LANGMUIR_TIMELINE } from '@/data/langmuir-era'
import { LANGMUIR_TOUR_STOPS } from '@/data/langmuir-tour'
import IncandescentBench from './IncandescentBench'
import FluorescentBench from './FluorescentBench'
import { INCANDESCENT_TOUR } from '@/data/incandescent-era'
import { FLUORESCENT_TOUR } from '@/data/fluorescent-era'
import { HALOGEN_TOUR } from '@/data/halogen-era'
import HalogenBench from './HalogenBench'
import type { EraId } from '@/lib/store/types'
import type { LangmuirInspection } from '../scene/langmuir/langmuir-campus'
import { useExplorer } from '@/lib/explorer-store'

export default function EraFreeLab({ era }: {
  era: Exclude<EraId, 'davy-1802' | 'davy-1808' | 'lindsay-1835' | 'delarue-1840' | 'demoleyns-1841' | 'geissler-1850s' | 'swan-1878' | 'copper-leads-1879' | 'edison-1879' | 'tungsten' | 'langmuir' | 'hid' | 'cfl' | 'led'>
}) {
  if (era === 'halogen') return (
    <>
      <HalogenBench />
      <TourCard stops={HALOGEN_TOUR} ariaLabel="Guided tour — the 1959 Quartzline lamp" />
    </>
  )
  if (era === 'fluorescent') return (
    <>
      <FluorescentBench />
      <TourCard stops={FLUORESCENT_TOUR} ariaLabel="Guided tour — the 1938 fluorescent lamp" />
    </>
  )
  if (era === 'incandescent-era') return (
    <>
      <LangmuirModeBar incandescent />
      <IncandescentBench />
      <TourCard stops={INCANDESCENT_TOUR} ariaLabel="Guided tour — the coiled-coil lamp" />
    </>
  )
}

export function LangmuirCampusPanels({ focus, onVisit, disabled }: {
  focus?: LangmuirInspection
  onVisit: (id: LangmuirInspection, onArrival?: () => void) => void
  disabled: boolean
}) {
  const clean = useExplorer((state) => state.cleanUI)
  return (
    <div hidden={clean}>
      <TimelineRail entries={LANGMUIR_TIMELINE} highlightId="breakthrough-1913" mobileTitle="Timeline · 1913" />
      <LangmuirModeBar onVisit={onVisit} focus={focus} disabled={disabled} />
      <LangmuirInspector />
      <LangmuirPowerPanel />
      <LangmuirGasPanel />
      <BuildPanel
        steps={LANGMUIR_BUILD_STEPS}
        badge="simplified reconstruction"
        badgeClassName="bg-[#f7ecd4] text-[#7a5a20]"
        closeLabel="Exit manufacturing sequence"
        widthClassName="sm:w-[430px]"
      />
      <TourCard
        stops={LANGMUIR_TOUR_STOPS}
        ariaLabel="Guided tour — the man who filled the bulb"
      />
      <GasExperimentCard />
      <WindingGameCard />
    </div>
  )
}
