import type { ExperimentSEO } from './types'

/**
 * SEO metadata as data (plan §46.28).
 * The semantic HTML layer must exist independently of WebGL.
 */
export const SITE_URL = 'https://electrasim.com'

export const LIGHT_EXPLORER_SEO: ExperimentSEO = {
  slug: 'experimental/light-explorer',
  title: 'Light Explorer — Interactive History of Electric Light (1802–2013) | ElectraSim',
  description:
    'Trace electric lighting from Davy’s platinum and carbon-arc experiments to modern LEDs. Visit Thistle Hall to read by Lindsay’s 1835 Dundee model and test Edison’s carbon-filament lamp. Build lamps, inspect components, and run historical experiments in seventeen interactive workshops.',
  canonical: `${SITE_URL}/experimental/light-explorer/`,
  h1: 'Light Explorer — An Interactive History of Electric Light',
  ogImage: '/og/edison-light-explorer-og.png',
  ogImageAlt:
    'Historically grounded 3D reconstruction of the Edison 1879 carbon-filament lamp glowing on a laboratory workbench.',
  siteName: 'ElectraSim',
  keywords: [
    'incandescent lamp history',
    'light bulb history interactive',
    'James Bowman Lindsay constant electric light 1835',
    'Frederick de Moleyns incandescent lamp patent 9053',
    'Edison light bulb 1879',
    '1879 incandescent lamp',
    'Edison carbon filament',
    'carbon filament light bulb',
    'how Edison light bulb worked',
    'Edison lamp construction',
    'Menlo Park 1879 demonstration',
    'tungsten filament 1904',
    'Just and Hanaman tungsten lamp',
    'Langmuir gas-filled lamp 1913',
    'coiled-coil incandescent lamp 1936',
    'coiled coil filament',
    'irving langmuir nitrogen lamp',
    'quartzline halogen lamp 1959',
    'tungsten halogen cycle',
  ],
  breadcrumb: [
    { name: 'ElectraSim', url: SITE_URL },
    { name: 'Experimental Lab', url: `${SITE_URL}/experimental/` },
    { name: 'Light Explorer', url: `${SITE_URL}/experimental/light-explorer/` },
    { name: 'Edison 1879 Lamp', url: `${SITE_URL}/experimental/light-explorer/edison-1879/` },
  ],
  schemaTypes: ['WebPage', 'WebApplication', 'BreadcrumbList'],
  indexable: true,
  publishedAt: '2025-01-01T00:00:00.000Z',
  modifiedAt: '2026-11-30T00:00:00.000Z',
}
