import { DESTINATIONS, STATIONS, elevation, type Footprint, type Station } from '../davy/davy-layout'
import { createHouseRoutes } from '../davy/davy-route'

export const LAB_Y = elevation(-2)
export const RACKS: readonly Footprint[] = [1.45, 4.25].flatMap((z) =>
  [-1.65, 1.65].map((x) => ({ x, z, w: 2.38, d: 2.04, level: -2 as const })))
export const ARC_STATIONS: readonly Station[] = [
  { id: 'laboratory', label: 'Subscription battery', room: 'Chemical laboratory', level: -2,
    x: 0, z: -0.62, look: [0, LAB_Y + 1.08, 1.48], focusWidth: 5.9, workSurfaces: RACKS },
  { ...STATIONS.find((s) => s.id === 'stage')!, label: 'Carbon-arc bench', look: [0, 1.17, -2.12], focusWidth: 0.53 },
  STATIONS.find((s) => s.id === 'folio')!,
]
export const ARC_DESTINATIONS = [...ARC_STATIONS, ...DESTINATIONS.filter((place) =>
  place.id !== 'laboratory' && !STATIONS.some((station) => station.id === place.id))]
export const ARC_ROUTES = createHouseRoutes(ARC_STATIONS, RACKS)
