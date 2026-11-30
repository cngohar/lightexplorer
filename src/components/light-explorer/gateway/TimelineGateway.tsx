'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import type { Transition, Variants } from 'framer-motion'
import { ArrowRight, ChevronLeft, ChevronRight, Lock, MousePointerClick, Sparkles } from 'lucide-react'
import { LIGHT_ERAS } from '@/data/eras'
import { LIGHT_EXPLORER_SEO } from '@/data/seo'
import type { EraStatus, LightEra } from '@/data/types'

/**
 * TimelineGateway — era-carousel gateway.
 * One bulb at a time, centered in the viewport, with left/right arrows
 * (and ← → keys / swipe) to walk the historical timeline. Available eras
 * glow and open a walkable approach to the laboratory.
 * Light / parchment / brass theme.
 */

/* ---------------------------------- palette --------------------------------- */

const INK = '#4a3a29'
const INK_SOFT = '#6b5942'
const GLASS_FILL = '#ecdcbd'
const BRASS = '#b08d57'
const BRASS_DEEP = '#8a6a3c'
const CARBON = '#57402a'
const PLATINUM = '#8d8375'
const COPPER = '#a5673a'
const COOL = '#415f73'
const COOL_SOFT = '#7d98a8'

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1]

/* ------------------------------ era visual config --------------------------- */

/**
 * Hero bulb sizing — deliberately moderate (vh-clamped so the bulb never
 * fills the screen and never breaks on short viewports).
 */
const STAGE_BULB: Record<LightEra['visual'], { mobile: string; desktop: string }> = {
  'edison-1879': { mobile: 'w-[clamp(100px,17vh,128px)]', desktop: 'md:w-[clamp(148px,23vh,200px)]' },
  tungsten: { mobile: 'w-[clamp(96px,16vh,124px)]', desktop: 'md:w-[clamp(142px,22vh,196px)]' },
  langmuir: { mobile: 'w-[clamp(96px,16vh,124px)]', desktop: 'md:w-[clamp(142px,22vh,196px)]' },
  'incandescent-era': { mobile: 'w-[clamp(96px,16vh,124px)]', desktop: 'md:w-[clamp(142px,22vh,196px)]' },
  fluorescent: { mobile: 'w-[clamp(150px,25vh,210px)]', desktop: 'md:w-[clamp(210px,32vh,290px)]' },
  led: { mobile: 'w-[clamp(84px,14vh,110px)]', desktop: 'md:w-[clamp(120px,18vh,170px)]' },
}

/**
 * Subtle per-era background tints — crossfaded as the carousel moves.
 * Warm gaslight → hot tungsten → cool nitrogen → phosphor → ice,
 * all at whisper opacity over the parchment base.
 */
const ERA_TINT: Record<LightEra['visual'], string> = {
  'edison-1879': 'radial-gradient(1000px 560px at 50% 34%, rgba(214,150,42,0.10), transparent 70%)',
  tungsten: 'radial-gradient(1000px 560px at 50% 30%, rgba(236,190,120,0.10), transparent 70%)',
  langmuir: 'radial-gradient(1000px 560px at 50% 30%, rgba(125,152,168,0.12), transparent 70%)',
  'incandescent-era': 'radial-gradient(1000px 560px at 50% 32%, rgba(217,154,43,0.09), transparent 70%)',
  fluorescent: 'radial-gradient(1000px 560px at 50% 32%, rgba(148,178,152,0.10), transparent 70%)',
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

/* ------------------------------ bulb silhouettes ---------------------------- */
/* Historical-engraving style inline SVGs. Muted ink/brass strokes, no images.  */
/* Each viewBox is normalised so the base of the bulb sits on its bottom edge.  */
/* `live` enables the SVG glow animations (filament breathing, drifting gas,    */
/* phosphor shimmer) — only rendered for available eras and non-reduced motion. */

function EdisonBulbSvg({ className, live }: { className?: string; live?: boolean }) {
  return (
    <svg viewBox="0 0 100 130" className={className} aria-hidden="true" focusable="false">
      {/* pear glass envelope, pointed tip at top */}
      <path
        d="M50 15 C33 19 19 36 19 56 C19 75 32 84 37 93 C39.5 97.5 39 102 39 107 L61 107 C61 102 60.5 97.5 63 93 C68 84 81 75 81 56 C81 36 67 19 50 15 Z"
        fill="#f2ddad"
        fillOpacity="0.4"
        stroke={INK}
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      <path d="M45.5 15.8 C46 8.5 54 8.5 54.5 15.8" fill="none" stroke={INK} strokeWidth="2" strokeLinecap="round" />
      <path
        d="M30.5 44 C26.5 51 25.5 60 27.5 68"
        fill="none"
        stroke="#c9a86a"
        strokeOpacity="0.55"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      {/* breathing warm halo on the horseshoe filament */}
      {live && (
        <motion.path
          d="M39.5 58 C39.5 41.5 60.5 41.5 60.5 58"
          fill="none"
          stroke="#ffb24d"
          strokeWidth="7"
          strokeLinecap="round"
          style={{ filter: 'blur(3.5px)' }}
          animate={{ opacity: [0.22, 0.55, 0.22] }}
          transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
        />
      )}
      {/* horseshoe carbon filament with warm glow hint */}
      <path
        d="M39.5 58 C39.5 41.5 60.5 41.5 60.5 58"
        fill="none"
        stroke="#d98e2b"
        strokeOpacity="0.6"
        strokeWidth="4"
        strokeLinecap="round"
      />
      <path
        d="M39.5 96 L39.5 58 C39.5 41.5 60.5 41.5 60.5 58 L60.5 96"
        fill="none"
        stroke={CARBON}
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      {/* platinum leads into glass stem */}
      <path d="M39.5 96 L45.5 103.5 M60.5 96 L54.5 103.5" stroke={PLATINUM} strokeWidth="1.7" strokeLinecap="round" />
      <path d="M46 103.5 L46 117 M54 103.5 L54 117" fill="none" stroke={INK_SOFT} strokeWidth="1.4" strokeLinecap="round" />
      <path d="M46 110 L39.5 110 M54 110 L60.5 110" stroke={COPPER} strokeWidth="2" strokeLinecap="round" />
      {/* brass contact plates on the neck (no screw base in 1879) */}
      <rect x="30" y="106.5" width="9" height="19" rx="2.2" fill={BRASS} stroke={BRASS_DEEP} strokeWidth="1.4" />
      <rect x="61" y="106.5" width="9" height="19" rx="2.2" fill={BRASS} stroke={BRASS_DEEP} strokeWidth="1.4" />
      <circle cx="34.5" cy="111.5" r="1.1" fill={BRASS_DEEP} />
      <circle cx="65.5" cy="111.5" r="1.1" fill={BRASS_DEEP} />
    </svg>
  )
}

function TungstenBulbSvg({ className, live }: { className?: string; live?: boolean }) {
  return (
    <svg viewBox="0 0 100 136" className={className} aria-hidden="true" focusable="false">
      <path
        d="M50 20 C31 20 19 36 19 57 C19 76 33 86 38 94 C40 98 39.5 102 39.5 107 L60.5 107 C60.5 102 60 98 62 94 C67 86 81 76 81 57 C81 36 69 20 50 20 Z"
        fill={GLASS_FILL}
        fillOpacity="0.32"
        stroke={INK}
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path d="M45 104 L41 63 M55 104 L59 63" stroke={PLATINUM} strokeWidth="1.5" strokeLinecap="round" />
      {/* hot whiter glow on the paste-formed coil */}
      {live && (
        <motion.path
          d="M41 63 L59 70 L41 77 L59 84 L41 91"
          fill="none"
          stroke="#ffce79"
          strokeWidth="6"
          strokeLinecap="round"
          strokeLinejoin="round"
          style={{ filter: 'blur(3px)' }}
          animate={{ opacity: [0.2, 0.5, 0.2] }}
          transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut', delay: 0.4 }}
        />
      )}
      {/* single coiled filament */}
      <path
        d="M41 63 L59 70 L41 77 L59 84 L41 91"
        fill="none"
        stroke={CARBON}
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <rect x="37" y="107" width="26" height="6.5" rx="2" fill={BRASS} stroke={BRASS_DEEP} strokeWidth="1.3" />
      <rect x="39.5" y="113.5" width="21" height="14" rx="3" fill="#d9c39a" stroke={BRASS_DEEP} strokeWidth="1.3" />
      <path d="M40.5 118.5 L59.5 118.5 M40.5 122.5 L59.5 122.5" stroke={BRASS_DEEP} strokeWidth="0.9" strokeOpacity="0.6" />
      <ellipse cx="50" cy="130.5" rx="4.2" ry="2.6" fill={BRASS_DEEP} />
    </svg>
  )
}

function LangmuirBulbSvg({ className, live }: { className?: string; live?: boolean }) {
  return (
    <svg viewBox="0 0 100 136" className={className} aria-hidden="true" focusable="false">
      {/* the rounder, softer gas-filled envelope */}
      <path
        d="M50 18 C29 18 17 35 17 57 C17 78 32 88 38 94 C40 98 39.5 102 39.5 107 L60.5 107 C60.5 102 60 98 62 94 C68 88 83 78 83 57 C83 35 71 18 50 18 Z"
        fill={GLASS_FILL}
        fillOpacity="0.32"
        stroke={INK}
        strokeWidth="2"
        strokeLinejoin="round"
      />
      {/* nitrogen atoms — the fill made visible as soft cool dots that drift */}
      {live ? (
        <>
          <motion.circle
            cx="34"
            cy="44"
            r="2.2"
            fill={COOL_SOFT}
            animate={{ cy: [44, 40, 44], opacity: [0.75, 0.4, 0.75] }}
            transition={{ duration: 3.6, repeat: Infinity, ease: 'easeInOut' }}
          />
          <motion.circle
            cx="63"
            cy="38"
            r="1.8"
            fill={COOL_SOFT}
            animate={{ cy: [38, 34.5, 38], opacity: [0.6, 0.3, 0.6] }}
            transition={{ duration: 4.4, repeat: Infinity, ease: 'easeInOut', delay: 0.6 }}
          />
          <motion.circle
            cx="68"
            cy="62"
            r="2"
            fill={COOL_SOFT}
            animate={{ cy: [62, 58, 62], opacity: [0.65, 0.35, 0.65] }}
            transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut', delay: 0.3 }}
          />
          <motion.circle
            cx="31"
            cy="70"
            r="1.7"
            fill={COOL_SOFT}
            animate={{ cy: [70, 66.5, 70], opacity: [0.55, 0.28, 0.55] }}
            transition={{ duration: 4.8, repeat: Infinity, ease: 'easeInOut', delay: 1.1 }}
          />
          <motion.circle
            cx="50"
            cy="30"
            r="1.6"
            fill={COOL_SOFT}
            animate={{ cy: [30, 27, 30], opacity: [0.5, 0.26, 0.5] }}
            transition={{ duration: 3.9, repeat: Infinity, ease: 'easeInOut', delay: 0.9 }}
          />
        </>
      ) : (
        <>
          <circle cx="34" cy="44" r="2.2" fill={COOL_SOFT} fillOpacity="0.75" />
          <circle cx="63" cy="38" r="1.8" fill={COOL_SOFT} fillOpacity="0.6" />
          <circle cx="68" cy="62" r="2" fill={COOL_SOFT} fillOpacity="0.65" />
          <circle cx="31" cy="70" r="1.7" fill={COOL_SOFT} fillOpacity="0.55" />
          <circle cx="50" cy="30" r="1.6" fill={COOL_SOFT} fillOpacity="0.5" />
        </>
      )}
      <path d="M42 104 L42 58 M58 104 L58 58" stroke={PLATINUM} strokeWidth="1.5" strokeLinecap="round" />
      {/* the 1913 tight single helix, breathing warm */}
      {live && (
        <motion.path
          d="M42 58 L58 63 L42 68 L58 73 L42 78 L58 83 L42 88 L58 93"
          fill="none"
          stroke="#ffd27a"
          strokeWidth="6.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          style={{ filter: 'blur(3px)' }}
          animate={{ opacity: [0.2, 0.52, 0.2] }}
          transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut', delay: 0.8 }}
        />
      )}
      <path
        d="M42 58 L58 63 L42 68 L58 73 L42 78 L58 83 L42 88 L58 93"
        fill="none"
        stroke={CARBON}
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <rect x="37" y="107" width="26" height="6" rx="2" fill={BRASS} stroke={BRASS_DEEP} strokeWidth="1.3" />
      <rect x="39.5" y="113" width="21" height="14.5" rx="3" fill="#d9c39a" stroke={BRASS_DEEP} strokeWidth="1.3" />
      <path d="M40.5 118 L59.5 118 M40.5 122 L59.5 122 M40.5 126 L59.5 126" stroke={BRASS_DEEP} strokeWidth="0.9" strokeOpacity="0.6" />
      <ellipse cx="50" cy="130.5" rx="4.2" ry="2.6" fill={BRASS_DEEP} />
    </svg>
  )
}

function IncandescentBulbSvg({ className, live }: { className?: string; live?: boolean }) {
  return (
    <svg viewBox="0 0 100 136" className={className} aria-hidden="true" focusable="false">
      <path
        d="M50 18 C30 18 18 35 18 57 C18 77 33 87 38 94 C40 98 39.5 102 39.5 107 L60.5 107 C60.5 102 60 98 62 94 C67 87 82 77 82 57 C82 35 70 18 50 18 Z"
        fill={GLASS_FILL}
        fillOpacity="0.32"
        stroke={INK}
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path d="M41 104 L41 60 M59 104 L59 60" stroke={PLATINUM} strokeWidth="1.5" strokeLinecap="round" />
      {live && (
        <motion.path
          d="M41 62 C58 56 58 72 41 72 C58 76 58 92 41 92"
          fill="none"
          stroke="#ffd9a0"
          strokeWidth="6"
          strokeLinecap="round"
          style={{ filter: 'blur(3px)' }}
          animate={{ opacity: [0.18, 0.48, 0.18] }}
          transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut', delay: 0.5 }}
        />
      )}
      {/* coiled-coil filament: soft rounded loops */}
      <path
        d="M41 62 C58 56 58 72 41 72 C58 76 58 92 41 92"
        fill="none"
        stroke={CARBON}
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <rect x="37" y="107" width="26" height="6" rx="2" fill={BRASS} stroke={BRASS_DEEP} strokeWidth="1.3" />
      {/* standard screw base threads */}
      <path d="M39 113 L39 128 M61 113 L61 128" stroke={BRASS_DEEP} strokeWidth="1.3" />
      <path
        d="M39 115.5 Q50 119 61 115.5 M39 121.5 Q50 125 61 121.5 M40.5 127 Q50 130 59.5 127"
        fill="none"
        stroke={BRASS_DEEP}
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <ellipse cx="50" cy="131" rx="4.2" ry="2.6" fill={BRASS_DEEP} />
    </svg>
  )
}

function FluorescentTubeSvg({ className, live }: { className?: string; live?: boolean }) {
  return (
    <svg viewBox="0 0 140 42" className={className} aria-hidden="true" focusable="false">
      {/* long phosphor-coated tube */}
      <rect x="14" y="16" width="112" height="20" rx="10" fill={GLASS_FILL} fillOpacity="0.35" stroke={INK} strokeWidth="2" />
      {live && (
        <motion.rect
          x="23"
          y="21"
          width="94"
          height="10"
          rx="5"
          fill="#eef6ff"
          style={{ filter: 'blur(2.5px)' }}
          animate={{ opacity: [0.4, 0.8, 0.4] }}
          transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
        />
      )}
      <rect x="23" y="21" width="94" height="10" rx="5" fill="#f6efd9" fillOpacity="0.85" />
      <rect x="8" y="13" width="8" height="26" rx="2" fill={BRASS} stroke={BRASS_DEEP} strokeWidth="1.2" />
      <rect x="124" y="13" width="8" height="26" rx="2" fill={BRASS} stroke={BRASS_DEEP} strokeWidth="1.2" />
      {/* bi-pin ends */}
      <path
        d="M2.5 20.5 L9 20.5 M2.5 27 L9 27 M131 20.5 L137.5 20.5 M131 27 L137.5 27"
        stroke={BRASS_DEEP}
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  )
}

function LedBulbSvg({ className, live }: { className?: string; live?: boolean }) {
  return (
    <svg viewBox="0 0 100 109" className={className} aria-hidden="true" focusable="false">
      {/* small cool-toned dome */}
      <path
        d="M33 80 L33 71 C33 50 42 40 50 40 C58 40 67 50 67 71 L67 80 Z"
        fill="#dbe4e0"
        fillOpacity="0.55"
        stroke={COOL}
        strokeWidth="2"
        strokeLinejoin="round"
      />
      {live && (
        <motion.rect
          x="45.5"
          y="63"
          width="9"
          height="7"
          rx="1.2"
          fill="#cfeee6"
          style={{ filter: 'blur(2px)' }}
          animate={{ opacity: [0.35, 0.75, 0.35] }}
          transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
        />
      )}
      <rect x="45.5" y="63" width="9" height="7" rx="1.2" fill="#a9c0bb" stroke={COOL} strokeWidth="1.2" />
      <path
        d="M47.5 63 C46 56 47 52 50 49 M52.5 63 C54 56 53 52 50 49"
        fill="none"
        stroke={COOL_SOFT}
        strokeWidth="1.1"
        strokeLinecap="round"
      />
      <rect x="37" y="80" width="26" height="5.5" rx="1.8" fill={BRASS} stroke={BRASS_DEEP} strokeWidth="1.3" />
      <rect x="40" y="85.5" width="20" height="16" rx="2.5" fill="#d3bd93" stroke={BRASS_DEEP} strokeWidth="1.3" />
      <path d="M40 91 L60 91 M40 96 L60 96" stroke={BRASS_DEEP} strokeWidth="0.9" strokeOpacity="0.7" />
      <ellipse cx="50" cy="104.5" rx="3.8" ry="2.3" fill={BRASS_DEEP} />
    </svg>
  )
}

function BulbSilhouette({ visual, className, live }: { visual: LightEra['visual']; className?: string; live?: boolean }) {
  switch (visual) {
    case 'edison-1879':
      return <EdisonBulbSvg className={className} live={live} />
    case 'tungsten':
      return <TungstenBulbSvg className={className} live={live} />
    case 'langmuir':
      return <LangmuirBulbSvg className={className} live={live} />
    case 'incandescent-era':
      return <IncandescentBulbSvg className={className} live={live} />
    case 'fluorescent':
      return <FluorescentTubeSvg className={className} live={live} />
    case 'led':
      return <LedBulbSvg className={className} live={live} />
  }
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

export default function TimelineGateway({ initialEraId, onSelectEra }: { initialEraId?: string; onSelectEra: (era: LightEra) => void }) {
  const rm = useReducedMotion() ?? false
  const [index, setIndex] = useState(() => Math.max(0, LIGHT_ERAS.findIndex((era) => era.id === initialEraId)))
  const [dir, setDir] = useState(1)
  const [launching, setLaunching] = useState(false)
  const [lockedEraId, setLockedEraId] = useState<string | null>(null)
  const launchTimer = useRef<number | null>(null)
  const dragMoved = useRef(false)

  const era = LIGHT_ERAS[index]
  const eraAvailable = era.status === 'available'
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
    (selection: LightEra) => {
      if (launchTimer.current !== null) return
      setLaunching(true)
      launchTimer.current = window.setTimeout(() => onSelectEra(selection), rm ? 0 : 300)
    },
    [onSelectEra, rm],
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

  // Keyboard navigation: ← → to browse, Enter/Space on the bulb to enter.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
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
  }, [launching, eraAvailable, era, handleSelectEra, paginate])

  /** Transition helper — reduced motion collapses everything to the final state. */
  const tr = (delay: number, duration: number): Transition => ({
    delay: rm ? 0 : delay,
    duration: rm ? 0 : duration,
    ease: EASE,
  })

  const eraAriaLabel = (e: LightEra) =>
    e.status === 'available'
      ? `Travel to ${e.year} — ${e.title}`
      : `${e.title}, ${e.year} — ${
          e.status === 'coming-soon' ? 'coming soon' : 'roadmap'
        }. This laboratory is not yet built.`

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
        {eraAvailable ? 'Available now. Press Enter to travel to this era.' : 'Not yet built.'}
      </p>

      {/* ---- masthead ---- */}
      <header className="relative z-10 shrink-0 px-6 pt-6 text-center md:pt-10">
        <motion.div
          aria-hidden="true"
          initial={{ opacity: 0, y: rm ? 0 : -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={tr(0, 0.9)}
        >
          <p className="flex items-center justify-center gap-2 text-[9px] font-medium uppercase tracking-[0.42em] text-[#8a6d3f] md:text-[11px]">
            <Sparkles className="h-3 w-3 text-[#b08d57]" aria-hidden="true" />
            ElectraSim
          </p>
          <div className="mt-2.5 text-[28px] font-semibold leading-none tracking-[0.16em] text-[#3a2f21] md:mt-3.5 md:text-[50px]">
            LIGHT EXPLORER
          </div>
          <div className="mx-auto mt-2.5 h-px w-28 bg-gradient-to-r from-transparent via-[#b08d57]/80 to-transparent md:mt-4 md:w-40" />
          <p className="mt-2.5 text-[10px] uppercase tracking-[0.3em] text-[#6b5942] md:mt-3.5 md:text-xs">
            A journey through the history of electric light
          </p>
        </motion.div>
      </header>

      {/* ---- the era carousel (the navigation itself) ---- */}
      <section
        aria-roledescription="carousel"
        aria-label="Laboratory era selector"
        className="relative z-10 flex min-h-0 flex-1 items-center justify-center px-3"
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
                <div className="relative flex h-[clamp(140px,30vh,230px)] w-full items-center justify-center md:h-[clamp(160px,34vh,272px)]">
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
                    aria-hidden="true"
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
                          live={eraAvailable && !rm}
                          className={STAGE_BULB[era.visual].mobile + ' ' + STAGE_BULB[era.visual].desktop}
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
                      Not yet built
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
                        className="pointer-events-none absolute top-full z-50 mt-3 flex w-max max-w-[250px] items-start gap-1.5 rounded-xl border border-[#b08d57]/55 bg-[#fcf7ec] px-3.5 py-2.5 text-left shadow-[0_12px_32px_rgba(90,70,40,0.22)]"
                      >
                        <Lock className="mt-[1px] h-3 w-3 shrink-0 text-[#8a6d3f]" aria-hidden="true" />
                        <span className="text-[11px] leading-snug text-[#7d6b50]">
                          This laboratory is not yet built — keep walking the timeline.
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
                      : e.status === 'available'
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

      {/* ---- footer ---- */}
      <motion.footer
        className="relative z-10 flex shrink-0 justify-center px-6 pb-4 pt-1 text-center md:px-10 md:pb-5"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={tr(1.4, 0.8)}
      >
        <p className="flex items-center justify-center gap-2 text-[9px] uppercase tracking-[0.24em] text-[#6b5942] md:text-[10px]">
          <MousePointerClick className="h-3.5 w-3.5 shrink-0 text-[#3f6e8c]" aria-hidden="true" />
          <span className="sm:hidden">Tap a bulb to travel to its era</span>
          <span className="hidden sm:inline">Click a bulb or press Enter to travel</span>
        </p>
      </motion.footer>

      {/* ---- edge vignette ---- */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-20 shadow-[inset_0_0_160px_rgba(96,74,42,0.16)]"
      />
    </main>
  )
}
