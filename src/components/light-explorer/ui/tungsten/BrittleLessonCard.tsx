'use client'

/**
 * BrittleLessonCard — completes the §13 cause-and-effect chain after the
 * bench sample snaps: 1904 non-ductile → multiple sections + supports →
 * complicated mounting; later ductile tungsten → drawable wire → simpler
 * construction. Includes "cut a new sample" reset.
 *
 * Chrome comes from the shared card kit (cream tone = this card's
 * warmer parchment shade).
 */

import { AnimatePresence } from 'framer-motion'
import { RotateCcw } from 'lucide-react'
import { useExplorer } from '@/lib/explorer-store'
import { PeriodCard, CardHeader, NoteBox, CardButton } from '../card-kit'

export default function BrittleLessonCard() {
  const brittleSnapped = useExplorer((s) => s.brittleSnapped)
  const resetBrittleSample = useExplorer((s) => s.resetBrittleSample)
  const cleanUI = useExplorer((s) => s.cleanUI)
  const buildActive = useExplorer((s) => s.buildActive)

  return (
    <AnimatePresence>
      {brittleSnapped && !cleanUI && !buildActive && (
        <PeriodCard
          label="Why was it so complicated — brittle filament lesson"
          tone="cream"
          className="left-3 top-1/2 w-[calc(100vw-6rem)] max-w-[300px] -translate-y-1/2 lg:left-16"
        >
          <CardHeader
            tag="Why so complicated?"
            onClose={resetBrittleSample}
            closeLabel="Dismiss lesson"
          />

          <p className="mt-1.5 text-[13px] font-semibold leading-snug text-[#3b3226]">
            It snapped — early tungsten was non-ductile.
          </p>

          <ol className="mt-2.5 space-y-2 text-[11.5px] leading-relaxed text-[#6a5a42]">
            <li className="rounded-lg border border-[#eadcbc] bg-[#faf4e2] px-2.5 py-2">
              <span className="font-semibold text-[#4a4033]">1904 · non-ductile tungsten</span> →
              multiple straight sections → support structure → complicated mounting. That is the
              lamp on this bench.
            </li>
            <li className="rounded-lg border border-[#eadcbc] bg-[#faf4e2] px-2.5 py-2">
              <span className="font-semibold text-[#4a4033]">Later · ductile tungsten</span> →
              drawable wire → simpler construction → new lamp designs. Coolidge&apos;s process came
              years AFTER 1904 — a later milestone, not part of this invention.
            </li>
          </ol>

          <CardButton
            variant="brass"
            onClick={resetBrittleSample}
            className="mt-3 flex items-center gap-1.5"
          >
            <RotateCcw className="h-3 w-3" /> Cut a new sample
          </CardButton>
        </PeriodCard>
      )}
    </AnimatePresence>
  )
}
