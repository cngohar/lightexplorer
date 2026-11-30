'use client'

/**
 * TourCard — the shared guided-tour card used by BOTH eras: the 1879
 * "Edison's demonstration walk" (5 stops) and the 1904 "From brittle
 * wire to OSRAM" tour (6 stops). Each stop flies the camera to a tuned
 * pose (CameraDirector / TungstenCameraDirector + the era's TOUR_STOPS)
 * and tells one chapter of the era's story. Visitor-paced: Back / Next
 * / close, no timers. The era files only supply their data + labels —
 * every visual and the stepping logic live here once, on the card kit.
 */

import { ChevronLeft, ChevronRight, Map } from 'lucide-react'
import { useExplorer } from '@/lib/explorer-store'
import { getSources } from '@/data/sources'
import { PeriodCard, CardHeader, CardProse, DotProgress, CardButton } from './card-kit'

export interface TourStop {
  tag: string
  title: string
  text: string
  sourceRefs?: string[]
}

export default function TourCard({
  stops,
  ariaLabel,
  icon = Map,
}: {
  stops: TourStop[]
  /** Accessible name for the card. */
  ariaLabel: string
  icon?: typeof Map
}) {
  const tourStep = useExplorer((s) => s.tourStep)
  const stepTour = useExplorer((s) => s.stepTour)
  const endTour = useExplorer((s) => s.endTour)
  const entered = useExplorer((s) => s.entered)

  if (!entered || tourStep < 0 || tourStep >= stops.length) return null
  const stop = stops[tourStep]
  const sources = stop.sourceRefs ? getSources(stop.sourceRefs) : []
  const last = tourStep === stops.length - 1

  return (
    <PeriodCard
      label={ariaLabel}
      className="w-[calc(100vw-1.5rem)] sm:w-[400px] inset-x-3 bottom-[8.75rem] sm:inset-x-auto sm:left-1/2 sm:-translate-x-1/2 sm:bottom-[5.75rem]"
    >
      <CardHeader
        icon={icon}
        tag={stop.tag}
        title={stop.title}
        onClose={endTour}
        closeLabel="End the guided tour"
      />

      <CardProse>{stop.text}</CardProse>

      {sources.length > 0 && (
        <div className="mt-1 flex flex-wrap gap-x-2 gap-y-0.5">
          {sources.map((source) => (
            <a
              key={source.id}
              href={source.url}
              target="_blank"
              rel="noreferrer"
              className="text-[9px] text-[#8a6a3a] underline underline-offset-2"
            >
              {source.organization}
            </a>
          ))}
        </div>
      )}

      <DotProgress count={stops.length} current={tourStep} ariaLabel="Tour progress" />

      <div className="mt-2.5 flex gap-2">
        <CardButton
          variant="ghost"
          onClick={() => stepTour(-1)}
          disabled={tourStep === 0}
          className="flex items-center gap-1"
        >
          <ChevronLeft className="h-3.5 w-3.5" /> Back
        </CardButton>
        <CardButton
          variant="dark"
          onClick={() => (last ? endTour() : stepTour(1))}
          className="flex flex-1 items-center justify-center gap-1"
        >
          {last ? 'Finish tour' : 'Next stop'} <ChevronRight className="h-3.5 w-3.5" />
        </CardButton>
      </div>
    </PeriodCard>
  )
}
