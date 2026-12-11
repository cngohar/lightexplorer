import { motion } from 'framer-motion'
import type { LightEra } from '@/data/types'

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

/** Historical bulb illustrations with optional animated glow. */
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
            initial={false}
            animate={{ y: [0, -4, 0], opacity: [0.75, 0.4, 0.75] }}
            transition={{ duration: 3.6, repeat: Infinity, ease: 'easeInOut' }}
          />
          <motion.circle
            cx="63"
            cy="38"
            r="1.8"
            fill={COOL_SOFT}
            initial={false}
            animate={{ y: [0, -3.5, 0], opacity: [0.6, 0.3, 0.6] }}
            transition={{ duration: 4.4, repeat: Infinity, ease: 'easeInOut', delay: 0.6 }}
          />
          <motion.circle
            cx="68"
            cy="62"
            r="2"
            fill={COOL_SOFT}
            initial={false}
            animate={{ y: [0, -4, 0], opacity: [0.65, 0.35, 0.65] }}
            transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut', delay: 0.3 }}
          />
          <motion.circle
            cx="31"
            cy="70"
            r="1.7"
            fill={COOL_SOFT}
            initial={false}
            animate={{ y: [0, -3.5, 0], opacity: [0.55, 0.28, 0.55] }}
            transition={{ duration: 4.8, repeat: Infinity, ease: 'easeInOut', delay: 1.1 }}
          />
          <motion.circle
            cx="50"
            cy="30"
            r="1.6"
            fill={COOL_SOFT}
            initial={false}
            animate={{ y: [0, -3, 0], opacity: [0.5, 0.26, 0.5] }}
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

function HalogenQuartzSvg({ className, live }: { className?: string; live?: boolean }) {
  return (
    <svg viewBox="0 0 140 52" className={className} aria-hidden="true" focusable="false">
      {/* ceramic/brass recessed single-contact end caps */}
      <rect x="6" y="18" width="12" height="16" rx="2.2" fill="#e5d7b8" stroke={INK} strokeWidth="1.4" />
      <rect x="122" y="18" width="12" height="16" rx="2.2" fill="#e5d7b8" stroke={INK} strokeWidth="1.4" />
      <rect x="2" y="22.5" width="4.5" height="7" rx="1" fill={BRASS_DEEP} />
      <rect x="133.5" y="22.5" width="4.5" height="7" rx="1" fill={BRASS_DEEP} />
      {/* end press seals */}
      <rect x="18" y="20" width="9" height="12" rx="1.2" fill={GLASS_FILL} fillOpacity="0.65" stroke={INK} strokeWidth="1.4" />
      <rect x="113" y="20" width="9" height="12" rx="1.2" fill={GLASS_FILL} fillOpacity="0.65" stroke={INK} strokeWidth="1.4" />
      {/* compact T-3 fused-quartz envelope */}
      <rect x="27" y="14" width="86" height="24" rx="5" fill="#f2e6cf" fillOpacity="0.45" stroke={INK} strokeWidth="2" />
      {/* filament supports */}
      <path d="M50 14 L50 23 M70 38 L70 29 M90 14 L90 23" stroke={PLATINUM} strokeWidth="1.2" strokeLinecap="round" />
      {/* axial C-8 coiled filament */}
      {live && (
        <motion.path
          d="M32 26 L38 21 L44 31 L50 21 L56 31 L62 21 L68 31 L74 21 L80 31 L86 21 L92 31 L98 21 L104 31 L108 26"
          fill="none"
          stroke="#ffe09a"
          strokeWidth="6.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          style={{ filter: 'blur(3px)' }}
          animate={{ opacity: [0.28, 0.72, 0.28] }}
          transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut' }}
        />
      )}
      <path
        d="M18 26 L32 26 L38 21 L44 31 L50 21 L56 31 L62 21 L68 31 L74 21 L80 31 L86 21 L92 31 L98 21 L104 31 L108 26 L122 26"
        fill="none"
        stroke={CARBON}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* subtle iodine cycle flecks */}
      {live && (
        <>
          <motion.circle cx="58" cy="18" r="1.4" fill="#9a6890" initial={false} animate={{ y: [0, 5, 0], opacity: [0.7, 0.3, 0.7] }} transition={{ duration: 3, repeat: Infinity }} />
          <motion.circle cx="84" cy="34" r="1.4" fill="#9a6890" initial={false} animate={{ y: [0, -5, 0], opacity: [0.65, 0.25, 0.65] }} transition={{ duration: 3.4, repeat: Infinity, delay: 0.7 }} />
        </>
      )}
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

function HidBulbsSvg({ className, live }: { className?: string; live?: boolean }) {
  return <svg viewBox="0 0 146 133" className={className} aria-hidden="true" focusable="false">
    <path d="M40 8C20 9 9 25 10 47c0 20 11 34 19 41v15h23V88c9-8 19-23 19-42C71 24 61 9 40 8Z" fill="#e4e7dc" fillOpacity=".66" stroke={INK} strokeWidth="2" />
    <path d="M108 13c-16 0-26 17-26 39 0 19 7 32 16 40v12h21V91c8-8 15-20 15-39 0-23-10-39-26-39Z" fill="#f6db9c" fillOpacity=".5" stroke={INK} strokeWidth="2" />
    {live && <motion.g animate={{ opacity: [0.35, 0.76, 0.35] }} transition={{ duration: 3.1, repeat: Infinity, ease: 'easeInOut' }} style={{ filter: 'blur(4px)' }}>
      <path d="M40 33V77" stroke="#aab9f0" strokeWidth="12" />
      <path d="M108 34V79" stroke="#f9a83e" strokeWidth="11" />
    </motion.g>}
    <path d="M40 27v12m0 37v28m68-77v10m0 41v26M48 33h9v63m55-65h11v67" fill="none" stroke={INK_SOFT} strokeWidth="1.55" />
    <rect x="34.3" y="38" width="11.4" height="38" rx="4" fill="#d4e4df" stroke={COOL} strokeWidth="1.5" />
    <rect x="104.3" y="36" width="7.4" height="42" rx="2" fill="#eccc90" stroke={BRASS_DEEP} strokeWidth="1.5" />
    <path d="M40 42v29m68-30v32" stroke="#fff8d6" strokeWidth="2.1" strokeLinecap="round" />
    {[40, 108].map((x) => <g key={x} transform={`translate(${x} 0)`}>
      <rect x="-12" y="103" width="24" height="21" rx="2.5" fill={BRASS} stroke={INK} strokeWidth="1.65" />
      <path d="m-11 110 22-3m-22 9 22-3m-21 9 20-3" stroke={BRASS_DEEP} strokeWidth="1.3" />
      <path d="M-5 125h10l-3 4h-4Z" fill={INK} />
    </g>)}
  </svg>
}

function CflBulbSvg({ className, live }: { className?: string; live?: boolean }) {
  return (
    <svg viewBox="0 0 100 128" className={className} aria-hidden="true" focusable="false">
      {/* Philips SL-18 outer diffuser envelope (not a spiral) */}
      <path
        d="M31 74 L29 28 C29 14 38 9 50 9 C62 9 71 14 71 28 L69 74 Z"
        fill="#eef2ec"
        fillOpacity="0.65"
        stroke={INK}
        strokeWidth="2"
        strokeLinejoin="round"
      />
      {live && (
        <motion.path
          d="M39 70 L39 27 C39 18 45 18 45 27 L45 64 M55 64 L55 27 C55 18 61 18 61 27 L61 70"
          fill="none"
          stroke="#fff3cf"
          strokeWidth="9"
          strokeLinecap="round"
          style={{ filter: 'blur(3px)' }}
          animate={{ opacity: [0.35, 0.78, 0.35] }}
          transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
        />
      )}
      {/* folded double-U fluorescent tube inside the diffuser */}
      <path
        d="M39 72 L39 27 C39 18 46 18 46 27 L46 66 C46 70 54 70 54 66 L54 27 C54 18 61 18 61 27 L61 72"
        fill="none"
        stroke="#fff9ea"
        strokeWidth="5.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M39 72 L39 27 C39 18 46 18 46 27 L46 66 C46 70 54 70 54 66 L54 27 C54 18 61 18 61 27 L61 72"
        fill="none"
        stroke={COOL}
        strokeOpacity="0.55"
        strokeWidth="1.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* integral control-gear housing collar (choke & starter inside) */}
      <path
        d="M30 74 L70 74 L63 97 L37 97 Z"
        fill="#d8d3c2"
        stroke={INK}
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path d="M35 81 L65 81 M37 88 L63 88" stroke={INK_SOFT} strokeOpacity="0.45" strokeWidth="1.2" />
      {/* E27 / B22 household screw cap */}
      <rect x="39" y="97" width="22" height="17" rx="2.2" fill={BRASS} stroke={INK} strokeWidth="1.6" />
      <path d="M40 103 L60 100 M40 109 L60 106 M41 114 L59 112" stroke={BRASS_DEEP} strokeWidth="1.2" />
      <path d="M45 114 H55 L52 119 H48 Z" fill={INK} />
    </svg>
  )
}

export function CopperLeadArtwork() {
  return (
    <>
      <path d="M24 76 L24 44 C24 30 38 30 38 40 C38 49 26 48 26 40" fill="none" stroke="#b86f3b" strokeWidth="3.8" strokeLinecap="round" />
      <path d="M76 76 L76 44 C76 30 62 30 62 40 C62 49 74 48 74 40" fill="none" stroke="#b86f3b" strokeWidth="3.8" strokeLinecap="round" />
      <circle cx="31" cy="40" r="4" fill={BRASS} stroke={INK} strokeWidth="1.6" />
      <circle cx="69" cy="40" r="4" fill={BRASS} stroke={INK} strokeWidth="1.6" />
      <rect x="18" y="76" width="64" height="8" rx="2" fill="#d9c6a0" stroke={INK} strokeWidth="1.8" />
    </>
  )
}

export function SwanArtwork({ live }: { live?: boolean }) {
  return <g>
    <path d="M40 70c3-8 1-12-4-20-9-18-4-32 12-35l2-6 2 6c16 3 22 17 13 35-5 8-7 13-4 20z" fill="#d4ded2" fillOpacity=".57" stroke={INK} strokeWidth="1.6" />
    <path d="M28 74q16 4 16-13V38m28 36q-16 4-16-13V38" fill="none" stroke={BRASS_DEEP} strokeWidth="1.6" />
    {live && <path d="M44 38h12" stroke="#f9b95e" strokeWidth="6" opacity=".72" style={{ filter: 'blur(2px)' }} />}
    <path d="M44 38h12" stroke={live ? '#eda446' : INK} strokeWidth="2.4" strokeLinecap="round" />
    <path d="M39 24q-5 6-4 13" fill="none" stroke="#fffcdf" strokeWidth="2.6" strokeLinecap="round" />
    <path d="m16 77 5-5h58l5 5v7H16z" fill="#805539" stroke={INK} strokeWidth="1.5" />
    {[25, 69].map(x => <g key={x} fill={BRASS} stroke={BRASS_DEEP}><rect x={x} y="65" width="6" height="8" rx="1" /><path d={'M' + (x-2) + ' 67h10'} strokeWidth="2" /></g>)}
  </g>
}

export function GeisslerArtwork({ live }: { live?: boolean }) {
  return <g strokeLinecap="round" strokeLinejoin="round" transform="rotate(-24 50 50)">
    <path d="M8 46q5 0 9-6c4-5 14-5 19 0l5 6h18l5-6c5-5 15-5 19 0q4 6 9 6v8q-5 0-9 6c-4 5-14 5-19 0l-5-6H41l-5 6c-5 5-15 5-19 0q-4-6-9-6z" fill="#d7dee4" stroke={INK} strokeWidth="1.85" />
    {live && <g fill="#be86b5">
      {[25, 29, 33, 39, 46, 53, 60, 66, 70].map(x => <ellipse key={x} cx={x} cy="50" rx="1.4" ry={x < 35 || x > 64 ? 5.1 : 2.25} />)}
      <ellipse cx="77" cy="50" rx="3" ry="6.3" fill="#958abf" />
    </g>}
    <path d="M2 50h21m54 0h21" stroke={PLATINUM} strokeWidth="2" />
    <path d="M18 43q7-7 15-2m33 1q7-6 14 0" stroke="#fffbe9" strokeWidth="1.8" fill="none" />
  </g>
}

export function DeMoleynsArtwork({ live }: { live?: boolean }) {
  return <g strokeLinecap="round" strokeLinejoin="round">
    <circle cx="50" cy="53" r="26.5" fill="#c5d5c9" fillOpacity=".42" stroke={INK} strokeWidth="1.9" />
    <path d="M28 49q2-11 10-15" fill="none" stroke="#fff9df" strokeWidth="2.6" />
    <path d="M45 11h10l-1 33h-8z" fill="#c2d1c8" stroke={INK_SOFT} strokeWidth="1.4" />
    <path d="M47 20h6l-.6 18h-4.8z" fill="#524632" />
    <path d="M50 6v37m0 20v20" stroke={PLATINUM} strokeWidth="1.8" />
    {live && <circle cx="50" cy="53" r="9" fill="#ffba52" opacity=".7" style={{ filter: 'blur(3px)' }} />}
    <path d="M50 43q-10 1 0 3t0 3t0 3m0 3q-10 1 0 3t0 3t0 3" fill="none"
      stroke={live ? '#ce802d' : PLATINUM} strokeWidth="1.9" />
    <circle cx="50" cy="53" r="2.3" fill={live ? '#fff0a6' : '#4b402e'} />
    <path d="M46 79h8v6h-8z" fill={BRASS} stroke={INK_SOFT} />
    <path d="M42 85h16l6 5H36z" fill="#876743" stroke={INK} strokeWidth="1.6" />
    <path d="M34 90h32v3H34z" fill={BRASS} stroke={INK_SOFT} />
  </g>
}

export function CottonThreadArtwork({ live }: { live?: boolean }) {
  return <g strokeLinejoin="round" strokeLinecap="round">
    <path d="M48 10q2-5 4 0v9c15 3 26 17 26 34 0 15-10 24-19 28l-1 8H42l-1-8C32 77 22 68 22 53c0-17 11-31 26-34z"
      fill="#e7dfc5" fillOpacity=".61" stroke={INK} strokeWidth="2" />
    <path d="M30 47q1-12 12-19" stroke="#fff9e4" strokeWidth="3" fill="none" />
    <path d="M44 91V75l-6-26m18 42V75l6-26" stroke={PLATINUM} strokeWidth="1.8" fill="none" />
    {live && <path d="M38 49h24" stroke="#efae54" strokeWidth="6" style={{ filter: 'blur(2.5px)' }} />}
    <path d="M38 49h24" stroke={live ? '#d88432' : CARBON} strokeWidth="2.1" />
    <path d="M44 89v6m12-6v6" stroke={COPPER} strokeWidth="2" />
  </g>
}

export function BulbSilhouette({ visual, className, live }: { visual: LightEra['visual']; className?: string; live?: boolean }) {
  switch (visual) {
    case 'cotton-thread-1879':
      return <svg viewBox="10 3 80 94" className={className} aria-hidden="true" focusable="false"><CottonThreadArtwork live={live} /></svg>
    case 'copper-leads-1879':
      return <svg viewBox="11 25 78 66" className={className} aria-hidden="true" focusable="false"><CopperLeadArtwork /></svg>
    case 'swan-1878':
      return <svg viewBox="8 4 84 86" className={className} aria-hidden="true" focusable="false"><SwanArtwork live={live} /></svg>
    case 'geissler-1850s':
      return <svg viewBox="0 17 100 64" className={className} aria-hidden="true" focusable="false"><GeisslerArtwork live={live} /></svg>
    case 'demoleyns-1841':
      return <svg viewBox="12 2 76 95" className={className} aria-hidden="true" focusable="false"><DeMoleynsArtwork live={live} /></svg>
    case 'delarue-1840':
      return <svg viewBox="0 0 120 90" className={className} aria-hidden="true" focusable="false">
        <rect x="17" y="31" width="86" height="28" rx="12" fill="#bed5d3" fillOpacity=".55" stroke={INK} strokeWidth="1.9" />
        {[17,96].map(x=><g key={x}><rect x={x} y="32" width="8" height="26" rx="2" fill={BRASS} stroke={INK} strokeWidth="1.6" />
          <path d={`M${x+3} 34v22`} stroke={BRASS_DEEP} strokeWidth="1.6" /></g>)}
        <path d="M7 45h30m46 0h30" stroke={BRASS_DEEP} strokeWidth="2.1" />
        <path d="M36 45q3-15 5 0t5 0t5 0t5 0t5 0t5 0t5 0t5 0t5 0" fill="none" stroke={live ? '#db843f' : PLATINUM} strokeWidth="2.6" />
        <path d="M31 36h57" stroke="#fffbed" opacity=".85" strokeWidth="2.5" />
      </svg>
    case 'lindsay-1835':
      return <svg viewBox="0 0 120 96" className={className} aria-hidden="true" focusable="false">
        <path d="m19 70 7-6h69l7 6v8H19z" fill="#896344" stroke={INK} strokeWidth="1.7" />
        <path d="M19 70h83M26 75h68" stroke={BRASS} strokeWidth="1.5" />
        {[37, 83].map((x) => <g key={x} fill={BRASS} stroke={BRASS_DEEP} strokeWidth="1.4">
          <rect x={x-2.8} y="36" width="5.6" height="28" rx="1.4" />
          <rect x={x-5} y="60" width="10" height="5" rx="1" />
          <circle cx={x} cy="35" r="4" />
        </g>)}
        {live && <path d="M37 35q22-25 46 0" fill="none" stroke="#efb34e" strokeWidth="7" style={{ filter: 'blur(3px)' }} />}
        <path d="M37 35q22-25 46 0" fill="none" stroke={live ? '#e3a037' : INK_SOFT} strokeWidth="2.3" />
      </svg>
    case 'davy-1808':
      return <svg viewBox="0 0 120 100" className={className} aria-hidden="true" focusable="false">
        <path d="M9 75h103l-5 8H14Z" fill="#866448" stroke={INK} strokeWidth="1.8" />
        <path d="M19 71h82v5H19z" fill={BRASS} stroke={BRASS_DEEP} />
        {[29, 91].map((x) => <g key={x}>
          <path d={`M${x - 5} 68v-28h10v28Z`} fill="#b5c6b6" stroke={INK_SOFT} strokeWidth="1.6" />
          <path d={`M${x - 8} 68h16v4h-16z M${x - 7} 37h14v8h-14z`} fill={BRASS} stroke={INK} strokeWidth="1.4" />
        </g>)}
        <path d="M30 40h16m28 0h16" stroke="#39322c" strokeWidth="5" />
        {live && <path d="M46 40 Q60 12 74 40" fill="none" stroke="#f1be67" opacity=".65" strokeWidth="8" style={{ filter: 'blur(3px)' }} />}
        <path d="M46 40 Q60 14 74 40 Q61 24 46 40Z" fill="#fff1bf" stroke="#ad7d3c" strokeWidth="1.3" />
        <path d="M92 63h15m0-5v10" fill="none" stroke={BRASS_DEEP} strokeWidth="3" />
      </svg>
    case 'davy-1802':
      return <svg viewBox="0 0 120 100" className={className} aria-hidden="true">
        {[0, 1, 2, 3].map((bank) => <g key={bank} transform={'translate(' + bank * 5 + ',' + (-bank * 6) + ')'}>
          <path d="M10 64h45v14H10z" fill="#795137" stroke={INK} strokeWidth="1.5" />
          {Array.from({ length: 9 }, (_, i) => <path key={i} d={'M' + (13 + 4.6 * i) + ' 65v-7'} stroke={bank === 3 ? PLATINUM : '#bf835e'} strokeWidth="2.6" />)}
        </g>)}
        <path d="M10 78v7h95V44M67 47h5v-3" fill="none" stroke={INK} strokeWidth="2.2" />
        <path d="M68 46v-9m37 9v-9" stroke={BRASS_DEEP} strokeWidth="4" />
        <path d="M69 40q18 2 35 0" fill="none" stroke={live ? '#faba47' : PLATINUM} strokeWidth="3.5" />
        {live && <path d="M76 40.5q11 1 22 0" fill="none" stroke="#fff7d4" strokeWidth="1.8" />}
      </svg>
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
    case 'halogen':
      return <HalogenQuartzSvg className={className} live={live} />
    case 'hid':
      return <HidBulbsSvg className={className} live={live} />
    case 'cfl':
      return <CflBulbSvg className={className} live={live} />
    case 'led':
      return <LedBulbSvg className={className} live={live} />
  }
}
