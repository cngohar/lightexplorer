'use client'

/**
 * OsramTourCard — the guided "From brittle wire to OSRAM" tour for the
 * 1904 workshop. A thin era wrapper around the shared TourCard; the
 * stops, camera poses and narration live in data/tungsten-tour.ts.
 */

import TourCard from '../TourCard'
import { TOUR_STOPS } from '@/data/tungsten-tour'

export default function OsramTourCard() {
  return <TourCard stops={TOUR_STOPS} ariaLabel="Guided tour — 1904 patent to drawn tungsten" />
}
