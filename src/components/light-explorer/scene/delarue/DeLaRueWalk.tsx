import type { RefObject } from 'react'
import { WorkshopWalk, type WorkshopTarget } from '../campus/WorkshopWalk'
import type { CampusControls } from '../campus/useCampusControls'
import type { VisitorWork } from '../campus/visitor-work'
import { walkingGrid } from '../campus/walking-grid'
import { BUNHILL_LAYOUT } from './delarue-bunhill-layout'
import { MARYLEBONE_LAYOUT } from './delarue-marylebone-layout'
import { canStandIn, type Point, type Stop, type Venue } from './delarue-layout'

function routesFor(venue: Venue) {
  const canStand = (p: Point) => canStandIn(venue, p)
  return { canStand, ...walkingGrid(canStand) }
}
export const VENUES = { 'bunhill-row': BUNHILL_LAYOUT, 'marylebone-1836': MARYLEBONE_LAYOUT }
export const ROUTES = { 'bunhill-row': routesFor(BUNHILL_LAYOUT), 'marylebone-1836': routesFor(MARYLEBONE_LAYOUT) }
export type Walk = WorkshopTarget<Stop>

export function DeLaRueWalk({ venue, controls, work, focus, reduced, single, arrive, onArea }: {
  venue: Venue
  controls: RefObject<CampusControls<Walk>>
  work: VisitorWork
  focus: Stop | null
  reduced: boolean
  single: boolean
  arrive: (stop?: Stop) => void
  onArea: (place: string) => void
}) {
  const atStation = !!focus && focus.id !== 'street' && focus.id !== 'entry'
  const wide = focus?.id === 'lecture' || focus?.id === 'gallery'
  const detail = single && focus?.id === 'battery'
  const point = detail ? [-2.19, 0.98, -2.46] as [number, number, number] : focus?.look
  const areaAt = (p: Point) => p.z > 0 ? venue.street : venue.id === 'bunhill-row' ? 'Private workshop'
    : p.z > -12.8 ? 'Townhouse passage' : 'Lecture theatre'
  return <WorkshopWalk start={venue.stops[0]} routes={ROUTES[venue.id]} {...{ controls, work, focus, atStation, areaAt, reduced, arrive, onArea }}
    framing={atStation && !wide && point ? { point, width: detail ? 0.5 : 2.26, detail } : undefined} />
}
