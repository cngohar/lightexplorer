import type { AppView, EraId } from '@/lib/store/types'

type Workshop = {
  view: Exclude<AppView, 'gateway'>
  place: string
  sign: string
  task: string
  sky: string
  wall: string
  trim: string
  roof: string
  ground: string
  foliage: string
  light: string
}

export const WORKSHOPS = {
  'edison-1879': {
    view: 'lab',
    place: 'Menlo Park, New Jersey',
    sign: 'MENLO PARK LABORATORY',
    task: 'Build a carbon-filament lamp.',
    sky: '#c5b08b',
    wall: '#c8bb96',
    trim: '#5d4d38',
    roof: '#494438',
    ground: '#79724a',
    foliage: '#646847',
    light: '#ffe0a8',
  },
  tungsten: {
    view: 'tungsten',
    place: 'Budapest, Hungary',
    sign: 'TUNGSTEN WORKSHOP',
    task: 'Shape a tungsten filament and build a lamp.',
    sky: '#9a8177',
    wall: '#a26551',
    trim: '#4c4642',
    roof: '#48474b',
    ground: '#72655d',
    foliage: '#5d6157',
    light: '#ffbf88',
  },
  langmuir: {
    view: 'langmuir',
    place: 'Schenectady, New York',
    sign: 'GE RESEARCH LABORATORY',
    task: 'Wind a filament and build a gas-filled lamp.',
    sky: '#9aaeb0',
    wall: '#a79e89',
    trim: '#4b625f',
    roof: '#435052',
    ground: '#73817a',
    foliage: '#526c63',
    light: '#ffe1b0',
  },
  'incandescent-era': {
    view: 'incandescent-era',
    place: 'Incandescent lamp works',
    sign: 'LAMP ENGINEERING WORKS',
    task: 'Wind a coil inside a coil and test the finished lamp.',
    sky: '#a0b0b2',
    wall: '#ad9374',
    trim: '#39565a',
    roof: '#485150',
    ground: '#696e68',
    foliage: '#556c5d',
    light: '#ffd69b',
  },
  fluorescent: {
    view: 'fluorescent',
    place: 'Nela Park, East Cleveland, Ohio',
    sign: 'FLUORESCENT LAMP WORKS',
    task: 'Coat a glass tube, seal in the electrodes, then test the discharge.',
    sky: '#9daeb8',
    wall: '#9a7868',
    trim: '#385a61',
    roof: '#3d4c54',
    ground: '#656d65',
    foliage: '#4c6661',
    light: '#e8f4e0',
  },
} satisfies Record<EraId, Workshop>

export function hasWorkshop(visual: string): visual is EraId {
  return Object.hasOwn(WORKSHOPS, visual)
}
