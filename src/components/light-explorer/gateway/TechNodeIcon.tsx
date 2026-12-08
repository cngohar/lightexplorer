'use client'

import { motion } from 'framer-motion'
import type { TechBranchId, TechIconKind, TechSchematicKey } from '@/data/tech-tree'
import { BulbSilhouette } from './BulbSilhouette'

const INK = '#4a3a29'
const BRASS = '#b08d57'
const COPPER = '#b86f3b'
const COOL = '#3f6e8c'

function SchematicSvg({ schematic, live }: { schematic: TechSchematicKey; live: boolean }) {
  // Diode schematics
  if (
    schematic === 'diode-red' ||
    schematic === 'diode-gan-early' ||
    schematic === 'diode-sic' ||
    schematic === 'diode-blue' ||
    schematic === 'diode-white' ||
    schematic === 'diode-hp'
  ) {
    const color =
      schematic === 'diode-red'
        ? '#ef4444'
        : schematic === 'diode-gan-early'
          ? '#6366f1'
          : schematic === 'diode-sic'
            ? '#3b82f6'
            : schematic === 'diode-blue'
              ? '#1d82ff'
              : '#fef3c7'
    const halo =
      schematic === 'diode-red'
        ? '#f87171'
        : schematic === 'diode-gan-early'
          ? '#818cf8'
          : schematic === 'diode-blue' || schematic === 'diode-sic'
            ? '#60a5fa'
            : '#bae6fd'
    const phosphor = schematic === 'diode-white' || schematic === 'diode-hp'
    const powerPkg = schematic === 'diode-hp'

    return (
      <svg viewBox="0 0 100 100" className="h-full w-full" aria-hidden="true" focusable="false">
        {live && (
          <motion.circle
            cx="50"
            cy="42"
            r="22"
            fill={halo}
            style={{ filter: 'blur(7px)' }}
            animate={{ opacity: [0.2, 0.52, 0.2] }}
            transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut' }}
          />
        )}
        {powerPkg ? (
          <>
            <polygon points="22,68 35,54 65,54 78,68 65,80 35,80" fill="#d4c6ab" stroke={INK} strokeWidth="2" />
            <circle cx="50" cy="54" r="14" fill="#fde68a" fillOpacity="0.55" stroke={INK} strokeWidth="2" />
            <rect x="44" y="49" width="12" height="10" rx="2" fill={color} stroke={INK} strokeWidth="1.4" />
          </>
        ) : (
          <>
            <path
              d="M33 60 L33 41 C33 25 67 25 67 41 L67 60 Z"
              fill={phosphor ? '#fde68a' : halo}
              fillOpacity={phosphor ? '0.42' : '0.26'}
              stroke={INK}
              strokeWidth="2.1"
            />
            <rect x="28" y="60" width="44" height="6.5" rx="2" fill="#d7c29e" stroke={INK} strokeWidth="1.9" />
            <path d="M41 60 L45 49 L55 49 L59 60 Z" fill={BRASS} stroke={INK} strokeWidth="1.4" />
            <circle cx="50" cy="46" r="5" fill={color} stroke={INK} strokeWidth="1.2" />
            {phosphor && (
              <path d="M39 44 C43 35 57 35 61 44" fill="none" stroke="#f59e0b" strokeWidth="3" strokeLinecap="round" />
            )}
            <line x1="43" y1="66.5" x2="43" y2="90" stroke="#7d7467" strokeWidth="2.4" strokeLinecap="round" />
            <line x1="57" y1="66.5" x2="57" y2="85" stroke="#7d7467" strokeWidth="2.4" strokeLinecap="round" />
          </>
        )}
      </svg>
    )
  }

  // Tube / discharge schematics
  if (
    schematic === 'geissler' ||
    schematic === 'mercury-tube' ||
    schematic === 'neon-tube' ||
    schematic === 'halide-arc' ||
    schematic === 'lps-tube' ||
    schematic === 'alumina-tube' ||
    schematic === 'cfl-paths' ||
    schematic === 'cfl-electronic' ||
    schematic === 'cfl-spiral'
  ) {
    const glow =
      schematic === 'neon-tube'
        ? '#f97316'
        : schematic === 'lps-tube'
          ? '#facc15'
          : schematic === 'alumina-tube'
            ? '#fde68a'
            : '#7dd3fc'
    return (
      <svg viewBox="0 0 100 100" className="h-full w-full" aria-hidden="true" focusable="false">
        {live && (
          <motion.circle
            cx="50"
            cy="46"
            r="22"
            fill={glow}
            style={{ filter: 'blur(7px)' }}
            animate={{ opacity: [0.16, 0.42, 0.16] }}
            transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
          />
        )}
        {schematic === 'cfl-spiral' || schematic === 'cfl-paths' || schematic === 'cfl-electronic' ? (
          <>
            <path
              d="M36 62 C36 22 46 22 46 62 M54 62 C54 22 64 22 64 62"
              fill="none"
              stroke={INK}
              strokeWidth="6.5"
              strokeLinecap="round"
            />
            <path
              d="M36 62 C36 22 46 22 46 62 M54 62 C54 22 64 22 64 62"
              fill="none"
              stroke="#fef9c3"
              strokeWidth="3.2"
              strokeLinecap="round"
            />
            <rect x="34" y="63" width="32" height="14" rx="4" fill="#e5d8bc" stroke={INK} strokeWidth="2" />
            <path d="M40 77 L60 77 L57 88 L43 88 Z" fill={BRASS} stroke={INK} strokeWidth="1.8" />
          </>
        ) : schematic === 'alumina-tube' ? (
          <>
            <rect x="37" y="20" width="26" height="58" rx="4" fill="#f5ead4" stroke={INK} strokeWidth="2.2" />
            <rect x="35" y="16" width="30" height="7" rx="2" fill="#8b949e" stroke={INK} strokeWidth="1.8" />
            <rect x="35" y="75" width="30" height="7" rx="2" fill="#8b949e" stroke={INK} strokeWidth="1.8" />
            <line x1="50" y1="28" x2="50" y2="70" stroke="#f59e0b" strokeWidth="4" strokeLinecap="round" />
          </>
        ) : (
          <>
            <rect x="14" y="40" width="72" height="18" rx="9" fill={glow} fillOpacity="0.28" stroke={INK} strokeWidth="2.1" />
            <rect x="11" y="42" width="7" height="14" rx="1.5" fill={BRASS} stroke={INK} strokeWidth="1.6" />
            <rect x="82" y="42" width="7" height="14" rx="1.5" fill={BRASS} stroke={INK} strokeWidth="1.6" />
            <line x1="22" y1="49" x2="78" y2="49" stroke={glow} strokeWidth="3.2" strokeLinecap="round" />
          </>
        )}
      </svg>
    )
  }

  // Arc / wire / component / precursor schematics
  return (
    <svg viewBox="0 0 100 100" className="h-full w-full" aria-hidden="true" focusable="false">
      {schematic === 'carbon-arc' ? (
        <>
          {live && <circle cx="50" cy="40" r="14" fill="#bae6fd" opacity="0.6" />}
          <line x1="20" y1="68" x2="45" y2="43" stroke="#3a2f21" strokeWidth="5" strokeLinecap="round" />
          <line x1="80" y1="68" x2="55" y2="43" stroke="#3a2f21" strokeWidth="5" strokeLinecap="round" />
          <circle cx="50" cy="40" r="4.5" fill="#fef08a" stroke={COOL} strokeWidth="1.8" />
          <rect x="24" y="72" width="52" height="8" rx="3" fill={BRASS} stroke={INK} strokeWidth="1.8" />
        </>
      ) : schematic === 'copper-leads' || schematic === 'dumet-wire' ? (
        <>
          <path d="M24 76 L24 44 C24 30 38 30 38 40 C38 49 26 48 26 40" fill="none" stroke={COPPER} strokeWidth="3.8" strokeLinecap="round" />
          <path d="M76 76 L76 44 C76 30 62 30 62 40 C62 49 74 48 74 40" fill="none" stroke={COPPER} strokeWidth="3.8" strokeLinecap="round" />
          <circle cx="31" cy="40" r="4" fill={BRASS} stroke={INK} strokeWidth="1.6" />
          <circle cx="69" cy="40" r="4" fill={BRASS} stroke={INK} strokeWidth="1.6" />
          <rect x="18" y="76" width="64" height="8" rx="2" fill="#d9c6a0" stroke={INK} strokeWidth="1.8" />
        </>
      ) : schematic === 'screw-base' ? (
        <>
          <path d="M34 28 L66 28 L64 62 L36 62 Z" fill={BRASS} stroke={INK} strokeWidth="2.1" />
          <path d="M35 38 L65 42 M35 48 L65 52 M36 58 L64 61" stroke={INK} strokeWidth="2" strokeLinecap="round" />
          <path d="M40 62 L60 62 L54 74 L46 74 Z" fill="#3a2f21" stroke={INK} strokeWidth="1.8" />
          <circle cx="50" cy="76" r="4" fill="#d99a2b" stroke={INK} strokeWidth="1.5" />
        </>
      ) : schematic === 'drawn-die' || schematic === 'nonsag-coil' ? (
        <>
          <polygon points="24,26 42,26 42,74 24,74 34,50" fill="#9ca3af" stroke={INK} strokeWidth="2" />
          <polygon points="76,26 58,26 58,74 76,74 66,50" fill="#9ca3af" stroke={INK} strokeWidth="2" />
          <path d="M12 50 L44 50" stroke={INK} strokeWidth="4" strokeLinecap="round" />
          <path d="M44 50 C52 42 58 58 66 50 C74 42 80 58 88 50" fill="none" stroke="#d99a2b" strokeWidth="2.6" strokeLinecap="round" />
        </>
      ) : schematic === 'power-grid' ? (
        <>
          <circle cx="50" cy="52" r="24" fill="#efe2c4" stroke={INK} strokeWidth="2.2" />
          <path d="M54 34 L42 53 L51 53 L46 70 L60 49 L51 49 Z" fill="#d99a2b" stroke={INK} strokeWidth="1.6" />
        </>
      ) : schematic === 'phosphor-powder' || schematic === 'sic-crystal' ? (
        <>
          <polygon points="50,18 76,34 76,66 50,82 24,66 24,34" fill="#dbeafe" stroke={INK} strokeWidth="2.1" />
          <circle cx="50" cy="50" r="10" fill={schematic === 'phosphor-powder' ? '#fbbf24' : '#38bdf8'} stroke={INK} strokeWidth="1.6" />
        </>
      ) : (
        <>
          <path
            d="M50 16 C34 20 22 36 22 53 C22 70 33 78 38 84 L62 84 C67 78 78 70 78 53 C78 36 66 20 50 16 Z"
            fill={schematic === 'inside-frost' ? '#f5efe0' : '#f2ddad'}
            fillOpacity={schematic === 'inside-frost' ? '0.88' : '0.45'}
            stroke={INK}
            strokeWidth="2.2"
          />
          <path
            d="M41 64 L41 44 C41 34 59 34 59 44 L59 64"
            fill="none"
            stroke="#d98e2b"
            strokeWidth="2.6"
            strokeLinecap="round"
          />
        </>
      )}
    </svg>
  )
}

export function TechNodeIcon({
  icon,
  live,
  className = 'h-12 w-12',
}: {
  icon: TechIconKind
  live: boolean
  className?: string
}) {
  if (icon.kind === 'era') {
    return <BulbSilhouette visual={icon.visual} live={live} className={className} />
  }
  return (
    <div className={className}>
      <SchematicSvg schematic={icon.schematic} live={live} />
    </div>
  )
}

export function BranchMedallion({
  branch,
  className = 'h-8 w-8',
}: {
  branch: TechBranchId
  className?: string
}) {
  if (branch === 'solid-state') {
    return (
      <img
        src="/tech-tree/led-wafer-emblem.jpg"
        alt=""
        className={`${className} rounded-full border border-[#b08d57] object-cover`}
      />
    )
  }

  const accent = branch === 'precursor' ? '#7d623b' : branch === 'incandescent' ? '#d99a2b' : '#3f6e8c'
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true" focusable="false">
      <circle cx="32" cy="32" r="29" fill="#f6efe0" stroke={INK} strokeWidth="2.4" />
      <circle cx="32" cy="32" r="24" fill="none" stroke={BRASS} strokeWidth="3" />
      <circle cx="32" cy="8" r="2.2" fill={accent} />
      <circle cx="56" cy="32" r="2.2" fill={accent} />
      <circle cx="32" cy="56" r="2.2" fill={accent} />
      <circle cx="8" cy="32" r="2.2" fill={accent} />
      {branch === 'precursor' ? (
        <>
          <line x1="20" y1="44" x2="30" y2="33" stroke={INK} strokeWidth="3" strokeLinecap="round" />
          <line x1="44" y1="44" x2="34" y2="33" stroke={INK} strokeWidth="3" strokeLinecap="round" />
          <circle cx="32" cy="30" r="4" fill="#fef08a" stroke={COOL} strokeWidth="1.5" />
        </>
      ) : branch === 'incandescent' ? (
        <>
          <path d="M32 16 C23 19 20 27 20 33 C20 40 26 43 27 47 L37 47 C38 43 44 40 44 33 C44 27 41 19 32 16 Z" fill="#fde68a" stroke={INK} strokeWidth="1.8" />
          <path d="M28 38 L28 29 C28 24 36 24 36 29 L36 38" fill="none" stroke="#b0761c" strokeWidth="1.8" />
        </>
      ) : (
        <>
          <rect x="17" y="27" width="30" height="10" rx="5" fill="#bae6fd" stroke={INK} strokeWidth="1.8" />
          <line x1="22" y1="32" x2="42" y2="32" stroke="#0284c7" strokeWidth="2" strokeLinecap="round" />
        </>
      )}
    </svg>
  )
}
