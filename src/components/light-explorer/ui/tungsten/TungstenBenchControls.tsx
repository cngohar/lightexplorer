'use client'

import { TUNGSTEN_BUILD_STEPS } from '@/data/tungsten-era'
import BuildPanel from '../BuildPanel'
import BrittleLessonCard from './BrittleLessonCard'
import DepositionCard from './DepositionCard'
import DuctileCornerCard from './DuctileCornerCard'
import OsramTourCard from './OsramTourCard'
import SinterGameCard from './SinterGameCard'
import TungstenInspector from './TungstenInspector'
import TungstenPowerPanel from './TungstenPowerPanel'
import TungstenVacuumPanel from './TungstenVacuumPanel'

export default function TungstenBenchControls({ depositionStage, onDepositionStage }: {
  depositionStage: number
  onDepositionStage: (stage: number) => void
}) {
  return <>
    <TungstenInspector />
    <TungstenPowerPanel />
    <TungstenVacuumPanel />
    <BuildPanel
      steps={TUNGSTEN_BUILD_STEPS}
      badge="Later paste process · reconstruction"
      badgeClassName="bg-[#f7ecd4] text-[#7a5a20]"
      closeLabel="Exit manufacturing sequence"
      widthClassName="sm:w-[430px]"
    />
    <DepositionCard stage={depositionStage} onStage={onDepositionStage} />
    <BrittleLessonCard />
    <SinterGameCard />
    <DuctileCornerCard />
    <OsramTourCard />
  </>
}
