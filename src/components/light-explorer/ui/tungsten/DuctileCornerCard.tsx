'use client'

/**
 * DuctileCornerCard — the story card behind the "Next Chapter · 1910"
 * display in the workshop's front corner. Tells the Coolidge ductile-
 * tungsten story (hot-swaging → diamond-die drawing → the 1910 Mazda
 * lamp) with a four-step "walk the process" demo that animates the
 * corner table in the scene: sintered bar → hot-swaged → drawn wire →
 * the little demonstration bulb lighting its coiled filament.
 *
 * Guardrail (same as the brittle lesson): none of this belongs to the
 * 1904 lamp — it is deliberately kept a "note from the future".
 * Chrome comes from the shared card kit.
 */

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
    title: 'As sintered — this workshop\u2019s metal',
    text: 'The bar on the dish is sintered tungsten, exactly like the 1904 lamp on the test bench: hard, dense — and so brittle it snaps if you bend it. That brittleness is why the lamp needs short straight sections and an elaborate support cage.',
  },
  {
    title: 'Hot-swaged — Coolidge\u2019s key',
    text: 'At General Electric\u2019s Schenectady lab, William D. Coolidge spends years asking one question: what if the metal is worked HOT? Above roughly 1,000 °C tungsten finally yields. Passed through dies and annealed again and again, the bar slims down and its grains realign. Watch the die tap the glowing bar.',
  },
  {
    title: 'Drawn to wire',
    text: 'The swaged rod is pulled through diamond dies, thinner with every pass — down to wire finer than a hair, strong enough to bend at room temperature. Ductile at last: tungsten you can wind, not just clamp.',
  },
  {
    title: 'The 1910 lamp',
    text: 'Drawn wire coils into a tight helix — stronger, needing far less support, and running hotter for the same life. Lamps with drawn-wire filaments reach customers in 1910. The little bulb on the display is doing it right now.',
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
            tag="The next chapter · 1910"
            title="Ductile tungsten — drawn wire"
            onClose={() => setDuctileOpen(false)}
            closeLabel="Close the 1910 corner story"
          />

          <CardProse>
            This corner is a note from six years in the future. In 1904 nobody — not Just, not
            Hanaman — can bend tungsten. What follows is the process that changes that.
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
            <span className="font-semibold text-[#4a4033]">History guard:</span> none of this
            belongs to the 1904 lamp on the test bench — that one is sintered, non-ductile
            tungsten. Gas-filled lamps come even later (1913) — another era entirely.
          </NoteBox>
        </PeriodCard>
      )}
    </AnimatePresence>
  )
}
