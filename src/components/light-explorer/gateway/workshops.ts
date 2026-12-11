import type { AppView, EraId } from '@/lib/store/types'

export const WORKSHOPS: Record<EraId, { view: Exclude<AppView, 'gateway'> }> = {
  'davy-1802': { view: 'davy-1802' },
  'cotton-thread-1879': { view: 'cotton-thread-1879' },
  'copper-leads-1879': { view: 'copper-leads-1879' },
  'swan-1878': { view: 'swan-1878' },
  'geissler-1850s': { view: 'geissler-1850s' },
  'demoleyns-1841': { view: 'demoleyns-1841' },
  'delarue-1840': { view: 'delarue-1840' },
  'lindsay-1835': { view: 'lindsay-1835' },
  'davy-1808': { view: 'davy-1808' },
  'edison-1879': { view: 'lab' },
  tungsten: { view: 'tungsten' },
  langmuir: { view: 'langmuir' },
  'incandescent-era': { view: 'incandescent-era' },
  fluorescent: { view: 'fluorescent' },
  halogen: { view: 'halogen' },
  hid: { view: 'hid' },
  cfl: { view: 'cfl' },
  led: { view: 'led' },
}

export function hasWorkshop(visual: string): visual is EraId {
  return Object.hasOwn(WORKSHOPS, visual)
}
