'use client'

/**
 * Card kit — the shared period-UI card primitives behind every overlay
 * card in both eras (tour cards, sinter challenge, brittle lesson, the
 * 1879 filament trials). Both laboratories deliberately speak the same
 * visual language: a parchment card on a brass border, small-caps tag,
 * ink headings, quiet meters — so anything new that needs a card builds
 * here instead of hand-rolling the shell again.
 *
 * Classes are lifted verbatim from the pre-kit cards; refactoring a card
 * onto the kit is a zero-visual-change operation.
 */

import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { motion } from 'framer-motion'
import { X, type LucideIcon } from 'lucide-react'

// ── Card shell ───────────────────────────────────────────────

/**
 * The fixed-position overlay card shell. Positioning/width is the
 * caller's job (pass it via className — e.g. the sinter card's
 * `inset-x-3 bottom-[4.25rem] sm:right-3 …`), everything visual lives
 * here. `tone` covers the two parchment shades the cards already use.
 */
export function PeriodCard({
  label,
  tone = 'parchment',
  className = '',
  children,
}: {
  /** Accessible name for the card (rendered section). */
  label: string
  /** 'parchment' = the bright shell (tours, sinter); 'cream' = the warmer shell (brittle lesson). */
  tone?: 'parchment' | 'cream'
  className?: string
  children: ReactNode
}) {
  return (
    <motion.section
      aria-label={label}
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 24 }}
      transition={{ type: 'spring', stiffness: 260, damping: 26 }}
      className={`pointer-events-auto fixed z-40 rounded-2xl border p-4 shadow-xl backdrop-blur ${
        tone === 'cream' ? 'border-[#c9a86a] bg-[#fcf7ec]/95' : 'border-[#d8c9a8] bg-[#fffdf6]/95'
      } ${className}`}
    >
      {children}
    </motion.section>
  )
}

// ── Header ───────────────────────────────────────────────────

/** Small-caps brass tag + ink title + round close button. */
export function CardHeader({
  icon: Icon,
  tag,
  title,
  onClose,
  closeLabel,
}: {
  icon?: LucideIcon
  tag: ReactNode
  /** Omit for a tag-only header (the brittle-lesson pattern). */
  title?: ReactNode
  onClose?: () => void
  closeLabel: string
}) {
  return (
    <div className="flex items-start justify-between gap-2">
      <div>
        <p className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.22em] text-[#b08d57]">
          {Icon && <Icon className="h-3 w-3" aria-hidden />} {tag}
        </p>
        {title != null && (
          <h3 className="mt-0.5 text-base font-semibold leading-snug text-[#3b3226]">{title}</h3>
        )}
      </div>
      {onClose && (
        <button
          type="button"
          aria-label={closeLabel}
          onClick={onClose}
          className="rounded-full p-1.5 text-[#8a7a62] transition hover:bg-[#f3e9d2]"
        >
          <X className="h-4 w-4" />
        </button>
      )}
    </div>
  )
}

// ── Prose & notes ────────────────────────────────────────────

/** Body paragraph — ink on parchment. */
export function CardProse({
  children,
  size = 'md',
  className = '',
}: {
  children: ReactNode
  /** 'md' = 12.5px (tours) · 'sm' = 12px (dense game copy). */
  size?: 'md' | 'sm'
  className?: string
}) {
  return (
    <p
      className={`mt-2 leading-relaxed text-[#4a4033] ${size === 'sm' ? 'text-[12px]' : 'text-[12.5px]'} ${className}`}
    >
      {children}
    </p>
  )
}

/**
 * Quiet information box — the bordered parchment chip used for card
 * footnotes, lesson steps and results ('success' = the green win tint).
 */
export function NoteBox({
  tone = 'plain',
  className = '',
  children,
}: {
  tone?: 'plain' | 'success' | 'soot'
  className?: string
  children: ReactNode
}) {
  const styles =
    tone === 'success'
      ? 'border-[#b8c9a8] bg-[#eef3e4] text-[#5a6a42]'
      : tone === 'soot'
        ? 'border-[#c9b8a8] bg-[#f0eae0] text-[#5a4a3a]'
        : 'border-[#eadcbc] bg-[#faf4e2] text-[#8a7a62]'
  return <div className={`rounded-lg border px-3 py-2 ${styles} ${className}`}>{children}</div>
}

/** Tiny bold heading inside a NoteBox (win panels, result lines). */
export function NoteTitle({ children }: { children: ReactNode }) {
  return (
    <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#4a6a2a]">{children}</p>
  )
}

/** Trophy / career line pinned to the card's foot. */
export function CardFootnote({ icon, children }: { icon?: ReactNode; children: ReactNode }) {
  return (
    <p className="mt-2 flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#8a6a3a]">
      {icon}
      {children}
    </p>
  )
}

// ── Meters ───────────────────────────────────────────────────

/** Uppercase label row with a mono value on the right. */
export function MeterRow({
  label,
  value,
  valueClassName = 'text-[#3b3226]',
}: {
  label: ReactNode
  value?: ReactNode
  valueClassName?: string
}) {
  return (
    <div className="flex items-center justify-between text-[10px] font-semibold uppercase tracking-[0.16em] text-[#8a7a62]">
      <span>{label}</span>
      {value != null && (
        <span className={`font-mono tabular-nums ${valueClassName}`}>{value}</span>
      )}
    </div>
  )
}

/** Simple rounded fill bar (the sinter progress meter). */
export function FillMeter({
  value,
  color = '#b08d57',
  className = 'mt-1.5',
  label,
}: {
  /** 0 … 1 */
  value: number
  color?: string
  className?: string
  /** Accessible name when used standalone. */
  label?: string
}) {
  return (
    <div
      role="meter"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(value * 100)}
      className={`${className} h-2 overflow-hidden rounded-full bg-[#e5d9bd]`}
    >
      <div
        className="h-full rounded-full transition-all"
        style={{ width: `${Math.min(100, Math.max(0, value * 100))}%`, background: color }}
      />
    </div>
  )
}

/** Tour progress dots + "2/5" counter (the guided-tour footer). */
export function DotProgress({
  count,
  current,
  ariaLabel,
}: {
  count: number
  current: number
  ariaLabel: string
}) {
  return (
    <div className="mt-3 flex items-center gap-1.5" role="list" aria-label={ariaLabel}>
      {Array.from({ length: count }, (_, i) => (
        <span
          key={i}
          role="listitem"
          aria-label={`Stop ${i + 1}${i === current ? ' (current)' : ''}`}
          className={`h-1.5 rounded-full transition-all ${
            i === current ? 'w-5 bg-[#b08d57]' : i < current ? 'w-1.5 bg-[#b8a67e]' : 'w-1.5 bg-[#e5d9bd]'
          }`}
        />
      ))}
      <span className="ml-auto font-mono text-[10px] tabular-nums text-[#8a7a62]">
        {current + 1}/{count}
      </span>
    </div>
  )
}

// ── Buttons ──────────────────────────────────────────────────

type CardButtonVariant = 'dark' | 'brass' | 'ghost' | 'success' | 'hold'

const BUTTON_VARIANTS: Record<CardButtonVariant, string> = {
  dark: 'bg-[#3b3226] text-[#f6efe0] hover:bg-[#4a4033]',
  brass: 'bg-[#b08d57] text-white hover:bg-[#9a7a48]',
  ghost: 'border border-[#d8c9a8] text-[#5a4a35] hover:bg-[#f3e9d2]',
  success: 'bg-[#5a7a52] text-white hover:bg-[#4a6a42]',
  /** Press-and-hold brass pad — no hover shift, active feedback only. */
  hold: 'bg-[#b08d57] text-white active:bg-[#8a6a3a] touch-none select-none',
}

/** Uppercase period action button — every card's calls to action. */
export function CardButton({
  variant = 'dark',
  className = '',
  children,
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: CardButtonVariant }) {
  return (
    <button
      type="button"
      {...rest}
      className={`rounded-xl px-3 py-2 text-[10px] font-bold uppercase tracking-[0.16em] transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#3f6e8c] disabled:cursor-not-allowed disabled:opacity-40 ${BUTTON_VARIANTS[variant]} ${className}`}
    >
      {children}
    </button>
  )
}

/**
 * Hold buttons ('hold' variant) wire their pointer/keyboard handlers
 * at the call site (onPointerDown/Up/Leave/Cancel + keydown Space /
 * Enter) — see SinterGameCard and FilamentTrialsCard. The global Space
 * guard in LightExplorerApp makes room for the keyboard hold.
 */
