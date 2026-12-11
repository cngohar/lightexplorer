'use client'

/**
 * AchievementCabinet — the shared "laboratory record" card: a period-styled
 * cabinet of discoveries across all three eras, plus the unlock toast and
 * the silent AchievementDirector that watches the explorer store for the
 * moment-of-discovery predicates (first light, brittle snap, full fill…).
 *
 * The card mounts ONCE at the app root (every era + safe on the gateway),
 * styled from the shared card-kit primitives; unlocks persist through
 * lib/achievements and survive visits.
 */

import { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Cog,
  Eye,
  Flame,
  Hourglass,
  Lightbulb,
  Lock,
  Map,
  Moon,
  Scissors,
  Timer,
  Trophy,
  Type,
  Wind,
} from 'lucide-react'
import { useExplorer } from '@/lib/explorer-store'
import { motionPref } from '@/lib/motion-preference'
import {
  ACHIEVEMENTS,
  achievementEraLabel,
  drainPendingAchievementToasts,
  formatUnlockDate,
  recordEraVisit,
  unlockAchievement,
  useUnlockedAchievements,
  type Achievement,
  type AchievementEra,
} from '@/lib/achievements'
import { CardHeader, CardProse, FillMeter, MeterRow, PeriodCard } from './card-kit'

// ── The cabinet card ─────────────────────────────────────────

const ERA_ORDER: AchievementEra[] = ['1802', '1808', '1835', '1840', '1841', '1858', '1878', '1879', '1904', '1913', '1936', '1938', '1959', '1962', '1980', '2000', 'timeline']

/** Per-achievement icon — shown lit once unlocked, as a dim silhouette
 *  while locked (the row keeps its title, never its how-to). */
const ACH_ICON: Record<string, typeof Lightbulb> = {
  'lindsay-reading-1835': Eye,
  'lindsay-split-lights': Lightbulb,
  'lindsay-ledger-note': Type,
  'geissler-discharge-1858': Eye,
  'swan-carbon-1878': Lightbulb,
  'demoleyns-patent-glow': Lightbulb,
  'delarue-steady-glow': Timer,
  'delarue-theatre-arc': Lightbulb,
  'first-light': Lightbulb,
  'shift-1879': Lightbulb,
  overload: Flame,
  sealed: Wind,
  'trials-record': Hourglass,
  'tour-1879': Map,
  brittle: Scissors,
  'sinter-won': Flame,
  'drawn-wire': Scissors,
  'tour-1904': Map,
  nitrogen: Wind,
  'read-glass': Eye,
  'gas-recipe-win': Timer,
  'coil-wound': Cog,
  'tour-1913': Map,
  'shift-1936': Lightbulb,
  'photometry-1936': Timer,
  'tour-1936': Map,
  'shift-1938': Lightbulb,
  'photometry-1938': Timer,
  'tour-1938': Map,
  'shift-1959': Lightbulb,
  'comparison-1959': Timer,
  'tour-1959': Map,
  'shift-1962': Lightbulb,
  'tour-1962': Map,
  'shift-1980': Lightbulb,
  'tour-1980': Map,
  'campaign-2000': Lightbulb,
  'photometry-2000': Timer,
  'tour-2000': Map,
  'traveled-light': Map,
  'night-watch': Moon,
  'osram-cheers': Type,
}

function AchievementRow({ a, unlockedAt }: { a: Achievement; unlockedAt?: number }) {
  const unlocked = unlockedAt != null
  const Icon = ACH_ICON[a.id] ?? Trophy
  return (
    <li className="flex items-start gap-2.5 py-2">
      <span
        aria-hidden
        className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border ${
          unlocked
            ? 'border-[#c9a86a] bg-[#faf0d8] text-[#8a6a20]'
            : 'border-[#ddd2b8] bg-[#f6efdd] text-[#b0a284]'
        }`}
      >
        {unlocked ? (
          <Icon className="h-3.5 w-3.5" />
        ) : (
          <span className="relative flex items-center justify-center">
            <Icon className="h-3.5 w-3.5 opacity-35" />
            <Lock className="absolute -bottom-0.5 -right-1 h-2 w-2" strokeWidth={2.5} />
          </span>
        )}
      </span>
      <div className="min-w-0">
        <p className="flex flex-wrap items-baseline gap-x-2 text-[13px] font-semibold leading-snug text-[#3b3226]">
          {unlocked ? (
            a.title
          ) : (
            <span className="text-[#8a7a5c]">{a.title}</span>
          )}
          {unlocked && unlockedAt != null && (
            <span className="font-mono text-[9.5px] font-normal uppercase tracking-[0.12em] text-[#a89878]">
              {formatUnlockDate(unlockedAt)}
            </span>
          )}
        </p>
        {unlocked ? (
          <p className="mt-0.5 text-[11.5px] leading-snug text-[#6a5a44]">{a.detail}</p>
        ) : (
          // Surprise mode: locked rows keep their title + silhouette icon
          // but NEVER the how-to — the discovery stays the visitor's own.
          <p className="mt-0.5 text-[11.5px] italic leading-snug text-[#a89878]">
            Undiscovered — the laboratories keep this one quiet.
          </p>
        )}
      </div>
    </li>
  )
}

export default function AchievementCabinet() {
  const open = useExplorer((s) => s.achievementsOpen)
  const setOpen = useExplorer((s) => s.setAchievementsOpen)
  const unlocked = useUnlockedAchievements()

  const unlockedCount = ACHIEVEMENTS.reduce((n, a) => n + (unlocked[a.id] != null ? 1 : 0), 0)
  const fraction = unlockedCount / ACHIEVEMENTS.length

  return (
    <AnimatePresence>
      {open && (
        <PeriodCard
          label="Achievement cabinet"
          className="inset-x-3 bottom-[4.25rem] max-h-[min(74dvh,560px)] overflow-y-auto sm:inset-x-auto sm:right-3 sm:w-[400px] [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-[#d8c9a8] [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar]:w-1.5"
        >
          <CardHeader
            icon={Trophy}
            tag="Laboratory record"
            title="Achievement cabinet"
            onClose={() => setOpen(false)}
            closeLabel="Close the achievement cabinet"
          />
          <div className="mt-2.5">
            <MeterRow
              label={`${unlockedCount} of ${ACHIEVEMENTS.length} discovered`}
              value={`${Math.round(fraction * 100)}%`}
            />
            <FillMeter value={fraction} className="mt-1.5" label="Achievements discovered" />
          </div>
          <CardProse size="sm" className="mt-2">
            Every experiment, tour and quiet charm you find in the laboratories is kept here —
            undiscovered rows keep their secret until you meet them. The record survives
            between visits.
          </CardProse>

          <div className="mt-1 divide-y divide-[#eee2c6]">
            {ERA_ORDER.map((era) => {
              const items = ACHIEVEMENTS.filter((a) => a.era === era)
              if (items.length === 0) return null
              const eraUnlocked = items.reduce((n, a) => n + (unlocked[a.id] != null ? 1 : 0), 0)
              return (
                <section key={era} aria-label={achievementEraLabel(era)} className="py-2">
                  <p className="flex items-baseline justify-between text-[10px] font-bold uppercase tracking-[0.2em] text-[#8a6a3a]">
                    {achievementEraLabel(era)}
                    <span className="font-mono text-[9.5px] tabular-nums text-[#a89878]">
                      {eraUnlocked}/{items.length}
                    </span>
                  </p>
                  <ul className="mt-0.5 divide-y divide-[#f2e8d0]">
                    {items.map((a) => (
                      <AchievementRow key={a.id} a={a} unlockedAt={unlocked[a.id]} />
                    ))}
                  </ul>
                </section>
              )
            })}
          </div>
        </PeriodCard>
      )}
    </AnimatePresence>
  )
}

// ── Unlock toast ─────────────────────────────────────────────

const TOAST_MS = 4600

/** Top-center "achievement unlocked" pill — drains the achievements queue. */
export function AchievementToasts() {
  const unlocked = useUnlockedAchievements()
  const [queue, setQueue] = useState<string[]>([])
  const [shown, setShown] = useState<{ id: string; n: number } | null>(null)
  const seq = useRef(0)

  // Every unlock bumps the snapshot — drain whatever piled up.
  useEffect(() => {
    const drained = drainPendingAchievementToasts()
    if (drained.length > 0) setQueue((q) => [...q, ...drained])
  }, [unlocked])

  // Pop the head of the queue into the shown slot. No timers here —
  // the dismissal owns its own effect below. (The original version set
  // its timeout INSIDE this effect: setting `shown` re-ran the effect,
  // whose cleanup cleared the timer it had just created, so the pill
  // never dismissed — the stuck-badge bug.)
  useEffect(() => {
    if (shown || queue.length === 0) return
    const id = queue[0]
    seq.current += 1
    setShown({ id, n: seq.current })
  }, [shown, queue])

  // One at a time: hold the shown pill for TOAST_MS, then release.
  useEffect(() => {
    if (!shown) return
    const t = setTimeout(() => {
      setShown(null)
      setQueue((q) => q.slice(1))
    }, TOAST_MS)
    return () => clearTimeout(t)
  }, [shown])

  const dismissShown = () => {
    setShown(null)
    setQueue((q) => q.slice(1))
  }

  const a = shown ? ACHIEVEMENTS.find((x) => x.id === shown.id) : null
  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed left-1/2 top-3 z-[60] flex w-full max-w-[92vw] -translate-x-1/2 justify-center"
    >
      <AnimatePresence>
        {shown && a && (
          <motion.button
            key={`${shown.id}-${shown.n}`}
            type="button"
            aria-label={`Achievement unlocked: ${a.title} — dismiss`}
            onClick={dismissShown}
            initial={motionPref.reduced ? { opacity: 0 } : { opacity: 0, y: -14, scale: 0.96 }}
            animate={motionPref.reduced ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 }}
            exit={motionPref.reduced ? { opacity: 0 } : { opacity: 0, y: -10, scale: 0.97 }}
            transition={{ duration: 0.4, ease: 'easeOut' }}
            className="pointer-events-auto flex max-w-full cursor-pointer items-center gap-2.5 rounded-full border border-[#c9a86a] bg-[#fffdf6]/95 py-2 pl-3 pr-4 text-left shadow-xl backdrop-blur transition hover:border-[#b08d57]"
          >
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#3b3226] text-[#f2d998]">
              <Trophy className="h-3.5 w-3.5" aria-hidden />
            </span>
            <span className="min-w-0">
              <span className="block text-[9px] font-bold uppercase tracking-[0.22em] text-[#b08d57]">
                Achievement unlocked
              </span>
              <span className="block truncate text-[12.5px] font-semibold text-[#3b3226]">
                {a.title}
              </span>
            </span>
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  )
}

// ── The silent director ──────────────────────────────────────

const TOUR_ID: Record<string, string> = {
  lab: 'tour-1879',
  tungsten: 'tour-1904',
  langmuir: 'tour-1913',
  'incandescent-era': 'tour-1936',
  fluorescent: 'tour-1938',
  halogen: 'tour-1959',
  hid: 'tour-1962',
  cfl: 'tour-1980',
  led: 'tour-2000',
}

/**
 * Watches the explorer store once at the app root and unlocks the
 * moment-of-discovery achievements. Explicit game verdicts (sinter win,
 * trials record, the 1913 recipe, the winding win, the OSRAM cheer) call
 * unlockAchievement() at their own scoring sites instead.
 */
export function AchievementDirector() {
  useEffect(() => {
    return useExplorer.subscribe((st, prev) => {
      // Visits — a clean era entry is the discovery. recordEraVisit
      // persists hidden per-era entries and answers whether every playable lab was visited.
      if (prev.view !== st.view && recordEraVisit(st.view)) {
        unlockAchievement('traveled-light')
      }

      // 1879: first light and the sealed bulb.
      if (st.view === 'lab') {
        if (!prev.powered && st.powered) unlockAchievement('first-light')
        if (!prev.sealed && st.sealed) unlockAchievement('sealed')
      }

      // 1904: the brittle sample, the 1910 corner walked to the end.
      if (!prev.brittleSnapped && st.brittleSnapped) unlockAchievement('brittle')
      if (prev.ductileStage !== 3 && st.ductileStage === 3) unlockAchievement('drawn-wire')

      // 1913: full pressure, a badly blackened glass.
      if (st.view === 'langmuir' && prev.gasFill < 0.99 && st.gasFill >= 0.99) {
        unlockAchievement('nitrogen')
      }
      if (prev.bulbBlackening < 0.4 && st.bulbBlackening >= 0.4) {
        unlockAchievement('read-glass')
      }

      // Guided tours — stepping onto the final stop earns the walk.
      if (st.tourStep >= 0 && st.tourStep === st.tourLength - 1 && prev.tourStep !== st.tourStep) {
        const tour = TOUR_ID[st.view]
        if (tour) unlockAchievement(tour)
      }

      // Any laboratory after dark.
      if (!prev.nightMode && st.nightMode) unlockAchievement('night-watch')
    })
  }, [])

  return null
}
