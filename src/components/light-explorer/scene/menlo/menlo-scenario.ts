import type { CampusScenario } from '../edison/campus-scenarios'
import { BUILDINGS } from '../edison/campus-layout'
import { PRACTICES, TONGS_TRIAL } from '../edison/campus-work'
import { NEW_SHIFT, ORDERS, PARTS, STATIONS } from '../edison/factory-work'

export const MENLO_SCENARIO: CampusScenario = {
  era: 'edison-1879', year: 1879, place: 'Menlo Park', date: '31 December 1879', yard: 'Menlo Park yard',
  finish: 'First light at Menlo Park', result: 'Your carbon filament is glowing inside its sealed glass globe.',
  upstairs: true, buildings: BUILDINGS, mapLabels: { lab: 'LAB', glass: 'GLASS', shop: 'SHOP' },
  stations: STATIONS, names: PARTS, toolName: 'glassworking tongs', toolTrial: TONGS_TRIAL, practices: PRACTICES,
  orders: ORDERS, initial: NEW_SHIFT,
  artifact: 'https://americanhistory.si.edu/collections/object/nmah_995925',
  notebook: 'December 1879 · The New Year’s Eve demonstration lamp',
  notes: [
    'The demonstration lamp used a carbonized Bristol-board horseshoe, platinum clamps and lead-ins, a free-blown glass envelope, and contact strips bound to the neck with thread.',
    'The team drew a vacuum through the glass tip, sealed it with a torch, and fitted the lamp into a separate holder. The modern lamp-work register links to Batchelor’s laboratory notebook entry for the October cotton-thread experiment.',
    'The historic compound sets the broad building order. Bench locations, tool pickups and working times are reconstructed.',
    'The original laboratory had an internal machine shop; the separate brick Machine Shop belongs to the later expansion. Its position here is a gameplay abstraction, not a verified December 1879 location. The Henry Ford reconstruction also spans multiple periods.',
    'Ludwig Boehm was Menlo Park’s first master glassblower and worked in the Glass House. The worker actions and individual task assignments in this scene are reconstructed.',
  ],
  sources: [
    ['Smithsonian · December demonstration lamp', 'https://americanhistory.si.edu/collections/object/nmah_995925'],
    ['Smithsonian · Bristol-board demonstration lamp', 'https://www.americanhistory.si.edu/it/collections/object/nmah_705033'],
    ['Smithsonian · Lamp and original wooden socket', 'https://americanhistory.si.edu/collections/object/nmah_996375'],
    ['The Henry Ford · Historic campus map', 'https://www.thehenryford.org/collections/explore/artifact/393411'],
    ['The Henry Ford · 1880 compound photograph', 'https://www.thehenryford.org/collections/explore/artifact/361335'],
    ['The Henry Ford · Glass House', 'https://www.thehenryford.org/collections/explore/artifact/353622'],
    ['The Henry Ford · Upstairs laboratory photograph', 'https://www.thehenryford.org/collections/explore/artifact/255776'],
    ['Rutgers Edison Papers · Expanding the Laboratory', 'https://edison.rutgers.edu/life-of-edison/biographical-essays/factory/expanding-the-laboratory'],
    ['The Henry Ford · Menlo Park reconstruction', 'https://www.thehenryford.org/collections/explore/articles/thomas-edisons-menlo-park-laboratory'],
    ['Rutgers Edison Papers · Carbon-filament experiments', 'https://edison.rutgers.edu/life-of-edison/biographical-essays/lighting/the-carbon-filament-lamp'],
    ['Rutgers Edison Papers · Vacuum pumps', 'https://edison.rutgers.edu/life-of-edison/biographical-essays/lighting/the-platinum-filament-lamp'],
    ['Rutgers Edison Papers · 1871–1880 chronology', 'https://edison.rutgers.edu/life-of-edison/chronology/1871-1880'],
  ],
}
