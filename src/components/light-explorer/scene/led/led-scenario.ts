import type { CampusJobScenario } from '../edison/campus-scenarios'

export const LED_HEADER_SCENARIO = {
  era: 'led' as unknown as CampusJobScenario['era'],
  year: 2000,
  place: 'Anan Reconstruction & DOE Annex',
  date: '1962–2013',
  finish: '',
  result: '',
  artifact: 'https://www.energy.gov/cmei/ssl/led-basics',
  names: {},
  initial: { index: 0, held: null, inventory: {} },
  orders: [],
  practices: [],
  stations: {},
} as unknown as CampusJobScenario
