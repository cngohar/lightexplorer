import type { LampComponentId } from './types'

/**
 * Guided tour — "Edison's demonstration walk" (1879 era).
 *
 * Five visitor-paced stops through the 31 December 1879 demonstration:
 * the electric-lighting system, the separate October thread experiment,
 * the evolving vacuum equipment, the Bristol-board demonstration lamp,
 * and the road to Pearl Street Station (1882).
 *
 * Camera poses reuse the tuned framings from CameraDirector
 * (overview / build-sequence close-ups) so each stop lands on a
 * well-composed view of the real scene geometry.
 */

export interface TourStop {
  /** Short headline of the stop. */
  title: string
  /** Era/place tag shown above the title. */
  tag: string
  /** Narration shown in the tour card. */
  text: string
  /** Camera pose [px, py, pz, tx, ty, tz] for this stop. */
  pose: [number, number, number, number, number, number]
  sourceRefs: string[]
  highlightPart?: LampComponentId
  focusPart?: LampComponentId
}

export const EDISON_TOUR_STOPS: TourStop[] = [
  {
    title: 'The demonstration night',
    tag: '31 December 1879 · 1/5',
    text: 'Edison’s team demonstrated an electric-lighting system at Menlo Park. About 70 lamps illuminated the grounds and buildings; the surviving Smithsonian Bristol-board lamp is reported as one of them. The lamp was one part of a larger system.',
    pose: [0.95, 1.95, 2.8, 0, 1.5, 0],
    sourceRefs: ['si-nmah-995925', 'si-nmah-705033', 'rutgers-chronology-1871-1880'],
  },
  {
    title: 'The filament hunt',
    tag: 'Materials bench',
    text: 'The first successful 22 October specimen was a straight carbonized cotton thread. After 13½ hours the team increased the battery cells; the bulb cracked about an hour later. By November, a cardboard strip bent into an arch gave the team a more promising lamp. That later Bristol-board form belongs to the December demonstration.',
    pose: [0.35, 1.66, 1.4, 0, 1.47, 0],
    highlightPart: 'carbon-filament',
    focusPart: 'carbon-filament',
    sourceRefs: ['rutgers-carbon-filament'],
  },
  {
    title: 'Why vacuum matters',
    tag: 'Vacuum pump',
    text: 'Air would consume a hot carbon filament. Menlo Park first used mechanical hand pumps, then developed arrangements combining Geissler and Sprengel mercury pumps. The glass tip connects the lamp to the pump. The apparatus is a reconstruction of the process.',
    pose: [-0.25, 1.5, 1.25, -0.85, 1.18, -0.15],
    highlightPart: 'glass-tip',
    sourceRefs: ['rutgers-platinum-filament'],
  },
  {
    title: 'Sealed and glowing',
    tag: 'The sealed burner',
    text: 'The demonstration lamp’s single-arch Bristol-board filament glows in a sealed, evacuated glass envelope, held by platinum connections. Its shape is distinct from the straight cotton thread tested in October. The lamp works as part of a lighting system, not on its own.',
    pose: [0.42, 1.8, 1.3, 0, 1.6, 0],
    highlightPart: 'platinum-clamps',
    focusPart: 'platinum-clamps',
    sourceRefs: ['si-nmah-705033', 'si-nmah-995925'],
  },
  {
    title: 'From bench to grid',
    tag: 'Machine Shop · Generator',
    text: 'A generator in the Machine Shop supplied the December demonstration. Charles Batchelor and Francis Upton helped Edison develop the tall bipolar dynamo. Conductors carried current to the laboratory, office and street lamps. The equipment’s placement is reconstructed. The work later informed Pearl Street Station in 1882.',
    pose: [1.9, 2.05, 2.5, 0.3, 1.15, 0.05],
    sourceRefs: ['rutgers-demo', 'rutgers-dynamo', 'doe-history'],
  },
]
