import type { LindsayRun, Trial } from './lindsay-simulation'
import type { StationId } from './lindsay-layout'

export function lindsayObjective(run: LindsayRun, filed: boolean): { text: string; station: StationId } {
  if (!run.plates) return { text: 'Fit the one-inch plates in the battery chest.', station: 'battery' }
  if (!run.charged) return { text: 'Charge the six cells with electrolyte.', station: 'battery' }
  if (!run.link) return { text: 'Link the cells in series to drive the burner.', station: 'battery' }
  if (!run.burner || !run.remaining) return { text: 'Mount a fresh specimen between the brass posts.', station: 'burner' }
  if (!run.closed) return { text: 'Close the contact at the burner bench.', station: 'burner' }
  if (!Object.keys(run.observations).length) return { text: 'Read the book for three seconds at 18 inches.', station: 'rail' }
  if (!filed) return { text: 'File your 18-inch reading beside Lindsay’s letter.', station: 'ledger' }
  if (!run.observations[2] || !run.observations[3]) return { text: 'Compare two and three lights at the reading rail.', station: 'rail' }
  return { text: 'Compare the enclosed burner and the candle with a flax card.', station: 'burner' }
}

export function trialReport(trial: Trial, glass: boolean) {
  switch (trial) {
    case 'draft': return glass ? 'The tube sheltered the burner. The gust put out the candle.' : 'The exposed burner cooled in the gust and kept glowing. The candle went out.'
    case 'mist': return glass ? 'Mist struck the glass. The electric light held while the candle went out.' : 'Mist cooled the exposed specimen. The circuit stayed closed and the candle went out.'
    case 'glass-card': return 'The glass caused no new scorch mark on the flax-paper card.'
    case 'candle-card': return 'The candle scorched the edge of the flax-paper card.'
  }
}
