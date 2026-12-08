import type { LedFocus } from './led-layout'

export interface LedChapter {
  id: number
  title: string
  date: string
  focus: LedFocus
  objective: string
  brief: string
  actionLabel: string
  result: string
  sources: string[]
}

export const LED_CHAPTERS: LedChapter[] = [
  {
    id: 1,
    title: 'From indicator to illumination',
    date: '1962–1989',
    focus: 'origin',
    objective: 'Compare the 1962 red, 1971–73 early GaN, and 1989 Cree SiC blue indicators.',
    brief:
      'Visit the Origins Gallery and inspect all four dated exhibits (1962 GaAsP red, 1971–73 early GaN, 1989 SiC blue, and 1993 bright nitride blue) to see why early LEDs served as colored indicators while CFL and HID lamps lit rooms.',
    actionLabel: 'Inspect all 4 indicator & emitter exhibits',
    result:
      'Visible red LEDs appeared in 1962 and Cree commercialized a low-output SiC blue indicator in 1989. General room lighting remained out of reach until high-luminance nitride blue emitters opened the door to white conversion.',
    sources: ['holonyak-bevacqua-1962', 'national-academies-ssl-ch3', 'cree-history-1989', 'nichia-history'],
  },
  {
    id: 2,
    title: 'Make a bright blue emitter',
    date: '1985–1993',
    focus: 'nitride',
    objective: 'Inspect the 5 simplified GaN device layers and illuminate the 1993 nitride blue LED.',
    brief:
      'Walk to the Nitride Crystal & GaN Bench. Step through the simplified semiconductor cross-section—from sapphire substrate and low-temperature AlN/GaN buffer to InGaN active layer and p-type GaN—then energize the 29 November 1993 bright blue emitter.',
    actionLabel: 'Verify the GaN layer stack & ignite 1993 blue LED',
    result:
      'High-quality GaN crystal growth (Akasaki & Amano’s low-temperature AlN buffer, Nakamura’s two-flow MOCVD), conductive p-GaN, and InGaN active layers made Nichia’s 29 November 1993 high-luminance nitride blue LED possible.',
    sources: ['jst-akasaki-2016', 'nobel-nakamura-bio', 'nobel-akasaki-rmp-2015', 'nichia-history'],
  },
  {
    id: 3,
    title: 'Make white light',
    date: '1995–1997',
    focus: 'whitelight',
    objective: 'Compare blue-only, blue + YAG phosphor, and RGB color mixing.',
    brief:
      'Move to the White-Light Conversion Bench. Toggle between monochromatic blue (~450 nm), Nichia’s 1996 blue + yellow YAG phosphor conversion (paralleled by Fraunhofer IAF’s 1997 Prize work), and separate RGB emitter mixing on the simulated spectrum.',
    actionLabel: 'Compare all 3 white-light modes',
    result:
      'Yellow YAG phosphor down-converted part of the blue InGaN peak into a broad yellow band so the blend appeared white from one chip; RGB mixing combines three separate narrow bands without phosphor.',
    sources: ['nichia-history', 'fraunhofer-iaf-1997', 'doe-led-basics'],
  },
  {
    id: 4,
    title: 'Package a lighting product',
    date: '1996 vs 2000–2012',
    focus: 'package',
    objective: 'Inspect the 7 DOE system parts and test the thermal heat sink.',
    brief:
      'At the Package & Systems Workshop, inspect how the 1996 conversion package differs from the 2012 Philips A19 system (emitter array, phosphor, board, driver, thermal path, optics, and base), and toggle the heat sink to see simulated junction heat.',
    actionLabel: 'Inspect system parts & verify thermal path',
    result:
      'A semiconductor chip alone is not a lamp: DOE identifies optics, driver, base, mechanical housing, and thermal management as essential parts of a lighting product—LEDs still generate junction heat that must be dissipated.',
    sources: ['doe-led-lamps', 'doe-led-basics', 'nichia-history'],
  },
  {
    id: 5,
    title: 'Test the 60 W replacement',
    date: '2008–2012',
    focus: 'photometry',
    objective: 'Power the instant-on bay and log both 2011 entry and 2012 production records.',
    brief:
      'Cross to the U.S. DOE Verification & L Prize Annex. Notice the instant-on LED response (no HID warm-up), then log both the 2011 tested-entry average (910 lm, 9.7 W, CRI 93) and the separate 2012 retail lamp (940 lm, 10 W, CRI 92) into your Notebook.',
    actionLabel: 'Log 2011 entry & 2012 production specs',
    result:
      'The tested 200-lamp pre-production cohort and the 2012 retail production lamp have distinct published values; both achieved roughly 93–94 lm/W compared with the 60 W incandescent target.',
    sources: ['doe-lprize-jan2012-entry', 'doe-lprize-may2012-update', 'doe-lprize-jan2012-prod', 'doe-lprize-jan2012-faq'],
  },
  {
    id: 6,
    title: 'From lab to market',
    date: '2000–2013',
    focus: 'yardDemo',
    objective: 'Review the 2000–2013 verification timeline and test the directional yard fixture.',
    brief:
      'Head out to the Directional Application Yard. Review the 2000 DOE program, Lighting Facts (Dec 2008 / 2009 record note), and the 2011–2013 L Prize 25,000-hour test follow-up, then switch on and aim the directional yard fixture.',
    actionLabel: 'Energize & aim directional fixture + review 2013 test',
    result:
      'Broad general lighting required verifiable photometry, 25,000-hour lumen-maintenance endurance (completed April 2013 for the entry lamps, separate from the 2012 lamp’s 30,000 h rating), driver compatibility, thermal design, and directional optics.',
    sources: ['doe-ssl-overview-2013', 'doe-lighting-facts-2010', 'doe-lighting-facts-web', 'doe-lprize-july2013-update'],
  },
]

export interface LedCampaignProgress {
  completed: number[]
  sandbox: boolean
}

const STORAGE_KEY = 'le-led-campaign-v1'

export function readLedProgress(): LedCampaignProgress {
  if (typeof window === 'undefined') return { completed: [], sandbox: false }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return { completed: [], sandbox: false }
    const parsed = JSON.parse(raw) as Partial<LedCampaignProgress>
    return {
      completed: Array.isArray(parsed.completed) ? parsed.completed.filter((n) => typeof n === 'number') : [],
      sandbox: Boolean(parsed.sandbox),
    }
  } catch {
    return { completed: [], sandbox: false }
  }
}

export function saveLedProgress(progress: LedCampaignProgress): void {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress))
  } catch {
    /* storage unavailable */
  }
}

export function ledChapterUnlocked(progress: LedCampaignProgress, chapterId: number): boolean {
  if (progress.sandbox || chapterId <= 1) return true
  return progress.completed.includes(chapterId - 1)
}
