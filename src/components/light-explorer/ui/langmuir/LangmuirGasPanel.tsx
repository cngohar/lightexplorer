'use client'

/**
 * LangmuirGasPanel — Gas/atmosphere experiment (1913): fill the bulb
 * with nitrogen (or pump it back out), trim the regulator, swap the
 * demonstration filament (1904 straight rod vs 1913 coil), and watch
 * the two meters that carry the era's story: bulb blackening and the
 * projected life. Never implies argon fills or coiled-coil geometry
 * (both are LATER developments — the notes say so).
 */

import { motion } from 'framer-motion'
import { Wind, X, ArrowDownUp, Timer } from 'lucide-react'
import { useExplorer } from '@/lib/explorer-store'
import { getActiveFilament } from '@/lib/explorer-physics'
import {
  projectedLifeLabel,
  gasEquilibriumHeat,
} from '@/lib/langmuir-physics'
import { LANGMUIR_FILAMENT_DEFS, GAS_INFO } from '@/data/langmuir-era'

/** Projected life at this fill + the panel's voltage. */
function LifeReadout({ fill }: { fill: number }) {
  const voltage = useExplorer((s) => s.voltage)
  const broken = useExplorer((s) => s.broken)
  const spec = getActiveFilament()
  const heat = gasEquilibriumHeat(voltage, fill, spec)
  const label = broken || heat <= 0.02 ? '—' : projectedLifeLabel(heat, fill, spec)
  return <span className="font-mono tabular-nums text-[#3b3226]">{label}</span>
}

export default function LangmuirGasPanel() {
  const activeTool = useExplorer((s) => s.activeTool)
  const cleanUI = useExplorer((s) => s.cleanUI)
  const gasValve = useExplorer((s) => s.gasValve)
  const gasFill = useExplorer((s) => s.gasFill)
  const gasRegulator = useExplorer((s) => s.gasRegulator)
  const setGasValve = useExplorer((s) => s.setGasValve)
  const setGasRegulator = useExplorer((s) => s.setGasRegulator)
  const filamentStyle = useExplorer((s) => s.filamentStyle)
  const setFilamentStyle = useExplorer((s) => s.setFilamentStyle)
  const bulbBlackening = useExplorer((s) => s.bulbBlackening)
  const broken = useExplorer((s) => s.broken)
  const powered = useExplorer((s) => s.powered)

  if (activeTool !== 'gas' || cleanUI) return null

  return (
    <motion.section
      aria-label="Gas experiment"
      initial={{ opacity: 0, x: -28 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -28 }}
      transition={{ type: 'spring', stiffness: 260, damping: 26 }}
      className="pointer-events-auto fixed z-40 w-[calc(100vw-1.5rem)] max-h-[44dvh] sm:w-[320px] sm:max-h-[60dvh] inset-x-3 bottom-[4.25rem] sm:inset-x-auto sm:bottom-auto sm:left-3 sm:top-36 overflow-y-auto rounded-2xl border border-[#d8c9a8] bg-[#fffdf6]/95 p-4 shadow-xl backdrop-blur"
    >
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#b08d57]">
            Experiment · atmosphere
          </p>
          <h3 className="mt-0.5 text-base font-semibold text-[#3b3226]">Inside the bulb, 1913</h3>
        </div>
        <button
          type="button"
          aria-label="Close gas experiment"
          onClick={() => useExplorer.getState().setActiveTool('none')}
          className="rounded-full p-1.5 text-[#8a7a62] transition hover:bg-[#f3e9d2]"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <p className="mt-2 text-[12.5px] leading-relaxed text-[#4a4033]">
        Pump the air out, then let nitrogen in. Faint motes trace flow through the tip; nitrogen itself is invisible. The model shows how the fill changes brightness, blackening, and lamp life.
      </p>

      {/* fill level */}
      <div className="mt-3">
        <div className="flex items-center justify-between text-[10px] font-semibold uppercase tracking-[0.16em] text-[#8a7a62]">
          <span>Nitrogen fill</span>
          <span className="font-mono tabular-nums text-[#3b3226]">
            {gasFill < 0.01 ? GAS_INFO.vacuumLabel : `${Math.round(gasFill * 100)}% · ${GAS_INFO.fullLabel}`}
          </span>
        </div>
        <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-[#e5d9bd]">
          <div
            className="h-full rounded-full bg-[#4a6a5a] transition-all"
            style={{ width: `${Math.round(gasFill * 100)}%` }}
          />
        </div>
      </div>

      {/* valve buttons */}
      <div className="mt-3 flex gap-2">
        <button
          type="button"
          onClick={() => setGasValve(gasValve === 'filling' ? 'closed' : 'filling')}
          className={`flex flex-1 items-center justify-center gap-1.5 rounded-xl px-3 py-2.5 text-[11px] font-bold uppercase tracking-[0.16em] transition ${
            gasValve === 'filling'
              ? 'bg-[#4a6a5a] text-white shadow-sm'
              : 'bg-[#b08d57] text-white hover:bg-[#9a7a48]'
          }`}
        >
          <Wind className="h-3.5 w-3.5" />
          {gasValve === 'filling' ? 'Filling…' : 'Fill with N₂'}
        </button>
        <button
          type="button"
          onClick={() => setGasValve(gasValve === 'evacuating' ? 'closed' : 'evacuating')}
          className={`flex items-center justify-center gap-1.5 rounded-xl px-3 py-2.5 text-[11px] font-bold uppercase tracking-[0.16em] transition ${
            gasValve === 'evacuating'
              ? 'bg-[#3b3226] text-[#f6efe0] shadow-sm'
              : 'border border-[#d8c9a8] text-[#5a4a35] hover:bg-[#f3e9d2]'
          }`}
        >
          <ArrowDownUp className="h-3.5 w-3.5" /> Pump out
        </button>
      </div>

      {/* regulator trim */}
      <div className="mt-3">
        <div className="flex items-center justify-between text-[10px] font-semibold uppercase tracking-[0.16em] text-[#8a7a62]">
          <span>Regulator</span>
          <span className="font-mono tabular-nums text-[#3b3226]">
            {Math.round(gasRegulator * 760)} mm Hg
          </span>
        </div>
        <input
          type="range"
          min={25}
          max={100}
          value={Math.round(gasRegulator * 100)}
          onChange={(e) => setGasRegulator(Number(e.target.value) / 100)}
          aria-label="Fill regulator pressure"
          className="mt-1.5 w-full accent-[#4a6a5a]"
        />
      </div>

      {/* filament geometry */}
      <div className="mt-3 rounded-xl border border-[#eadcbc] bg-[#faf4e2] p-3">
        <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#b08d57]">
          Filament on the bench
        </p>
        <div className="mt-2 grid grid-cols-2 gap-2">
          {(Object.keys(LANGMUIR_FILAMENT_DEFS) as ('straight' | 'coiled')[]).map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => setFilamentStyle(k)}
              className={`rounded-xl border px-2.5 py-2 text-[11px] font-semibold leading-tight transition ${
                filamentStyle === k
                  ? 'border-[#b08d57] bg-[#fff3d8] text-[#7a5a20] shadow-sm'
                  : 'border-[#d8c9a8] bg-[#fffdf6] text-[#5a4a35] hover:bg-[#fff3d8]/60'
              }`}
            >
              {LANGMUIR_FILAMENT_DEFS[k].label}
            </button>
          ))}
        </div>
        <p className="mt-1.5 text-[11px] leading-relaxed text-[#6a5a42]">
          {filamentStyle !== 'double-coil' && LANGMUIR_FILAMENT_DEFS[filamentStyle].blurb}
        </p>
        <p className="mt-1 text-[10px] italic text-[#8a7a62]">
          Swapping opens the bulb — the glass starts clean and the atmosphere resets.
        </p>
      </div>

      {/* the two story meters */}
      <div className="mt-3 space-y-2">
        <div>
          <div className="flex items-center justify-between text-[10px] font-semibold uppercase tracking-[0.16em] text-[#8a7a62]">
            <span>Bulb blackening</span>
            <span className="font-mono tabular-nums text-[#3b3226]">
              {Math.round((broken ? Math.min(1, bulbBlackening + 0.16) : bulbBlackening) * 100)}%
            </span>
          </div>
          <div className="mt-1 h-2 overflow-hidden rounded-full bg-[#e5d9bd]">
            <div
              className="h-full rounded-full bg-[#6a5a42] transition-all"
              style={{
                width: `${Math.round((broken ? Math.min(1, bulbBlackening + 0.16) : bulbBlackening) * 100)}%`,
              }}
            />
          </div>
          {powered && !broken && bulbBlackening > 0.02 && (
            <p className="mt-1 rounded-lg bg-[#f9e8de] px-2.5 py-1.5 text-[10.5px] font-medium leading-relaxed text-[#8a4a2a]">
              Evaporated tungsten is settling on the glass RIGHT NOW.
            </p>
          )}
        </div>
        <div className="flex items-center justify-between rounded-xl border border-[#eadcbc] bg-[#faf4e2] px-3 py-2">
          <span className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#8a7a62]">
            <Timer className="h-3 w-3" /> Projected lamp life
          </span>
          <LifeReadout fill={gasFill} />
        </div>
      </div>

      {/* the honest historical note */}
      <p className="mt-3 rounded-lg border border-[#eadcbc] bg-[#faf4e2] px-3 py-2 text-[10px] leading-relaxed text-[#8a7a62]">
        <span className="font-bold uppercase tracking-[0.14em] text-[#a08248]">Historical note</span>{' '}
        {GAS_INFO.gasNote} The coiled-COIL geometry came in the 1930s — the 1913 lamp shows a single
        helix.
      </p>
    </motion.section>
  )
}
