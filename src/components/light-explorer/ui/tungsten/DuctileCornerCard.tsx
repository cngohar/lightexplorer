'use client'

import { AnimatePresence } from 'framer-motion'
import { ChevronLeft, ChevronRight, RotateCcw, Sparkles } from 'lucide-react'
import { useExplorer } from '@/lib/explorer-store'
import {
  PeriodCard,
  CardHeader,
  CardProse,
  NoteBox,
  MeterRow,
  DotProgress,
  CardButton,
} from '../card-kit'

const STAGES: { title: string; text: string }[] = [
  {
    title: 'As sintered — brittle tungsten',
    text: 'The sintered bar represents the brittle tungsten used in early paste-filament lamps. Several short arches and their supports let the lamp carry current without bending the material.',
  },
  {
    title: 'Hot-swaged — Coolidge\u2019s key',
    text: 'At General Electric in Schenectady, William D. Coolidge worked the sintered bar while hot. Successive swaging passes reduced its diameter. The display illustrates the action of a swaging die.',
  },
  {
    title: 'Drawn to wire',
    text: 'Drawing the swaged rod through successively smaller dies produced fine, flexible wire.',
  },
  {
    title: 'Early Mazda B · c. 1911',
    text: 'GE sold Mazda lamps from 1910. This study follows a c. 1911 Mazda B with one drawn filament, six upper and five lower copper hooks. The museum specimen also has Needham’s getter.',
  },
]

export default function DuctileCornerCard() {
  const ductileOpen = useExplorer((s) => s.ductileOpen)
  const ductileStage = useExplorer((s) => s.ductileStage)
  const setDuctileOpen = useExplorer((s) => s.setDuctileOpen)
  const setDuctileStage = useExplorer((s) => s.setDuctileStage)
  const stepDuctile = useExplorer((s) => s.stepDuctile)
  const cleanUI = useExplorer((s) => s.cleanUI)
  const buildActive = useExplorer((s) => s.buildActive)

  const last = ductileStage >= STAGES.length - 1
  const stageState = ['cold sintered bar', 'hot swaging', 'wire drawn', 'the lamp lights']

  return (
    <AnimatePresence>
      {ductileOpen && !cleanUI && !buildActive && (
        <PeriodCard
          label="The next chapter — 1910 ductile tungsten"
          className="left-3 bottom-[4.25rem] w-[calc(100vw-6rem)] max-w-[330px] max-h-[calc(100dvh-9rem)] overflow-y-auto [scrollbar-width:thin] [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-[#d8c9a8]"
        >
          <CardHeader
            icon={Sparkles}
            tag="Comparison exhibit · 1910–1912"
            title="Ductile tungsten — drawn wire"
            onClose={() => setDuctileOpen(false)}
            closeLabel="Close the 1910 corner story"
          />

          <CardProse>
            Coolidge’s hot-working process made flexible tungsten wire possible. Újpest licensed the technology in 1912.
          </CardProse>

          {/* walk-the-process */}
          <div className="mt-3 rounded-xl border border-[#eadcbc] bg-[#faf4e2] p-3">
            <MeterRow
              label={`Stage ${ductileStage + 1} of 4`}
              value={stageState[ductileStage]}
              valueClassName={last ? 'text-[#8a6a3a]' : 'text-[#3b3226]'}
            />
            <h4 className="mt-1.5 text-[12.5px] font-bold leading-snug text-[#3b3226]">
              {STAGES[ductileStage].title}
            </h4>
            <p className="mt-1 text-[11.5px] leading-relaxed text-[#6a5a42]">
              {STAGES[ductileStage].text}
            </p>
            <div className="mt-2.5 flex items-center gap-1.5">
              {ductileStage > 0 && (
                <CardButton
                  variant="ghost"
                  aria-label="Back one stage"
                  onClick={() => stepDuctile(-1)}
                  className="flex items-center gap-1 px-2.5"
                >
                  <ChevronLeft className="h-3 w-3" /> Back
                </CardButton>
              )}
              {last ? (
                <CardButton
                  variant="dark"
                  onClick={() => setDuctileStage(0)}
                  className="flex flex-1 items-center justify-center gap-1.5"
                >
                  <RotateCcw className="h-3 w-3" /> Walk it again
                </CardButton>
              ) : (
                <CardButton
                  variant="brass"
                  onClick={() => stepDuctile(1)}
                  className="flex flex-1 items-center justify-center gap-1.5"
                >
                  Next stage <ChevronRight className="h-3 w-3" />
                </CardButton>
              )}
            </div>
            <DotProgress
              count={STAGES.length}
              current={ductileStage}
              ariaLabel="Walk-the-process progress"
            />
          </div>

          <NoteBox className="mt-3">
            The early Mazda B study is a reconstruction based on the Smithsonian’s c. 1911 specimen.
            Langmuir’s nitrogen-filled lamp followed in 1913.
          </NoteBox>
        </PeriodCard>
      )}
    </AnimatePresence>
  )
}
