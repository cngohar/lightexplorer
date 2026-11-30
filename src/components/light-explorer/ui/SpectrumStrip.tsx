'use client'

/**
 * SpectrumStrip — SIMULATED blackbody color-temperature readout for the
 * Power panel. Maps the live filament heat to an approximate color
 * temperature (kelvinAt) and places it on a fixed log-scaled Kelvin bar
 * between candlelight and daylight. Pure CSS — no canvas, no per-frame
 * cost: it re-renders from the throttled (~5 Hz) UI sample only.
 *
 * The warm end is deliberately stretched (log scale) because that is
 * where the lamp actually lives: 1900 K candle → ~2350 K Edison lamp →
 * 5600 K daylight. The hot end passes through white toward blue-white,
 * matching the 3D glow ramp — the strip makes the scene's color language
 * an explicit instrument.
 */

import { useExplorer } from '@/lib/explorer-store'
import { glowColorAt, kelvinAt } from '@/lib/explorer-physics'
import { filamentDef } from '@/data/filament-materials'

const K_MIN = 800
const K_MAX = 8000

/** Log-scale position (0..100) of a Kelvin value on the bar. */
function posOf(k: number): number {
  const v = Math.max(K_MIN, Math.min(K_MAX, k))
  return (Math.log(v / K_MIN) / Math.log(K_MAX / K_MIN)) * 100
}

/** Anchor stops approximating the blackbody appearance by temperature. */
const STOPS: [number, string][] = [
  [800, '#2a0a04'],
  [1000, '#571104'],
  [1200, '#952005'],
  [1500, '#c73c0c'],
  [1900, '#e8681c'],
  [2200, '#ff8c2e'],
  [2500, '#ffab4e'],
  [3000, '#ffc87c'],
  [3700, '#ffe0ac'],
  [4500, '#fff0d0'],
  [5600, '#fff8ea'],
  [6500, '#eef4ff'],
  [8000, '#d8e6ff'],
]

const GRADIENT = `linear-gradient(90deg, ${STOPS.map(
  ([k, c]) => `${c} ${posOf(k).toFixed(1)}%`,
).join(', ')})`

export default function SpectrumStrip() {
  const uiHeat = useExplorer((s) => s.uiHeat)
  const powered = useExplorer((s) => s.powered)
  const broken = useExplorer((s) => s.broken)
  const filamentMaterial = useExplorer((s) => s.filamentMaterial)

  const mat = filamentDef(filamentMaterial)
  const cold = broken || !powered || uiHeat <= 0.02
  const kelvin = kelvinAt(cold ? 0 : uiHeat)
  const [r, g, b] = glowColorAt(cold ? 0 : uiHeat)
  const swatch = `rgb(${Math.round(r * 255)}, ${Math.round(g * 255)}, ${Math.round(b * 255)})`
  const markerPct = cold ? 0 : posOf(kelvin)

  return (
    <div
      className="mt-2.5"
      role="img"
      aria-label={`Light color approximately ${Math.round(kelvin)} kelvin — simulated blackbody approximation`}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="flex items-center gap-1.5">
          <span className="text-[9px] font-semibold uppercase tracking-wider text-[#8a7a62]">
            Light color
          </span>
          <span className="rounded bg-[#eadbc8] px-1 py-0.5 text-[8px] font-bold uppercase tracking-[0.14em] text-[#8a5a20]">
            simulated
          </span>
        </span>
        <span className="flex items-center gap-1.5">
          <span
            aria-hidden
            className="inline-block h-2.5 w-2.5 rounded-full border border-[#c9b998]"
            style={{ backgroundColor: swatch }}
          />
          <span
            className={`text-[11.5px] font-semibold tabular-nums ${
              cold ? 'text-[#a89878]' : 'text-[#3b3226]'
            }`}
          >
            {cold ? 'Cold' : `${Math.round(kelvin / 10) * 10} K`}
          </span>
        </span>
      </div>

      {/* Kelvin bar + live marker */}
      <div className="relative mt-1">
        <div
          aria-hidden
          className={`h-3 rounded-full border border-[#d8c9a8] transition-opacity ${
            cold ? 'opacity-40' : 'opacity-100'
          }`}
          style={{ backgroundImage: GRADIENT }}
        />
        <span
          aria-hidden
          className={`pointer-events-none absolute -bottom-0.5 top-[-2px] w-[2px] -translate-x-1/2 rounded bg-[#2b2418] shadow-[0_0_0_1px_rgba(255,255,255,0.7)] ${
            cold ? 'opacity-40' : 'opacity-100'
          }`}
          style={{ left: `${markerPct}%` }}
        />
      </div>

      {/* Reference ticks (candle · this lamp · daylight) */}
      <div aria-hidden className="relative mt-0.5 h-1">
        <span
          className="absolute top-0 h-1 w-px bg-[#c9b998]"
          style={{ left: `${posOf(1900)}%` }}
        />
        <span
          className="absolute top-0 h-1 w-px bg-[#8a5a20]"
          style={{ left: `${posOf(mat.spec.kelvinNominal)}%` }}
        />
        <span
          className="absolute top-0 h-1 w-px bg-[#c9b998]"
          style={{ left: `${posOf(5600)}%` }}
        />
      </div>
      <p className="mt-0.5 text-[8.5px] font-semibold uppercase tracking-wider text-[#a89878]">
        candle 1900 K · this lamp ≈{mat.spec.kelvinNominal} K · daylight 5600 K
      </p>
    </div>
  )
}
