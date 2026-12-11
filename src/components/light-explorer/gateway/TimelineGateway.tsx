'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import type { Transition, Variants } from 'framer-motion'
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Compass,
  GitBranch,
  Layers,
  Lock,
  MousePointerClick,
  Sparkles,
} from 'lucide-react'
import { hasOpenDialog } from '@/components/ui/dialog'
import { LIGHT_ERAS } from '@/data/eras'
import { LIGHT_EXPLORER_SEO } from '@/data/seo'
import { TECH_NODE_MAP, TECH_NODES, type TechNode, type TechNodeId } from '@/data/tech-tree'
import type { EraStatus, LightEra } from '@/data/types'
import { useUnlockedAchievements } from '@/lib/achievements'
import { loadMenloProgress } from '@/lib/menlo-progress'
import { recordLabMilestone, useLabMilestones } from '@/lib/lab-milestones'
import {
  countBuiltNodes,
  countResearchedNodes,
  isEraAccessible,
  migrateOriginAccess,
  readTechTreePrefs,
  resolveTechTreeStatuses,
  saveTechTreePrefs,
  setPendingLedChapter,
  type GatewayViewMode,
} from '@/lib/tech-tree'
import { readLedProgress } from '@/components/light-explorer/scene/led/led-campaign'
import { BulbSilhouette } from './BulbSilhouette'
import { TechNodeDrawer } from './TechNodeDrawer'
import { TechTreeBoard } from './TechTreeBoard'

/**
 * TimelineGateway — era-carousel gateway.
 * One bulb at a time, centered in the viewport, with left/right arrows
 * (and ← → keys / swipe) to walk the historical timeline. Available eras
 * glow and open a walkable approach to the laboratory.
 * Light / parchment / brass theme.
 */

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1]

/* ------------------------------ era visual config --------------------------- */

/**
 * Hero bulb sizing — deliberately moderate (vh-clamped so the bulb never
 * fills the screen and never breaks on short viewports).
 */
const STAGE_BULB: Record<LightEra['visual'], { mobile: string; desktop: string }> = {
  'davy-1802': { mobile: 'w-[clamp(130px,24vh,180px)]', desktop: 'md:w-[clamp(170px,32vh,270px)]' },
  'davy-1808': { mobile: 'w-[clamp(130px,24vh,180px)]', desktop: 'md:w-[clamp(170px,32vh,270px)]' },
  'cotton-thread-1879': { mobile: 'w-[clamp(116px,20vh,155px)]', desktop: 'md:w-[clamp(155px,28vh,225px)]' },
  'copper-leads-1879': { mobile: 'w-[clamp(132px,25vh,195px)]', desktop: 'md:w-[clamp(175px,33vh,270px)]' },
  'swan-1878': { mobile: 'w-[clamp(112px,22vh,175px)]', desktop: 'md:w-[clamp(165px,32vh,262px)]' },
  'geissler-1850s': { mobile: 'w-[clamp(146px,29vh,216px)]', desktop: 'md:w-[clamp(205px,38vh,300px)]' },
  'demoleyns-1841': { mobile: 'w-[clamp(114px,22vh,174px)]', desktop: 'md:w-[clamp(165px,31vh,258px)]' },
  'delarue-1840': { mobile: 'w-[clamp(140px,26vh,200px)]', desktop: 'md:w-[clamp(200px,36vh,300px)]' },
  'lindsay-1835': { mobile: 'w-[clamp(120px,24vh,180px)]', desktop: 'md:w-[clamp(170px,32vh,270px)]' },
  'edison-1879': { mobile: 'w-[clamp(100px,17vh,128px)]', desktop: 'md:w-[clamp(148px,23vh,200px)]' },
  tungsten: { mobile: 'w-[clamp(96px,16vh,124px)]', desktop: 'md:w-[clamp(142px,22vh,196px)]' },
  langmuir: { mobile: 'w-[clamp(96px,16vh,124px)]', desktop: 'md:w-[clamp(142px,22vh,196px)]' },
  'incandescent-era': { mobile: 'w-[clamp(96px,16vh,124px)]', desktop: 'md:w-[clamp(142px,22vh,196px)]' },
  fluorescent: { mobile: 'w-[clamp(150px,25vh,210px)]', desktop: 'md:w-[clamp(210px,32vh,290px)]' },
  halogen: { mobile: 'w-[clamp(150px,25vh,210px)]', desktop: 'md:w-[clamp(210px,32vh,290px)]' },
  hid: { mobile: 'w-[clamp(134px,22vh,172px)]', desktop: 'md:w-[clamp(174px,28vh,234px)]' },
  cfl: { mobile: 'w-[clamp(96px,16vh,124px)]', desktop: 'md:w-[clamp(140px,22vh,194px)]' },
  led: { mobile: 'w-[clamp(84px,14vh,110px)]', desktop: 'md:w-[clamp(120px,18vh,170px)]' },
}

/**
 * Subtle per-era background tints — crossfaded as the carousel moves.
 * Warm gaslight → hot tungsten → cool nitrogen → phosphor → crisp quartz → ice,
 * all at whisper opacity over the parchment base.
 */
const ERA_TINT: Record<LightEra['visual'], string> = {
  'davy-1802': 'radial-gradient(900px 500px at 50% 34%, rgba(100,132,98,0.13), transparent 70%)',
  'davy-1808': 'radial-gradient(900px 500px at 50% 34%, rgba(154,107,68,0.13), transparent 70%)',
  'cotton-thread-1879': 'radial-gradient(720px 460px at 50% 38%, rgba(176,141,87,0.17), transparent 72%)',
  'copper-leads-1879': 'radial-gradient(800px 480px at 50% 36%, rgba(184,111,59,0.16), transparent 72%)',
  'swan-1878': 'radial-gradient(800px 480px at 50% 36%, rgba(174,122,56,0.16), transparent 72%)',
  'geissler-1850s': 'radial-gradient(840px 460px at 50% 36%, rgba(151,119,157,0.19), transparent 72%)',
  'demoleyns-1841': 'radial-gradient(900px 500px at 50% 34%, rgba(177,136,75,0.16), transparent 70%)',
  'delarue-1840': 'radial-gradient(900px 500px at 50% 34%, rgba(96,136,139,0.18), transparent 70%)',
  'lindsay-1835': 'radial-gradient(900px 500px at 50% 34%, rgba(112,139,124,0.18), transparent 70%)',
  'edison-1879': 'radial-gradient(1000px 560px at 50% 34%, rgba(214,150,42,0.10), transparent 70%)',
  tungsten: 'radial-gradient(1000px 560px at 50% 30%, rgba(236,190,120,0.10), transparent 70%)',
  langmuir: 'radial-gradient(1000px 560px at 50% 30%, rgba(125,152,168,0.12), transparent 70%)',
  'incandescent-era': 'radial-gradient(1000px 560px at 50% 32%, rgba(217,154,43,0.09), transparent 70%)',
  fluorescent: 'radial-gradient(1000px 560px at 50% 32%, rgba(148,178,152,0.10), transparent 70%)',
  halogen: 'radial-gradient(1000px 560px at 50% 32%, rgba(242,196,112,0.12), transparent 70%)',
  hid: 'radial-gradient(1000px 560px at 50% 32%, rgba(211,157,66,0.17), transparent 70%)',
  cfl: 'radial-gradient(1000px 560px at 50% 32%, rgba(164,196,204,0.13), transparent 70%)',
  led: 'radial-gradient(1000px 560px at 50% 32%, rgba(138,168,182,0.10), transparent 70%)',
}

const STATUS_META: Record<EraStatus, { label: string; badgeClass: string; dotClass: string }> = {
  available: {
    label: 'Available now',
    badgeClass: 'border-[#b0761c]/50 bg-[#d99a2b]/15 text-[#8a6414] shadow-[0_0_14px_rgba(217,154,43,0.35)]',
    dotClass: 'text-[#b0761c]',
  },
  'coming-soon': {
    label: 'Coming soon',
    badgeClass: 'border-[#8b7a5c]/45 bg-[#8b7a5c]/10 text-[#77664a]',
    dotClass: 'text-[#8b7a5c]',
  },
  roadmap: {
    label: 'Roadmap',
    badgeClass: 'border-[#9b8a6a]/40 bg-[#9b8a6a]/10 text-[#857552]',
    dotClass: 'text-[#9b8a6a]',
  },
}

/* --------------------------------- fragments -------------------------------- */

function StatusBadge({ era, rm, delay, compact = false }: { era: LightEra; rm: boolean; delay: number; compact?: boolean }) {
  const meta = STATUS_META[era.status]
  const dot = era.status === 'available' ? '●' : '○'
  const badge = (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border font-semibold uppercase tracking-[0.2em] ${
        compact ? 'px-2 py-[2px] text-[8px]' : 'px-2.5 py-[3px] text-[9px]'
      } ${meta.badgeClass}`}
    >
      <span aria-hidden="true" className={meta.dotClass}>
        {dot}
      </span>
      {meta.label}
    </span>
  )
  if (era.status !== 'available') return badge
  return (
    <motion.span
      className="relative inline-flex"
      initial={{ opacity: 0, scale: rm ? 1 : 0.85 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={rm ? { duration: 0 } : { type: 'spring', stiffness: 260, damping: 16, delay }}
    >
      {!rm && (
        <motion.span
          aria-hidden="true"
          className="absolute inset-0 rounded-full"
          animate={{ boxShadow: ['0 0 0 0px rgba(217,154,43,0.4)', '0 0 0 9px rgba(217,154,43,0)'] }}
          transition={{ duration: 2.2, repeat: Infinity, ease: 'easeOut', delay: delay + 0.4 }}
        />
      )}
      {badge}
    </motion.span>
  )
}

/* --------------------------------- component -------------------------------- */

export default function TimelineGateway({ initialEraId, onSelectEra, onOpenTextGuide }: {
  initialEraId?: string
  onSelectEra: (era: LightEra) => void
  onOpenTextGuide: () => void
}) {
  const rm = useReducedMotion() ?? false
  const unlocked = useUnlockedAchievements()
  const labMilestones = useLabMilestones()
  const [ledCompleted, setLedCompleted] = useState<number[]>([])
  const [gatewayView, setGatewayView] = useState<GatewayViewMode>('tree')
  const [legacyMenloAccess, setLegacyMenloAccess] = useState(false)
  const [freeRoam, setFreeRoam] = useState(false)
  const [selectedNodeId, setSelectedNodeId] = useState<TechNodeId | null>(() => {
    if (!initialEraId) return null
    const eraVisual = LIGHT_ERAS.find((e) => e.id === initialEraId)?.visual
    const match = eraVisual
      ? TECH_NODES.find((n) => n.eraId === eraVisual && n.buildState === 'built-era') ??
        TECH_NODES.find((n) => n.eraId === eraVisual)
      : undefined
    return match ? match.id : null
  })
  const [index, setIndex] = useState(() => Math.max(0, LIGHT_ERAS.findIndex((era) => era.id === initialEraId)))
  const [dir, setDir] = useState(1)
  const [launching, setLaunching] = useState(false)
  const [lockedEraId, setLockedEraId] = useState<string | null>(null)
  const launchTimer = useRef<number | null>(null)
  const dragMoved = useRef(false)

  useEffect(() => {
    try { setLegacyMenloAccess(migrateOriginAccess(window.localStorage)) } catch { /* storage may be unavailable */ }
    if (loadMenloProgress().completed.includes(5)) recordLabMilestone('cotton-thread-1879')
    const prefs = readTechTreePrefs()
    setGatewayView(prefs.gatewayView)
    setFreeRoam(prefs.freeRoam)
    setLedCompleted(readLedProgress().completed)
    if (window.innerWidth < 768 && !initialEraId) {
      setSelectedNodeId(null)
    }
  }, [initialEraId])

  const statuses = useMemo(
    () => resolveTechTreeStatuses(unlocked, ledCompleted, freeRoam, labMilestones, legacyMenloAccess),
    [freeRoam, labMilestones, ledCompleted, unlocked, legacyMenloAccess],
  )
  const builtTotal = useMemo(() => countBuiltNodes(), [])
  const researchedCount = useMemo(() => countResearchedNodes(statuses), [statuses])
  const selectedNode = selectedNodeId ? TECH_NODE_MAP[selectedNodeId] : null

  const updateViewMode = useCallback(
    (nextView: GatewayViewMode) => {
      setGatewayView(nextView)
      saveTechTreePrefs({ freeRoam, gatewayView: nextView })
    },
    [freeRoam],
  )

  const toggleFreeRoam = useCallback(() => {
    setFreeRoam((prev) => {
      const next = !prev
      saveTechTreePrefs({ freeRoam: next, gatewayView })
      return next
    })
  }, [gatewayView])

  const era = LIGHT_ERAS[index]
  const eraBuilt = era.status === 'available'
  const eraAvailable = eraBuilt && isEraAccessible(era.visual, statuses, freeRoam)
  const prevEra = LIGHT_ERAS[(index - 1 + LIGHT_ERAS.length) % LIGHT_ERAS.length]
  const nextEra = LIGHT_ERAS[(index + 1) % LIGHT_ERAS.length]

  // Auto-dismiss the locked-era note after ~2.5s.
  useEffect(() => {
    if (!lockedEraId) return
    const t = window.setTimeout(() => setLockedEraId(null), 2500)
    return () => window.clearTimeout(t)
  }, [lockedEraId])

  // Clean up the launch timer if we unmount mid-press.
  useEffect(
    () => () => {
      if (launchTimer.current !== null) window.clearTimeout(launchTimer.current)
    },
    [],
  )

  const handleSelectEra = useCallback(
    (selection: LightEra, ledChapter?: number) => {
      if (launchTimer.current !== null) return
      setPendingLedChapter(ledChapter)
      setLaunching(true)
      launchTimer.current = window.setTimeout(() => onSelectEra(selection), rm ? 0 : 300)
    },
    [onSelectEra, rm],
  )

  const handleLaunchNode = useCallback(
    (node: TechNode) => {
      if (!node.eraId) return
      const targetEra = LIGHT_ERAS.find((e) => e.visual === node.eraId)
      if (!targetEra) return
      handleSelectEra(targetEra, node.ledChapter)
    },
    [handleSelectEra],
  )

  const paginate = useCallback((direction: number) => {
    setLockedEraId(null)
    setDir(direction)
    setIndex((i) => (i + direction + LIGHT_ERAS.length) % LIGHT_ERAS.length)
  }, [])

  const goTo = useCallback(
    (i: number) => {
      if (i === index) return
      setLockedEraId(null)
      setDir(i > index ? 1 : -1)
      setIndex(i)
    },
    [index],
  )

  // Keyboard navigation: ← → to browse in Carousel, Esc to close dossier in Tech Tree.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.isComposing || e.ctrlKey || e.metaKey || e.altKey || hasOpenDialog()) return
      if (gatewayView === 'tree') {
        if (e.key === 'Escape' && selectedNodeId) {
          e.preventDefault()
          setSelectedNodeId(null)
        }
        return
      }
      if (e.key === 'ArrowLeft') {
        e.preventDefault()
        if (!launching) paginate(-1)
      } else if (e.key === 'ArrowRight') {
        e.preventDefault()
        if (!launching) paginate(1)
      } else if (e.key === 'Enter' || e.key === ' ') {
        if (!eraAvailable || launching) return
        const target = e.target as HTMLElement | null
        if (target && target.closest('button, a, [role="button"], input, textarea, select')) return
        e.preventDefault()
        handleSelectEra(era)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [gatewayView, selectedNodeId, launching, eraAvailable, era, handleSelectEra, paginate])

  /** Transition helper — reduced motion collapses everything to the final state. */
  const tr = (delay: number, duration: number): Transition => ({
    delay: rm ? 0 : delay,
    duration: rm ? 0 : duration,
    ease: EASE,
  })

  const eraAriaLabel = (e: LightEra) =>
    e.status !== 'available'
      ? `${e.title}, ${e.year} — ${
          e.status === 'coming-soon' ? 'coming soon' : 'roadmap'
        }. This laboratory is not yet built.`
      : isEraAccessible(e.visual, statuses, freeRoam)
        ? `Travel to ${e.year} — ${e.title}`
        : `${e.title}, ${e.year} — Locked in Campaign. Complete earlier breakthroughs or enable Free Roam.`

  /* ---- directional slide for the era swap ---- */
  const stageVariants: Variants = {
    enter: (d: number) => ({ x: rm ? 0 : 52 * d, opacity: 0, scale: rm ? 1 : 0.97 }),
    center: { x: 0, opacity: 1, scale: 1 },
    exit: (d: number) => ({
      x: rm ? 0 : -52 * d,
      opacity: 0,
      scale: rm ? 1 : 0.97,
      transition: { duration: rm ? 0 : 0.22, ease: EASE },
    }),
  }

  const bulbDimClass = eraAvailable
    ? 'opacity-100 drop-shadow-[0_16px_32px_rgba(221,160,66,0.45)]'
    : 'opacity-[0.62] saturate-[0.85]'

  const navBtn = (direction: -1 | 1) => {
    const neighbour = direction === -1 ? prevEra : nextEra
    const Icon = direction === -1 ? ChevronLeft : ChevronRight
    return (
      <button
        type="button"
        aria-label={direction === -1 ? 'Previous era' : 'Next era'}
        title={`${direction === -1 ? 'Previous' : 'Next'} — ${neighbour.year} ${neighbour.shortLabel}`}
        onClick={() => paginate(direction)}
        className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-[#b08d57]/50 bg-[#fcf7ec]/80 text-[#6b5942] shadow-[0_6px_18px_rgba(90,70,40,0.12)] transition hover:border-[#b08d57] hover:bg-[#f6eed9] hover:text-[#4a3a29] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3f6e8c] active:scale-95 md:h-12 md:w-12"
      >
        <Icon className="h-5 w-5" aria-hidden="true" />
      </button>
    )
  }

  return (
    <main className="fixed inset-0 flex flex-col overflow-hidden bg-[#f7f1e3] font-sans text-[#3f3427]">
      {/* ---- background: parchment gradient, brass/blue light, CSS-only grain ---- */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[linear-gradient(180deg,#f8f2e6_0%,#f5eedb_45%,#efe6d2_100%)]"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[radial-gradient(1100px_520px_at_75%_-10%,rgba(176,141,87,0.14),transparent_65%)]"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[radial-gradient(900px_480px_at_8%_108%,rgba(63,110,140,0.08),transparent_60%)]"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 opacity-[0.45] [background-image:radial-gradient(rgba(120,96,60,0.09)_1px,transparent_1.4px)] [background-size:4px_4px]"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 opacity-50 [background-image:repeating-linear-gradient(90deg,rgba(139,111,69,0.045)_0px,rgba(139,111,69,0.045)_1px,transparent_1px,transparent_9px)]"
      />

      {/* ---- era tint: a whisper of colour that crossfades with the carousel ---- */}
      <AnimatePresence initial={false}>
        <motion.div
          key={era.id}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{ background: ERA_TINT[era.visual] }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: rm ? 0 : 0.9, ease: 'easeInOut' }}
        />
      </AnimatePresence>

      {/* ---- semantic layer for crawlers / screen readers ---- */}
      <h1 className="sr-only">{LIGHT_EXPLORER_SEO.h1}</h1>
      <p className="sr-only">{LIGHT_EXPLORER_SEO.description}</p>
      <p aria-live="polite" className="sr-only">
        Currently viewing {era.year} — {era.title}.{' '}
        {eraAvailable ? 'Available now. Press Enter to travel to this era.' : eraBuilt ? 'Locked in Campaign.' : 'Not yet built.'}
      </p>

      {/* ---- masthead ---- */}
      <header
        className={`relative z-20 shrink-0 px-4 text-center md:px-8 ${
          gatewayView === 'tree' ? 'pt-3 pb-2 md:pt-4' : 'pt-6 md:pt-10'
        }`}
      >
        <div
          className={
            gatewayView === 'tree'
              ? 'mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-2'
              : 'flex flex-col items-center'
          }
        >
          <motion.div
            aria-hidden="true"
            initial={{ opacity: 0, y: rm ? 0 : -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={tr(0, 0.9)}
            className={gatewayView === 'tree' ? 'text-left' : 'text-center'}
          >
            <p
              className={`flex items-center gap-2 text-[9px] font-medium uppercase tracking-[0.42em] text-[#8a6d3f] md:text-[10.5px] ${
                gatewayView === 'tree' ? 'justify-start' : 'justify-center'
              }`}
            >
              <Sparkles className="h-3 w-3 text-[#b08d57]" aria-hidden="true" />
              ElectraSim
            </p>
            <div
              className={`font-semibold leading-none tracking-[0.16em] text-[#3a2f21] ${
                gatewayView === 'tree'
                  ? 'mt-1 text-[20px] md:text-[28px]'
                  : 'mt-2.5 text-[28px] md:mt-3.5 md:text-[50px]'
              }`}
            >
              LIGHT EXPLORER
            </div>
            {gatewayView === 'carousel' && (
              <>
                <div className="mx-auto mt-2.5 h-px w-28 bg-gradient-to-r from-transparent via-[#b08d57]/80 to-transparent md:mt-4 md:w-40" />
                <p className="mt-2.5 text-[10px] uppercase tracking-[0.3em] text-[#6b5942] md:mt-3.5 md:text-xs">
                  A journey through the history of electric light
                </p>
              </>
            )}
          </motion.div>

          {/* Gateway mode controls: Tech Tree vs Carousel + Campaign / Free Roam */}
          <div
            className={`flex flex-wrap items-center justify-center gap-2 ${
              gatewayView === 'carousel' ? 'mt-3' : ''
            }`}
          >
            <span className="rounded-full border border-[#b08d57]/45 bg-[#fcf7eb]/85 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#7a5b30]">
              {researchedCount} / {builtTotal} Built · {TECH_NODES.length} Mapped
            </span>

            <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-[#3f6e8c]/45 bg-[#fcf7eb]/90 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#2d4f63] shadow-sm transition hover:bg-[#eef4f7]">
              <input
                type="checkbox"
                checked={freeRoam}
                onChange={toggleFreeRoam}
                className="h-3.5 w-3.5 accent-[#3f6e8c]"
              />
              <Compass className="h-3.5 w-3.5 text-[#3f6e8c]" aria-hidden="true" />
              <span>Free Roam</span>
            </label>

            <div
              role="group"
              aria-label="Gateway view mode"
              className="inline-flex rounded-full border border-[#b08d57]/50 bg-[#f3ead4]/90 p-0.5 shadow-sm"
            >
              <button
                type="button"
                onClick={() => updateViewMode('tree')}
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.15em] transition ${
                  gatewayView === 'tree'
                    ? 'bg-[#a8701a] text-[#fff8ea] shadow-sm'
                    : 'text-[#5e4d37] hover:text-[#3a2f21]'
                }`}
              >
                <GitBranch className="h-3 w-3" aria-hidden="true" />
                Tech Tree
              </button>
              <button
                type="button"
                onClick={() => updateViewMode('carousel')}
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.15em] transition ${
                  gatewayView === 'carousel'
                    ? 'bg-[#a8701a] text-[#fff8ea] shadow-sm'
                    : 'text-[#5e4d37] hover:text-[#3a2f21]'
                }`}
              >
                <Layers className="h-3 w-3" aria-hidden="true" />
                Carousel
              </button>
            </div>
          </div>
        </div>
      </header>

      {gatewayView === 'tree' ? (
        <section
          aria-label="Lighting technology research tree"
          className="relative z-10 flex min-h-0 flex-1 flex-col"
        >
          <TechTreeBoard
            statuses={statuses}
            selectedId={selectedNodeId}
            freeRoam={freeRoam}
            onSelectNode={setSelectedNodeId}
            onLaunchNode={handleLaunchNode}
            drawerSlot={
              selectedNode ? (
                <div className="pointer-events-none flex justify-end max-md:fixed max-md:inset-x-3 max-md:bottom-12 max-md:z-30 md:h-full md:min-h-0 md:shrink-0">
                  <TechNodeDrawer
                    node={selectedNode}
                    statuses={statuses}
                    freeRoam={freeRoam}
                    onSelectNode={setSelectedNodeId}
                    onLaunchNode={handleLaunchNode}
                    onEnableFreeRoam={toggleFreeRoam}
                    onClose={() => setSelectedNodeId(null)}
                  />
                </div>
              ) : null
            }
          />
        </section>
      ) : (
        <>
          {/* ---- the era carousel (the navigation itself) ---- */}
          <section
            aria-roledescription="carousel"
            aria-label="Laboratory era selector"
            className="relative z-10 flex min-h-0 flex-1 items-center justify-center px-3 [container-type:size]"
          >
        <motion.div
          className="w-full max-w-[1020px]"
          initial={{ opacity: 0, y: rm ? 0 : 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={tr(0.25, 0.7)}
        >
          <div className="grid origin-center grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-1 md:gap-7 [@media(max-height:730px)]:scale-[0.88] [@media(max-height:650px)]:scale-[0.78]">
          {navBtn(-1)}

          <div className="flex min-w-0 flex-col items-center justify-center">
            <AnimatePresence mode="wait" custom={dir}>
              <motion.div
                key={era.id}
                custom={dir}
                variants={stageVariants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: rm ? 0 : 0.34, ease: EASE }}
                className="flex w-full flex-col items-center"
              >
                {/* ---- the bulb ---- */}
                <div className="relative flex w-full items-center justify-center [--stage-height:clamp(64px,calc(100cqh_-_214px),230px)] md:[--stage-height:clamp(76px,calc(100cqh_-_242px),272px)] h-[var(--stage-height)]">
                  {/* halo behind the glass */}
                  <motion.div
                    aria-hidden="true"
                    className="absolute left-1/2 top-1/2 h-[clamp(200px,40vh,360px)] w-[clamp(200px,40vh,360px)] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(233,181,95,0.3),rgba(233,181,95,0.09)_55%,transparent_76%)]"
                    animate={
                      eraAvailable && !rm ? { opacity: [0.5, 0.9, 0.5], scale: [0.96, 1.05, 0.96] } : undefined
                    }
                    transition={{ duration: 3.8, repeat: Infinity, ease: 'easeInOut', delay: 0.5 }}
                    style={eraAvailable ? undefined : { opacity: 0.28 }}
                  />
                  <motion.div
                    animate={rm ? { y: 0 } : { y: [0, -7, 0] }}
                    transition={{ duration: 5.4, repeat: Infinity, ease: 'easeInOut' }}
                    className="relative"
                  >
                    <motion.div
                      drag="x"
                      dragConstraints={{ left: 0, right: 0 }}
                      dragElastic={0.14}
                      dragMomentum={false}
                      onDragStart={() => {
                        dragMoved.current = true
                      }}
                      onDragEnd={(_, info) => {
                        if (info.offset.x < -56) paginate(1)
                        else if (info.offset.x > 56) paginate(-1)
                        window.setTimeout(() => {
                          dragMoved.current = false
                        }, 80)
                      }}
                      className="cursor-grab touch-pan-y active:cursor-grabbing"
                    >
                      <motion.button
                        type="button"
                        aria-label={eraAriaLabel(era)}
                        title={
                          eraAvailable
                            ? `Travel to ${era.year}`
                            : eraBuilt
                              ? 'Locked in Campaign — complete earlier labs or enable Free Roam'
                              : 'This laboratory is not yet built'
                        }
                        onClick={() => {
                          if (dragMoved.current) return
                          if (eraAvailable) handleSelectEra(era)
                          else setLockedEraId(era.id)
                        }}
                        animate={
                          eraAvailable && launching && !rm
                            ? { scale: 1.05, filter: 'brightness(1.3)' }
                            : { scale: 1, filter: 'brightness(1)' }
                        }
                        transition={{ type: 'spring', stiffness: 380, damping: 26 }}
                        className={`relative block cursor-pointer rounded-3xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#3f6e8c] ${bulbDimClass}`}
                      >
                        <BulbSilhouette
                          visual={era.visual}
                          live={era.visual === 'demoleyns-1841' ? statuses['demoleyns-1841'] === 'researched' : eraAvailable && !rm}
                          className={STAGE_BULB[era.visual].mobile + ' ' + STAGE_BULB[era.visual].desktop + ' max-h-[var(--stage-height)]'}
                        />
                      </motion.button>
                    </motion.div>
                  </motion.div>
                </div>

                {/* ---- the era story ---- */}
                <div className="relative mt-1 flex max-w-[min(92vw,440px)] flex-col items-center text-center md:mt-2">
                  <span
                    className={`text-[34px] font-semibold leading-none tracking-tight md:text-[46px] ${
                      eraAvailable ? 'text-[#7a4a10]' : 'text-[#3a2f21]'
                    }`}
                  >
                    {era.year}
                  </span>
                  <span className="mt-2 text-[9px] font-medium uppercase tracking-[0.3em] text-[#8a6d3f] md:text-[11px]">
                    {era.shortLabel} · {era.bulbType}
                  </span>
                  <span className="mt-1.5 text-[15px] font-medium leading-tight text-[#4a3e2e] md:text-base">
                    {era.title}
                  </span>
                  <p className="mt-2 line-clamp-2 text-[11.5px] leading-snug text-[#7d6b50] [@media(max-height:660px)]:hidden md:text-[13px]">
                    {era.historicalSummary}
                  </p>
                  <span className="mt-3">
                    <StatusBadge era={era} rm={rm} delay={0.15} />
                  </span>

                  {eraAvailable ? (
                    <motion.button
                      type="button"
                      onClick={() => handleSelectEra(era)}
                      whileHover={rm ? undefined : { scale: 1.04 }}
                      whileTap={rm ? undefined : { scale: 0.96 }}
                      className="group mt-3.5 inline-flex items-center gap-2 rounded-full bg-[#a8701a] px-6 py-2.5 text-[10px] font-semibold uppercase tracking-[0.22em] text-[#fff7e6] shadow-[0_10px_26px_rgba(176,118,26,0.35)] transition-colors hover:bg-[#8a5a12] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3f6e8c] md:text-[11px]"
                    >
                      Travel to {era.year}
                      <ArrowRight
                        className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
                        aria-hidden="true"
                      />
                    </motion.button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setLockedEraId(era.id)}
                      className="mt-3.5 inline-flex items-center gap-2 rounded-full border border-[#a58a5c]/50 bg-[#f6efde]/70 px-5 py-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#77664a] transition hover:border-[#a58a5c] hover:bg-[#f2e8d2] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3f6e8c] md:text-[11px]"
                    >
                      <Lock className="h-3 w-3" aria-hidden="true" />
                      {eraBuilt ? 'Locked in Campaign' : 'Not yet built'}
                    </button>
                  )}

                  {/* locked-era note */}
                  <AnimatePresence>
                    {lockedEraId === era.id && (
                      <motion.div
                        key="locked-note"
                        role="status"
                        initial={{ opacity: 0, y: rm ? 0 : 8, scale: rm ? 1 : 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{
                          opacity: 0,
                          y: rm ? 0 : 6,
                          scale: rm ? 1 : 0.97,
                          transition: { duration: rm ? 0 : 0.16 },
                        }}
                        transition={{ duration: rm ? 0 : 0.22, ease: EASE }}
                        className="pointer-events-none absolute top-full z-50 mt-3 flex w-max max-w-[270px] items-start gap-1.5 rounded-xl border border-[#b08d57]/55 bg-[#fcf7ec] px-3.5 py-2.5 text-left shadow-[0_12px_32px_rgba(90,70,40,0.22)]"
                      >
                        <Lock className="mt-[1px] h-3 w-3 shrink-0 text-[#8a6d3f]" aria-hidden="true" />
                        <span className="text-[11px] leading-snug text-[#7d6b50]">
                          {eraBuilt
                            ? 'Research earlier breakthroughs in Campaign mode or enable Free Roam above.'
                            : 'This laboratory is not yet built — keep walking the timeline.'}
                        </span>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          {navBtn(1)}
          </div>
        </motion.div>
      </section>

      {/* ---- era dots ---- */}
      <motion.nav
        aria-label="Era timeline positions"
        className="relative z-10 flex shrink-0 items-center justify-center pb-2 pt-1"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={tr(1.1, 0.8)}
      >
        <div className="flex items-center gap-1.5">
          {LIGHT_ERAS.map((e, i) => {
            const current = i === index
            const accessible = e.status === 'available' && isEraAccessible(e.visual, statuses, freeRoam)
            return (
              <button
                key={e.id}
                type="button"
                aria-label={`Go to ${e.year} — ${e.title}`}
                aria-current={current ? 'true' : undefined}
                title={`${e.year} · ${e.title}`}
                onClick={() => goTo(i)}
                className="group grid h-7 place-items-center px-[3px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3f6e8c]"
              >
                <span
                  className={`block rounded-full transition-all duration-300 ${
                    current
                      ? 'h-1.5 w-6 bg-[#b0761c] shadow-[0_0_10px_rgba(217,154,43,0.55)]'
                      : accessible
                        ? 'h-1.5 w-1.5 bg-[#d99a2b]/55 group-hover:bg-[#b0761c]/80'
                        : 'h-1.5 w-1.5 bg-[#b4a284]/45 group-hover:bg-[#8b7a5c]/70'
                  }`}
                />
              </button>
            )
          })}
          <span className="ml-2.5 text-[10px] tabular-nums tracking-[0.2em] text-[#8a6d3f]">
            {String(index + 1).padStart(2, '0')} / {String(LIGHT_ERAS.length).padStart(2, '0')}
          </span>
        </div>
      </motion.nav>
        </>
      )}

      {/* ---- footer ---- */}
      <motion.footer
        className="relative z-10 flex shrink-0 flex-wrap items-center justify-center gap-x-4 px-6 pb-3 pt-1 text-center md:px-10 md:pb-4"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={tr(1.4, 0.8)}
      >
        <p className="flex items-center justify-center gap-2 text-[9px] uppercase tracking-[0.24em] text-[#6b5942] md:text-[10px]">
          <MousePointerClick className="h-3.5 w-3.5 shrink-0 text-[#3f6e8c]" aria-hidden="true" />
          {gatewayView === 'tree' ? (
            !freeRoam && !legacyMenloAccess && !unlocked['visit-davy-1802']
              ? <button type="button" className="underline underline-offset-2" onClick={() => setSelectedNodeId('davy-1802')}>Begin in 1802 · Davy’s Royal Institution</button>
              : <span>Select a tech node to inspect &amp; enter its laboratory</span>
          ) : (
            <>
              <span className="sm:hidden">Tap a bulb to travel to its era</span>
              <span className="hidden sm:inline">Click a bulb or press Enter to travel</span>
            </>
          )}
        </p>
        <button type="button" onClick={onOpenTextGuide}
          className="px-2 py-1.5 text-xs font-medium text-[#5a4a35] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-[#3f6e8c]">
          Text guide
        </button>
      </motion.footer>

      {/* ---- edge vignette ---- */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-20 shadow-[inset_0_0_160px_rgba(96,74,42,0.16)]"
      />
    </main>
  )
}
