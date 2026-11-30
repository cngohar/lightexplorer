'use client'

/**
 * EdisonTourCard — the guided "Edison's demonstration walk" for the
 * 1879 lab. A thin era wrapper around the shared TourCard; the stops,
 * camera poses and narration live in data/edison-tour.ts.
 */

import { useExplorer } from '@/lib/explorer-store'
import TourCard from './TourCard'
import { EDISON_TOUR_STOPS } from '@/data/edison-tour'

export default function EdisonTourCard() {
  const clean = useExplorer((s) => s.cleanUI)
  if (clean) return null
  return <TourCard stops={EDISON_TOUR_STOPS} ariaLabel="Guided tour — Edison's demonstration walk" />
}
