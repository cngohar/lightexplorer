'use client'

import { motion } from 'framer-motion'
import type { TechBranchId, TechIconKind, TechSchematicKey } from '@/data/tech-tree'
import { BulbSilhouette } from './BulbSilhouette'

const INK = '#4a3a29'
const BRASS = '#b08d57'
const COPPER = '#b86f3b'
const COOL = '#3f6e8c'

function DiodeSvg({ schematic, live }: { schematic: TechSchematicKey; live: boolean }) {
  const color =
    schematic === 'diode-red'
      ? '#ef4444'
      : schematic === 'diode-gan-early'
        ? '#7c3aed'
        : schematic === 'diode-sic'
          ? '#3b82f6'
          : schematic === 'diode-blue'
            ? '#1d82ff'
            : '#fef3c7'
  const halo =
    schematic === 'diode-red'
      ? '#f87171'
      : schematic === 'diode-gan-early'
        ? '#a78bfa'
        : schematic === 'diode-blue' || schematic === 'diode-sic'
          ? '#60a5fa'
          : '#fde68a'

  return (
    <svg viewBox="0 0 100 100" className="h-full w-full" aria-hidden="true" focusable="false">
      {live && (
        <motion.circle
          cx="50"
          cy="44"
          r="22"
          fill={halo}
          style={{ filter: 'blur(7px)' }}
          animate={{ opacity: [0.2, 0.52, 0.2] }}
          transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut' }}
        />
      )}
      {schematic === 'diode-hp' ? (
        <>
          <polygon points="18,68 32,52 68,52 82,68 68,82 32,82" fill="#cbd5e1" stroke={INK} strokeWidth="2" />
          <path d="M24 82 L24 89 M38 82 L38 89 M62 82 L62 89 M76 82 L76 89" stroke={INK} strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="50" cy="52" r="15" fill="#fef08a" fillOpacity="0.65" stroke={INK} strokeWidth="2" />
          <rect x="43" y="47" width="14" height="10" rx="2" fill="#fffbeb" stroke="#d97706" strokeWidth="1.6" />
        </>
      ) : schematic === 'diode-gan-early' ? (
        <>
          <rect x="26" y="56" width="48" height="14" rx="2" fill="#dbeafe" stroke={INK} strokeWidth="2" />
          <polygon points="34,56 42,42 58,42 66,56" fill="#c4b5fd" stroke={INK} strokeWidth="1.8" />
          <path d="M50 18 L50 42" stroke={BRASS} strokeWidth="3" strokeLinecap="round" />
          <circle cx="50" cy="43" r="6" fill={color} fillOpacity="0.85" stroke={INK} strokeWidth="1.2" />
          <line x1="40" y1="70" x2="40" y2="88" stroke="#7d7467" strokeWidth="2.4" strokeLinecap="round" />
          <line x1="60" y1="70" x2="60" y2="85" stroke="#7d7467" strokeWidth="2.4" strokeLinecap="round" />
        </>
      ) : schematic === 'diode-sic' ? (
        <>
          <polygon points="50,24 68,35 68,59 50,70 32,59 32,35" fill="#bfdbfe" fillOpacity="0.45" stroke={INK} strokeWidth="2.1" />
          <rect x="42" y="42" width="16" height="12" rx="2" fill={color} stroke={INK} strokeWidth="1.5" />
          <line x1="42" y1="70" x2="42" y2="90" stroke="#7d7467" strokeWidth="2.4" strokeLinecap="round" />
          <line x1="58" y1="70" x2="58" y2="86" stroke="#7d7467" strokeWidth="2.4" strokeLinecap="round" />
        </>
      ) : (
        <>
          <path
            d="M33 60 L33 41 C33 25 67 25 67 41 L67 60 Z"
            fill={schematic === 'diode-white' ? '#fde68a' : halo}
            fillOpacity={schematic === 'diode-white' ? '0.52' : '0.26'}
            stroke={INK}
            strokeWidth="2.1"
          />
          <rect x="28" y="60" width="44" height="6.5" rx="2" fill="#d7c29e" stroke={INK} strokeWidth="1.9" />
          <path d="M41 60 L45 49 L55 49 L59 60 Z" fill={BRASS} stroke={INK} strokeWidth="1.4" />
          {schematic === 'diode-blue' && (
            <rect x="43" y="43" width="14" height="6" rx="1" fill="#e0f2fe" stroke={INK} strokeWidth="1.1" />
          )}
          <circle cx="50" cy="46" r="5" fill={color} stroke={INK} strokeWidth="1.2" />
          {schematic === 'diode-white' && (
            <path d="M38 45 C42 33 58 33 62 45" fill="none" stroke="#f59e0b" strokeWidth="3.2" strokeLinecap="round" />
          )}
          <line x1="43" y1="66.5" x2="43" y2="90" stroke="#7d7467" strokeWidth="2.4" strokeLinecap="round" />
          <line x1="57" y1="66.5" x2="57" y2="85" stroke="#7d7467" strokeWidth="2.4" strokeLinecap="round" />
        </>
      )}
    </svg>
  )
}

function SchematicArtwork({ schematic, live }: { schematic: TechSchematicKey; live: boolean }) {
  switch (schematic) {
    case 'diode-red':
    case 'diode-gan-early':
    case 'diode-sic':
    case 'diode-blue':
    case 'diode-white':
    case 'diode-hp':
      return <DiodeSvg schematic={schematic} live={live} />

    case 'lindsay-wire':
      return (
        <>
          {/* Pedestal lamp stand with open-air glowing wire bridge */}
          <rect x="26" y="72" width="48" height="10" rx="2" fill="#8b6f47" stroke={INK} strokeWidth="2" />
          <line x1="36" y1="72" x2="36" y2="42" stroke={COPPER} strokeWidth="3.2" strokeLinecap="round" />
          <line x1="64" y1="72" x2="64" y2="42" stroke={COPPER} strokeWidth="3.2" strokeLinecap="round" />
          <path d="M36 42 Q50 28 64 42" fill="none" stroke="#f59e0b" strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="50" cy="36" r="5" fill="#fef08a" opacity="0.8" />
        </>
      )

    case 'carbon-arc':
      return (
        <>
          {live && <circle cx="50" cy="40" r="14" fill="#bae6fd" opacity="0.6" />}
          <line x1="20" y1="68" x2="45" y2="43" stroke="#3a2f21" strokeWidth="5.5" strokeLinecap="round" />
          <line x1="80" y1="68" x2="55" y2="43" stroke="#3a2f21" strokeWidth="5.5" strokeLinecap="round" />
          <circle cx="50" cy="40" r="5" fill="#fef08a" stroke={COOL} strokeWidth="1.8" />
          <rect x="24" y="72" width="52" height="8" rx="3" fill={BRASS} stroke={INK} strokeWidth="1.8" />
        </>
      )

    case 'vacuum-coil':
      return (
        <>
          {/* 1840 De la Rue evacuated tube enclosing helical platinum coil */}
          <rect x="14" y="34" width="72" height="32" rx="16" fill="#e0f2fe" fillOpacity="0.4" stroke={INK} strokeWidth="2.1" />
          <rect x="10" y="41" width="8" height="18" rx="2" fill={BRASS} stroke={INK} strokeWidth="1.7" />
          <rect x="82" y="41" width="8" height="18" rx="2" fill={BRASS} stroke={INK} strokeWidth="1.7" />
          <path
            d="M22 50 C26 39 30 39 34 50 C38 61 42 61 46 50 C50 39 54 39 58 50 C62 61 66 61 70 50 C74 39 76 42 78 50"
            fill="none"
            stroke="#d97706"
            strokeWidth="2.6"
            strokeLinecap="round"
          />
        </>
      )

    case 'demoleyns-powder':
      return (
        <>
          {/* 1841 Spherical globe with charcoal grains falling onto platinum spirals */}
          <circle cx="50" cy="47" r="27" fill="#f2ddad" fillOpacity="0.35" stroke={INK} strokeWidth="2.1" />
          <path d="M29 47 L42 47 M71 47 L58 47" stroke={BRASS} strokeWidth="2.8" strokeLinecap="round" />
          <circle cx="50" cy="34" r="2.1" fill="#3a2f21" />
          <circle cx="47" cy="41" r="2.1" fill="#3a2f21" />
          <circle cx="53" cy="41" r="2.1" fill="#3a2f21" />
          <circle cx="50" cy="48" r="4.5" fill="#fef08a" stroke="#f59e0b" strokeWidth="1.4" />
          <rect x="41" y="73" width="18" height="10" rx="2" fill={BRASS} stroke={INK} strokeWidth="1.8" />
        </>
      )

    case 'geissler':
      return (
        <>
          {/* Ornate blown Geissler serpentine discharge tube */}
          <path
            d="M18 50 C18 28 38 28 38 50 C38 72 62 72 62 50 C62 28 82 28 82 50"
            fill="none"
            stroke={INK}
            strokeWidth="12"
            strokeLinecap="round"
          />
          <path
            d="M18 50 C18 28 38 28 38 50 C38 72 62 72 62 50 C62 28 82 28 82 50"
            fill="none"
            stroke="#a5f3fc"
            strokeWidth="7.5"
            strokeLinecap="round"
          />
          <path
            d="M18 50 C18 28 38 28 38 50 C38 72 62 72 62 50 C62 28 82 28 82 50"
            fill="none"
            stroke="#c084fc"
            strokeWidth="2.6"
            strokeLinecap="round"
          />
          <circle cx="16" cy="50" r="4" fill={BRASS} stroke={INK} strokeWidth="1.5" />
          <circle cx="84" cy="50" r="4" fill={BRASS} stroke={INK} strokeWidth="1.5" />
        </>
      )

    case 'swan-bulb':
      return (
        <>
          {/* Wide cylindrical bell globe + heavy vertical carbon pencil + chunky ebonite block */}
          <path d="M27 72 L27 38 C27 20 73 20 73 38 L73 72 Z" fill="#fef3c7" fillOpacity="0.45" stroke={INK} strokeWidth="2.1" />
          <path d="M36 72 L36 39 M64 72 L64 39" stroke={COPPER} strokeWidth="2.4" />
          <line x1="36" y1="39" x2="64" y2="39" stroke="#292524" strokeWidth="4.2" strokeLinecap="round" />
          <rect x="24" y="72" width="52" height="11" rx="2" fill="#44403c" stroke={INK} strokeWidth="1.8" />
        </>
      )

    case 'copper-leads':
      return (
        <>
          <path d="M24 76 L24 44 C24 30 38 30 38 40 C38 49 26 48 26 40" fill="none" stroke={COPPER} strokeWidth="3.8" strokeLinecap="round" />
          <path d="M76 76 L76 44 C76 30 62 30 62 40 C62 49 74 48 74 40" fill="none" stroke={COPPER} strokeWidth="3.8" strokeLinecap="round" />
          <circle cx="31" cy="40" r="4" fill={BRASS} stroke={INK} strokeWidth="1.6" />
          <circle cx="69" cy="40" r="4" fill={BRASS} stroke={INK} strokeWidth="1.6" />
          <rect x="18" y="76" width="64" height="8" rx="2" fill="#d9c6a0" stroke={INK} strokeWidth="1.8" />
        </>
      )

    case 'cotton-filament':
      return (
        <>
          {/* Oct 1879 slender pear bulb + razor-thin horseshoe carbonized thread */}
          <path d="M50 16 C35 20 30 34 30 48 C30 60 39 67 41 75 L59 75 C61 67 70 60 70 48 C70 34 65 20 50 16 Z" fill="#fef3c7" fillOpacity="0.5" stroke={INK} strokeWidth="2.1" />
          <path d="M44 64 L44 37 C44 29 56 29 56 37 L56 64" fill="none" stroke="#f59e0b" strokeWidth="2.2" strokeLinecap="round" />
          <rect x="42" y="75" width="16" height="9" rx="2" fill={BRASS} stroke={INK} strokeWidth="1.7" />
        </>
      )

    case 'bamboo-filament':
      return (
        <>
          {/* 1880 notched amber bamboo cane arch + clamp shoes */}
          <path d="M35 76 L35 32 C35 20 65 20 65 32 L65 76" fill="none" stroke="#a16207" strokeWidth="7" strokeLinecap="round" />
          <path d="M35 76 L35 32 C35 20 65 20 65 32 L65 76" fill="none" stroke="#fbbf24" strokeWidth="2.6" strokeLinecap="round" />
          <line x1="31" y1="54" x2="39" y2="54" stroke={INK} strokeWidth="1.8" />
          <line x1="61" y1="54" x2="69" y2="54" stroke={INK} strokeWidth="1.8" />
          <rect x="29" y="71" width="12" height="11" rx="2" fill="#cbd5e1" stroke={INK} strokeWidth="1.6" />
          <rect x="59" y="71" width="12" height="11" rx="2" fill="#cbd5e1" stroke={INK} strokeWidth="1.6" />
        </>
      )

    case 'screw-base':
      return (
        <>
          <path d="M34 26 L66 26 L64 62 L36 62 Z" fill={BRASS} stroke={INK} strokeWidth="2.1" />
          <path d="M35 36 L65 40 M35 46 L65 50 M36 56 L64 60" stroke={INK} strokeWidth="2" strokeLinecap="round" />
          <path d="M40 62 L60 62 L54 74 L46 74 Z" fill="#3a2f21" stroke={INK} strokeWidth="1.8" />
          <circle cx="50" cy="76" r="4.5" fill="#d99a2b" stroke={INK} strokeWidth="1.5" />
        </>
      )

    case 'power-grid':
      return (
        <>
          <circle cx="50" cy="50" r="28" fill="#efe2c4" stroke={INK} strokeWidth="2.2" />
          <line x1="25" y1="36" x2="75" y2="36" stroke={BRASS} strokeWidth="1.6" strokeDasharray="3 3" />
          <line x1="25" y1="64" x2="75" y2="64" stroke={BRASS} strokeWidth="1.6" strokeDasharray="3 3" />
          <path d="M54 30 L40 51 L50 51 L45 71 L61 48 L51 48 Z" fill="#d99a2b" stroke={INK} strokeWidth="1.7" />
        </>
      )

    case 'nernst-glower':
      return (
        <>
          {/* 1897 Ceramic oxide rod beneath preheat ignition spiral */}
          <path d="M30 28 C34 20 38 28 42 28 C46 28 50 20 54 28 C58 28 62 20 66 28 C70 28 70 28 72 28" fill="none" stroke={INK} strokeWidth="2.4" strokeLinecap="round" />
          <rect x="46" y="34" width="8" height="36" rx="3" fill="#fffbeb" stroke="#d97706" strokeWidth="2.2" />
          <circle cx="50" cy="52" r="11" fill="#fef08a" fillOpacity="0.45" />
          <rect x="34" y="72" width="32" height="10" rx="2" fill={BRASS} stroke={INK} strokeWidth="1.8" />
        </>
      )

    case 'osmium-filament':
      return (
        <>
          {/* 1898 Tall clear tube with 3 slender hanging grey-white osmium loops */}
          <path d="M34 74 L34 28 C34 15 66 15 66 28 L66 74 Z" fill="#e2e8f0" fillOpacity="0.45" stroke={INK} strokeWidth="2" />
          <path d="M40 66 L40 34 C40 27 46 27 46 34 L46 66 M54 66 L54 34 C54 27 60 27 60 34 L60 66" fill="none" stroke="#64748b" strokeWidth="2.5" strokeLinecap="round" />
          <rect x="36" y="74" width="28" height="10" rx="2" fill={BRASS} stroke={INK} strokeWidth="1.7" />
        </>
      )

    case 'mercury-tube':
      return (
        <>
          {/* 1901 Tilted Cooper Hewitt tube with silver mercury reservoir at left */}
          <g transform="rotate(-14 50 50)">
            <rect x="14" y="42" width="72" height="16" rx="8" fill="#bae6fd" fillOpacity="0.55" stroke={INK} strokeWidth="2" />
            <circle cx="19" cy="54" r="9" fill="#94a3b8" stroke={INK} strokeWidth="2" />
            <line x1="28" y1="50" x2="78" y2="50" stroke="#06b6d4" strokeWidth="3.5" strokeLinecap="round" />
          </g>
        </>
      )

    case 'tantalum-filament':
      return (
        <>
          {/* 1902 Siemens & Halske radial spider cage wrapped in zig-zag tantalum */}
          <circle cx="50" cy="50" r="29" fill="#fef3c7" fillOpacity="0.3" stroke={INK} strokeWidth="1.8" />
          <line x1="50" y1="22" x2="50" y2="78" stroke={INK} strokeWidth="2.2" />
          <line x1="32" y1="28" x2="68" y2="28" stroke={COOL} strokeWidth="2" />
          <line x1="32" y1="72" x2="68" y2="72" stroke={COOL} strokeWidth="2" />
          <polyline
            points="33,28 39,72 45,28 50,72 55,28 61,72 67,28"
            fill="none"
            stroke="#b45309"
            strokeWidth="2.1"
            strokeLinejoin="round"
          />
        </>
      )

    case 'gem-filament':
      return (
        <>
          {/* 1904 GE Metallized carbon double-arch M-loop */}
          <path d="M50 18 C32 22 24 38 24 54 C24 68 33 75 39 81 L61 81 C67 75 76 68 76 54 C76 38 68 22 50 18 Z" fill="#fde68a" fillOpacity="0.35" stroke={INK} strokeWidth="2" />
          <path d="M36 66 C36 30 48 30 48 60 M52 60 C52 30 64 30 64 66" fill="none" stroke="#57534e" strokeWidth="2.8" strokeLinecap="round" />
        </>
      )

    case 'sic-crystal':
      return (
        <>
          <polygon points="50,24 74,38 74,64 50,78 26,64 26,38" fill="#1e293b" stroke={INK} strokeWidth="2.1" />
          <path d="M50 14 L50 45" stroke={BRASS} strokeWidth="3.2" strokeLinecap="round" />
          <circle cx="50" cy="48" r="8" fill="#fde047" stroke="#38bdf8" strokeWidth="2" />
        </>
      )

    case 'drawn-die':
      return (
        <>
          {/* 1910 Coolidge diamond wire-drawing die block */}
          <polygon points="36,24 62,24 62,76 36,76 47,50" fill="#9ca3af" stroke={INK} strokeWidth="2" />
          <polygon points="44,37 56,50 44,63" fill="#bae6fd" stroke={INK} strokeWidth="1.4" />
          <line x1="12" y1="50" x2="45" y2="50" stroke={INK} strokeWidth="5.5" strokeLinecap="round" />
          <line x1="52" y1="50" x2="88" y2="50" stroke="#d99a2b" strokeWidth="2.2" strokeLinecap="round" />
        </>
      )

    case 'neon-tube':
      return (
        <>
          {/* 1910 Claude serpentine orange-red neon tube */}
          <path
            d="M20 72 L20 32 C20 22 42 22 42 36 L42 64 C42 78 64 78 64 64 L64 28"
            fill="none"
            stroke="#fb923c"
            strokeWidth="8"
            strokeLinecap="round"
          />
          <path
            d="M20 72 L20 32 C20 22 42 22 42 36 L42 64 C42 78 64 78 64 64 L64 28"
            fill="none"
            stroke="#fed7aa"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          <rect x="14" y="70" width="12" height="10" rx="2" fill="#292524" stroke={INK} strokeWidth="1.4" />
          <rect x="58" y="20" width="12" height="10" rx="2" fill="#292524" stroke={INK} strokeWidth="1.4" />
        </>
      )

    case 'halide-arc':
      return (
        <>
          {/* 1912 Steinmetz vertical quartz metal-halide arc chamber */}
          <rect x="33" y="20" width="34" height="60" rx="14" fill="#e0f2fe" fillOpacity="0.45" stroke={INK} strokeWidth="2.1" />
          <line x1="50" y1="12" x2="50" y2="38" stroke={INK} strokeWidth="3.2" strokeLinecap="round" />
          <line x1="50" y1="88" x2="50" y2="62" stroke={INK} strokeWidth="3.2" strokeLinecap="round" />
          <ellipse cx="50" cy="50" rx="6" ry="11" fill="#fef08a" stroke="#38bdf8" strokeWidth="2" />
        </>
      )

    case 'dumet-wire':
      return (
        <>
          {/* 1912 Copper-jacketed iron-nickel core sealed inside glass pinch stem */}
          <path d="M22 68 L78 68 L70 46 L30 46 Z" fill="#bae6fd" fillOpacity="0.5" stroke={INK} strokeWidth="2" />
          <line x1="40" y1="22" x2="40" y2="82" stroke={COPPER} strokeWidth="6" strokeLinecap="round" />
          <line x1="40" y1="22" x2="40" y2="82" stroke="#94a3b8" strokeWidth="2.1" strokeLinecap="round" />
          <line x1="60" y1="22" x2="60" y2="82" stroke={COPPER} strokeWidth="6" strokeLinecap="round" />
          <line x1="60" y1="22" x2="60" y2="82" stroke="#94a3b8" strokeWidth="2.1" strokeLinecap="round" />
        </>
      )

    case 'nonsag-coil':
      return (
        <>
          {/* 1917 Pacz single-helix doped tungsten wire spanning anchor hooks */}
          <line x1="22" y1="68" x2="22" y2="42" stroke={INK} strokeWidth="2.4" strokeLinecap="round" />
          <line x1="78" y1="68" x2="78" y2="42" stroke={INK} strokeWidth="2.4" strokeLinecap="round" />
          <path
            d="M22 44 C28 32 34 32 38 44 C42 56 46 56 50 44 C54 32 58 32 62 44 C66 56 72 56 78 44"
            fill="none"
            stroke="#d97706"
            strokeWidth="3.2"
            strokeLinecap="round"
          />
          <line x1="44" y1="74" x2="56" y2="74" stroke={BRASS} strokeWidth="3" strokeLinecap="round" />
        </>
      )

    case 'miura-coil':
      return (
        <>
          {/* 1921 Miura double-wound coiled-coil macro cutaway */}
          <path
            d="M16 54 Q33 24 50 54 T84 54"
            fill="none"
            stroke="#d97706"
            strokeWidth="9"
            strokeLinecap="round"
            strokeOpacity="0.32"
          />
          <path
            d="M16 54 Q22 36 28 52 T40 50 T52 52 T64 50 T76 52 T84 48"
            fill="none"
            stroke="#b45309"
            strokeWidth="2.6"
            strokeLinecap="round"
          />
        </>
      )

    case 'tipless-stem':
      return (
        <>
          {/* 1922 Smooth crown dome (no top exhaust pip) + bottom stem tube */}
          <path
            d="M50 18 C32 18 22 33 22 49 C22 62 32 70 37 76 L63 76 C68 70 78 62 78 49 C78 33 68 18 50 18 Z"
            fill="#fef3c7"
            fillOpacity="0.45"
            stroke={INK}
            strokeWidth="2.2"
          />
          <path d="M35 28 C41 22 59 22 65 28" fill="none" stroke="#16a34a" strokeWidth="2.4" strokeLinecap="round" />
          <line x1="50" y1="62" x2="50" y2="88" stroke={COOL} strokeWidth="4.2" strokeLinecap="round" />
        </>
      )

    case 'inside-frost':
      return (
        <>
          {/* 1925 Milky etched pearl shell scattering soft diffused rays */}
          <path
            d="M50 18 C33 20 23 35 23 51 C23 66 34 74 39 81 L61 81 C66 74 77 66 77 51 C77 35 67 20 50 18 Z"
            fill="#faf6ea"
            stroke={INK}
            strokeWidth="2.2"
          />
          <path d="M50 36 L50 62 M37 49 L63 49 M41 40 L59 58 M59 40 L41 58" stroke="#d99a2b" strokeWidth="2" strokeLinecap="round" />
        </>
      )

    case 'ribbon-vapor':
      return (
        <>
          {/* 1926 Phosphor wall coating under UV waves */}
          <path d="M18 32 Q50 24 82 32 L82 68 Q50 60 18 68 Z" fill="#fef9c3" stroke={INK} strokeWidth="2" />
          <circle cx="34" cy="48" r="4" fill="#fbbf24" />
          <circle cx="50" cy="44" r="4" fill="#38bdf8" />
          <circle cx="66" cy="49" r="4" fill="#fb7185" />
          <path d="M26 76 L34 62 M50 78 L50 62 M74 76 L66 62" stroke="#7c3aed" strokeWidth="2.2" strokeLinecap="round" />
        </>
      )

    case 'lps-tube':
      return (
        <>
          {/* 1932 U-bent low-pressure sodium arc inside outer glass thermos jacket */}
          <rect x="26" y="16" width="48" height="68" rx="22" fill="#fef08a" fillOpacity="0.28" stroke={INK} strokeWidth="2" />
          <path d="M40 72 L40 34 C40 24 60 24 60 34 L60 72" fill="none" stroke="#eab308" strokeWidth="6.5" strokeLinecap="round" />
          <path d="M40 72 L40 34 C40 24 60 24 60 34 L60 72" fill="none" stroke="#fef9c3" strokeWidth="2" strokeLinecap="round" />
        </>
      )

    case 'alumina-tube':
      return (
        <>
          <rect x="36" y="20" width="28" height="60" rx="4" fill="#f5ead4" stroke={INK} strokeWidth="2.2" />
          <rect x="33" y="15" width="34" height="8" rx="2" fill="#8b949e" stroke={INK} strokeWidth="1.8" />
          <rect x="33" y="77" width="34" height="8" rx="2" fill="#8b949e" stroke={INK} strokeWidth="1.8" />
          <line x1="50" y1="28" x2="50" y2="72" stroke="#f59e0b" strokeWidth="4.2" strokeLinecap="round" />
        </>
      )

    case 'phosphor-powder':
      return (
        <>
          {/* 1974 Tri-band RGB peaks beside rare-earth grain */}
          <rect x="20" y="34" width="12" height="44" rx="3" fill="#ef4444" stroke={INK} strokeWidth="1.8" />
          <rect x="44" y="22" width="12" height="56" rx="3" fill="#22c55e" stroke={INK} strokeWidth="1.8" />
          <rect x="68" y="38" width="12" height="40" rx="3" fill="#3b82f6" stroke={INK} strokeWidth="1.8" />
        </>
      )

    case 'cfl-paths':
      return (
        <>
          {/* 1976 Hammer open-air helical spiral glass coil */}
          <path
            d="M32 30 C32 20 68 20 68 30 C68 40 32 36 32 46 C32 56 68 52 68 62 C68 72 32 68 32 76"
            fill="none"
            stroke={INK}
            strokeWidth="8"
            strokeLinecap="round"
          />
          <path
            d="M32 30 C32 20 68 20 68 30 C68 40 32 36 32 46 C32 56 68 52 68 62 C68 72 32 68 32 76"
            fill="none"
            stroke="#fef9c3"
            strokeWidth="4.2"
            strokeLinecap="round"
          />
        </>
      )

    case 'cfl-electronic':
      return (
        <>
          {/* 1981 Twin U-loops atop visible high-frequency electronic ballast base */}
          <path d="M36 52 L36 24 C36 16 46 16 46 24 L46 52 M54 52 L54 24 C54 16 64 16 64 24 L64 52" fill="none" stroke={INK} strokeWidth="6" strokeLinecap="round" />
          <path d="M36 52 L36 24 C36 16 46 16 46 24 L46 52 M54 52 L54 24 C54 16 64 16 64 24 L64 52" fill="none" stroke="#e0f2fe" strokeWidth="2.8" strokeLinecap="round" />
          <rect x="28" y="53" width="44" height="22" rx="4" fill="#d1fae5" stroke={INK} strokeWidth="2" />
          <circle cx="40" cy="64" r="3" fill="#047857" />
          <rect x="52" y="60" width="12" height="8" rx="1" fill="#334155" />
          <path d="M40 75 L60 75 L57 86 L43 86 Z" fill={BRASS} stroke={INK} strokeWidth="1.7" />
        </>
      )

    case 'cfl-spiral':
      return (
        <>
          {/* 1995 Compact consumer twister CFL spiral + E26 brass base */}
          <path d="M34 26 L66 32 M32 38 L68 44 M34 50 L66 56" stroke={INK} strokeWidth="8.5" strokeLinecap="round" />
          <path d="M34 26 L66 32 M32 38 L68 44 M34 50 L66 56" stroke="#fef9c3" strokeWidth="4.5" strokeLinecap="round" />
          <rect x="33" y="62" width="34" height="12" rx="3" fill="#e5d8bc" stroke={INK} strokeWidth="2" />
          <path d="M40 74 L60 74 L57 86 L43 86 Z" fill={BRASS} stroke={INK} strokeWidth="1.8" />
        </>
      )
  }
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
  const key = icon.schematic
  const isDiode =
    key === 'diode-red' ||
    key === 'diode-gan-early' ||
    key === 'diode-sic' ||
    key === 'diode-blue' ||
    key === 'diode-white' ||
    key === 'diode-hp'

  return (
    <div className={className}>
      {isDiode ? (
        <DiodeSvg schematic={key} live={live} />
      ) : (
        <svg viewBox="0 0 100 100" className="h-full w-full" aria-hidden="true" focusable="false">
          <SchematicArtwork schematic={key} live={live} />
        </svg>
      )}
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
