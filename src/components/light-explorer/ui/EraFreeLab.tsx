'use client'

import LangmuirHud from '@/components/light-explorer/ui/langmuir/LangmuirHud'
import LangmuirModeBar from '@/components/light-explorer/ui/langmuir/LangmuirModeBar'
import LangmuirInspector from '@/components/light-explorer/ui/langmuir/LangmuirInspector'
import LangmuirPowerPanel from '@/components/light-explorer/ui/langmuir/LangmuirPowerPanel'
import LangmuirGasPanel from '@/components/light-explorer/ui/langmuir/LangmuirGasPanel'
import LangmuirBuildPanel from '@/components/light-explorer/ui/langmuir/LangmuirBuildPanel'
import GasExperimentCard from '@/components/light-explorer/ui/langmuir/GasExperimentCard'
import WindingGameCard from '@/components/light-explorer/ui/langmuir/WindingGameCard'
import LangmuirTimelineRail from '@/components/light-explorer/ui/langmuir/LangmuirTimelineRail'
import TourCard from '@/components/light-explorer/ui/TourCard'
import { LANGMUIR_TOUR_STOPS } from '@/data/langmuir-tour'
import TungstenHud from '@/components/light-explorer/ui/tungsten/TungstenHud'
import TungstenModeBar from '@/components/light-explorer/ui/tungsten/TungstenModeBar'
import TungstenInspector from '@/components/light-explorer/ui/tungsten/TungstenInspector'
import TungstenPowerPanel from '@/components/light-explorer/ui/tungsten/TungstenPowerPanel'
import TungstenVacuumPanel from '@/components/light-explorer/ui/tungsten/TungstenVacuumPanel'
import TungstenBuildPanel from '@/components/light-explorer/ui/tungsten/TungstenBuildPanel'
import SinterGameCard from '@/components/light-explorer/ui/tungsten/SinterGameCard'
import DuctileCornerCard from '@/components/light-explorer/ui/tungsten/DuctileCornerCard'
import OsramTourCard from '@/components/light-explorer/ui/tungsten/OsramTourCard'
import TungstenTimelineRail from '@/components/light-explorer/ui/tungsten/TungstenTimelineRail'
import BrittleLessonCard from '@/components/light-explorer/ui/tungsten/BrittleLessonCard'
import IncandescentBench from './IncandescentBench'
import FluorescentBench from './FluorescentBench'
import { INCANDESCENT_TOUR } from '@/data/incandescent-era'
import { FLUORESCENT_TOUR } from '@/data/fluorescent-era'
import type { EraId } from '@/lib/store/types'

export default function EraFreeLab({ era, onReturnToCampus }: { era: Exclude<EraId, 'edison-1879'>; onReturnToCampus: () => void }) {
  if (era === 'fluorescent') return (
    <>
      <LangmuirHud badge="1938 · Nela Park" onReturnToCampus={onReturnToCampus} />
      <FluorescentBench />
      <TourCard stops={FLUORESCENT_TOUR} ariaLabel="Guided tour — the 1938 fluorescent lamp" />
    </>
  )
  if (era === 'incandescent-era') return (
    <>
      <LangmuirHud incandescent onReturnToCampus={onReturnToCampus} />
      <LangmuirModeBar incandescent />
      <IncandescentBench />
      <TourCard stops={INCANDESCENT_TOUR} ariaLabel="Guided tour — the coiled-coil lamp" />
    </>
  )
  return era === 'langmuir' ? (
    <>
      <LangmuirHud onReturnToCampus={onReturnToCampus} />
      <LangmuirTimelineRail />
      <LangmuirModeBar />
      <LangmuirInspector />
      <LangmuirPowerPanel />
      <LangmuirGasPanel />
      <LangmuirBuildPanel />
      <TourCard
        stops={LANGMUIR_TOUR_STOPS}
        ariaLabel="Guided tour — the man who filled the bulb"
      />
      <GasExperimentCard />
      <WindingGameCard />
    </>
  ) : (
    <>
      <TungstenHud onReturnToCampus={onReturnToCampus} />
      <TungstenTimelineRail />
      <TungstenModeBar />
      <TungstenInspector />
      <TungstenPowerPanel />
      <TungstenVacuumPanel />
      <TungstenBuildPanel />
      <BrittleLessonCard />
      <SinterGameCard />
      <DuctileCornerCard />
      <OsramTourCard />
    </>
  )
}
