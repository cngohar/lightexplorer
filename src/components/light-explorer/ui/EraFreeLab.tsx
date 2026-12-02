'use client'

import EraHud from '@/components/light-explorer/ui/EraHud'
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
import { TUNGSTEN_BUILD_STEPS, TUNGSTEN_TIMELINE } from '@/data/tungsten-era'
import TungstenModeBar from '@/components/light-explorer/ui/tungsten/TungstenModeBar'
import TungstenInspector from '@/components/light-explorer/ui/tungsten/TungstenInspector'
import TungstenPowerPanel from '@/components/light-explorer/ui/tungsten/TungstenPowerPanel'
import TungstenVacuumPanel from '@/components/light-explorer/ui/tungsten/TungstenVacuumPanel'
import SinterGameCard from '@/components/light-explorer/ui/tungsten/SinterGameCard'
import DuctileCornerCard from '@/components/light-explorer/ui/tungsten/DuctileCornerCard'
import OsramTourCard from '@/components/light-explorer/ui/tungsten/OsramTourCard'
import BrittleLessonCard from '@/components/light-explorer/ui/tungsten/BrittleLessonCard'
import IncandescentBench from './IncandescentBench'
import FluorescentBench from './FluorescentBench'
import { INCANDESCENT_TOUR } from '@/data/incandescent-era'
import { FLUORESCENT_TOUR } from '@/data/fluorescent-era'
import { HALOGEN_TOUR } from '@/data/halogen-era'
import HalogenBench from './HalogenBench'
import type { EraId } from '@/lib/store/types'

export default function EraFreeLab({ era, onReturnToCampus }: { era: Exclude<EraId, 'edison-1879'>; onReturnToCampus: () => void }) {
  if (era === 'halogen') return (
    <>
      <EraHud era="halogen" badge="1959 · Nela Park" onReturnToCampus={onReturnToCampus} />
      <HalogenBench />
      <TourCard stops={HALOGEN_TOUR} ariaLabel="Guided tour — the 1959 Quartzline lamp" />
    </>
  )
  if (era === 'fluorescent') return (
    <>
      <EraHud era="fluorescent" badge="1938 · Nela Park" onReturnToCampus={onReturnToCampus} />
      <FluorescentBench />
      <TourCard stops={FLUORESCENT_TOUR} ariaLabel="Guided tour — the 1938 fluorescent lamp" />
    </>
  )
  if (era === 'incandescent-era') return (
    <>
      <EraHud era="incandescent-era" onReturnToCampus={onReturnToCampus} />
      <LangmuirModeBar incandescent />
      <IncandescentBench />
      <TourCard stops={INCANDESCENT_TOUR} ariaLabel="Guided tour — the coiled-coil lamp" />
    </>
  )
  return era === 'langmuir' ? (
    <>
      <EraHud era="langmuir" onReturnToCampus={onReturnToCampus} />
      <TimelineRail entries={LANGMUIR_TIMELINE} highlightId="breakthrough-1913" mobileTitle="Timeline · 1913" />
      <LangmuirModeBar />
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
    </>
  ) : (
    <>
      <EraHud era="tungsten" onReturnToCampus={onReturnToCampus} />
      <TimelineRail entries={TUNGSTEN_TIMELINE} highlightId="breakthrough-1904" mobileTitle="Timeline · 1904" />
      <TungstenModeBar />
      <TungstenInspector />
      <TungstenPowerPanel />
      <TungstenVacuumPanel />
      <BuildPanel
        steps={TUNGSTEN_BUILD_STEPS}
        badge="simplified reconstruction"
        badgeClassName="bg-[#f7ecd4] text-[#7a5a20]"
        closeLabel="Exit manufacturing sequence"
        widthClassName="sm:w-[430px]"
      />
      <BrittleLessonCard />
      <SinterGameCard />
      <DuctileCornerCard />
      <OsramTourCard />
    </>
  )
}
