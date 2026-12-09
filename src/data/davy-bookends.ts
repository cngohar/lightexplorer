import type { LabMilestoneId } from '@/lib/lab-milestones'
import type { TechNodeId } from './tech-tree'

export type DavyEraKey = 'davy-1802' | 'davy-1808'
export type DavySvgVariant = 'platinum-fusion' | 'carbon-arc'

export interface DavyObservationItem {
  id: string
  label: string
  source: 'achievement' | 'milestone'
  milestoneId?: LabMilestoneId
  required?: boolean
}

export interface DavyPrologueScript {
  storageKey: string
  eyebrow: string
  title: string
  subtitle: string
  streetImage: string
  streetAlt: string
  streetCaption: string
  plateImage: string
  plateAlt: string
  svgVariant: DavySvgVariant
  hookHeading: string
  lines: readonly string[]
  evidenceNote: string
  enterLabel: string
}

export interface DavyEpilogueScript {
  eyebrow: string
  title: string
  subtitle: string
  svgVariant: DavySvgVariant
  provedLabel: string
  proved: string
  unsolved: string
  observations: readonly DavyObservationItem[]
  nextNodes: readonly {
    nodeId: TechNodeId
    yearLabel: string
    title: string
    summary: string
  }[]
}

export interface DavyBookendConfig {
  eraId: DavyEraKey
  prologue: DavyPrologueScript
  epilogue: DavyEpilogueScript
}

export const DAVY_BOOKENDS: Partial<Record<DavyEraKey, DavyBookendConfig>> & { 'davy-1802': DavyBookendConfig } = {
  'davy-1802': {
    eraId: 'davy-1802',
    prologue: {
      storageKey: 'le-davy-1802-prologue-seen',
      eyebrow: 'London · 1802 · Before the Electric Lamp',
      title: 'Davy’s Platinum-Strip Experiment',
      subtitle: 'No. 21 Albemarle Street · The Royal Institution',
      streetImage: '/davy/davy-1802-street-prologue.jpg',
      streetAlt: 'Interpretive 1802 evening view of No. 21 Albemarle Street in Georgian London with candlelit sash windows and oil streetlamps.',
      streetCaption: 'Interpretive Georgian frontage before Vulliamy’s 1837 classical façade.',
      plateImage: '/davy/davy-1802-apparatus-plate.jpg',
      plateAlt: 'Archival-style plate of four wooden galvanic troughs wired to two brass bench posts.',
      svgVariant: 'platinum-fusion',
      hookHeading: 'Can galvanic current turn bare metal into light?',
      lines: [
        'In 1802, electric lighting does not exist—Thomas Webster’s new theatre is still lit by candles and oil.',
        'Using Alessandro Volta’s two-year-old pile, Humphry Davy wired four wooden troughs—200 copper– and silver–zinc pairs in dilute nitric acid—to a pair of brass bench posts.',
        'Step inside No. 21, charge the bank, and watch thin platinum, steel wire, copper leaf, and charcoal close the circuit in open air.',
      ],
      evidenceNote: 'Four boxes, plate sizes, electrolyte, and specimen effects from Davy’s 1802 Journal report (pp. 165–166); street elevation and handling sequence reconstructed.',
      enterLabel: 'Enter the lab',
    },
    epilogue: {
      eyebrow: 'Chapter Epilogue · 1802',
      title: 'White Heat in Open Air',
      subtitle: 'What Davy’s theatre circuit proved—and what kept it from becoming a lamp',
      svgVariant: 'platinum-fusion',
      provedLabel: 'What 1802 proved',
      proved: 'Galvanic current reliably drives a thin conductor to white heat and visible incandescence without combustion fuel at the lecture bench.',
      unsolved: 'In open air, bare platinum fused and separated in seconds, steel and copper burned at their edges, and charcoal gave only a brief contact spark.',
      observations: [
        { id: 'davy-platinum-fusion', label: 'Platinum slip fused at white heat', source: 'achievement', required: true },
        { id: 'davy-steel-contact', label: 'Steel wire burned white at contact', source: 'milestone', milestoneId: 'davy-steel-contact' },
        { id: 'davy-copper-edges', label: 'Copper leaf flared green at edges', source: 'milestone', milestoneId: 'davy-copper-edges' },
        { id: 'charcoal-spark-observed', label: 'Charcoal contact spark & embers', source: 'achievement' },
        { id: 'davy-lecture-note', label: 'Reading-room fusion note saved', source: 'milestone', milestoneId: 'davy-lecture-note' },
      ],
      nextNodes: [
        {
          nodeId: 'arc-1809',
          yearLabel: '1808–10',
          title: 'Davy Carbon-Arc Demonstration',
          summary: 'Scale the battery underground to 2,000 double plates to sustain a continuous 4-inch open-air arc (following Petrov’s 1802/1803 arc).',
        },
        {
          nodeId: 'edison-1879',
          yearLabel: '1879',
          title: 'Edison Carbon-Filament Lamp',
          summary: 'Solve open-air oxidation and melting by sealing a high-resistance carbonized thread inside an evacuated glass globe.',
        },
      ],
    },
  },
}
