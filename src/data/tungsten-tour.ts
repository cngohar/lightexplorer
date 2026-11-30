/**
 * Guided tour — "From brittle wire to OSRAM" (1904 era).
 *
 * Seven visitor-paced stops that walk the Just–Hanaman process the way
 * a period guide would tell it, end on the OSRAM legacy (the name was
 * coined in 1906 from OSMIUM + WOLFRAM — the two competing metal
 * filaments of the day — and became the company we still know), and
 * close on the workshop's "Next Chapter · 1910" corner display — the
 * ductile-tungsten teaser kept honestly outside the 1904 story.
 *
 * Camera poses reuse the tuned manufacturing framings from
 * TungstenCameraDirector so each stop lands on a well-composed view.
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
}

export const TOUR_STOPS: TourStop[] = [
  {
    title: 'Budapest, 1904 — the tungsten problem',
    tag: 'Guided tour · 1/7',
    text: 'Sintered tungsten conducts electricity beautifully and outlasts carbon — but the metal is so brittle that a finished rod snaps if you so much as bend it. Alexander Just and Franz Hanaman, a chemist and a businessman in this city, are racing to turn it into lamp filament.',
    pose: [1.05, 1.95, 3.0, 0, 1.5, 0.35],
  },
  {
    title: 'Powder & paste',
    tag: 'Preparation bench',
    text: 'It starts as dust: tungsten powder mixed with an organic binder into a stiff grey paste — worked here in the mortar, weighed on the assay balance. Nothing about the paste resembles a wire yet.',
    pose: [-2.2, 1.75, 0.9, -3.1, 1.15, -1.0],
  },
  {
    title: 'Pressing the pastille',
    tag: 'Forming press',
    text: 'The paste is squeezed through a diamond die into thin threads. They hold their shape, but one pinch and they crumble — these “candles” cannot be coiled like carbon thread. They must be made dense by fire, not by bending.',
    pose: [-1.5, 1.62, -0.28, -2.2, 1.12, -0.9],
  },
  {
    title: 'Sintering — fire makes the metal',
    tag: 'Furnace station',
    text: 'In the muffle furnace the pastille is heated to around 3,000 °C by its own current — just below melting. The grains fuse into solid metal: sintering. It is still unworkable afterwards — that brittleness was the price until ductile tungsten arrived in 1909–10. (Fancy a try? The sintering challenge is optional — the furnace will not mind either way.)',
    pose: [2.0, 1.68, 0.75, 2.55, 1.22, -1.0],
  },
  {
    title: 'The vacuum worth keeping',
    tag: 'Lamp processing bench',
    text: 'Sections are clamped in series inside the bulb — no curves, the metal would snap. Then the hand pump evacuates the glass: at white heat any trace of air would destroy the filament in seconds. The exhaust tip is fused shut, sealing the vacuum in.',
    pose: [2.35, 1.7, 1.45, 2.7, 1.22, -0.42],
  },
  {
    title: 'Light — and the OSRAM legacy',
    tag: 'Test bench · the legacy',
    text: 'On the test bench the fragile lamp proves the point: whiter light, less power, longer life than carbon. Just & Hanaman’s process lit the world from 1904 — and the trademark born beside it, OSRAM (OSmium + WoLFRAM), still burns in millions of sockets today.',
    pose: [0.7, 1.85, 2.6, 0, 1.5, 0.42],
  },
  {
    title: 'The next chapter — 1910',
    tag: 'The 1910 corner',
    text: 'One more thing before you go — the display in the shop’s corner, dated six years ahead. Coolidge’s hot-worked, drawn tungsten wire bends where this workshop’s metal snaps, and coils where 1904 must clamp straight. Ductile tungsten arrives in 1910 — but that, as the plaque says, is the NEXT chapter. (Tap the display to walk the process yourself.)',
    pose: [-2.55, 1.45, 1.78, -4.52, 1.1, 1.5],
  },
]
