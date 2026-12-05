'use client'

/**
 * LangmuirPowerPanel — Experiment mode on the physics model (P=VI,
 * brightness ↔ temperature) with the era's signature comparison:
 * the four gas/filament settings at the bench supply, evaluated live
 * from the educational model. Every number is an EDUCATIONAL MODEL —
 * no historical rating is claimed for the 1913 lamp.
 */

import { useEffect, useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { X, RotateCcw } from 'lucide-react'
import { useExplorer, liveSim } from '@/lib/explorer-store'
import {
  currentAt,
  powerAt,
  resistanceAt,
  kelvinAt,
  glowColorAt,
  MAX_VOLTAGE,
  getActiveFilament,
} from '@/lib/explorer-physics'
import { compareGasSettingsAt } from '@/data/langmuir-era'
import { gasEquilibriumHeat } from '@/lib/langmuir-physics'
import SpectrumStrip from '../SpectrumStrip'

/** Live V/I/R/P/K readout — polls liveSim at ~5 Hz. */
function LiveReadouts() {
  const [s, setS] = useState({ heat: 0, brightness: 0, stress: 0 })
  const voltage = useExplorer((st) => st.voltage)
  const powered = useExplorer((st) => st.powered)
  const broken = useExplorer((st) => st.broken)

  useEffect(() => {
    const id = setInterval(() => {
      setS({ heat: liveSim.heat, brightness: liveSim.brightness, stress: liveSim.stress })
    }, 200)
    return () => clearInterval(id)
  }, [])

  const heat = broken ? 0 : s.heat
  const i = powered && !broken ? currentAt(voltage, heat) : 0
  const p = powered && !broken ? powerAt(voltage, heat) : 0
  const r = resistanceAt(heat)
  const k = kelvinAt(heat)
  const [cr, cg, cb] = glowColorAt(heat)

  const cells = [
    { label: 'V', value: powered || !broken ? voltage.toFixed(0) : '0', unit: 'volts' },
    { label: 'I', value: i.toFixed(3), unit: 'amperes' },
    { label: 'R', value: r.toFixed(0), unit: 'ohms' },
    { label: 'P', value: p.toFixed(1), unit: 'watts' },
  ]

  return (
    <div>
      <div className="grid grid-cols-4 gap-1.5">
        {cells.map((c) => (
          <div key={c.label} className="rounded-xl border border-[#eadcbc] bg-[#faf4e2] px-2 py-2 text-center">
            <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#b08d57]">{c.label}</p>
            <p className="mt-0.5 font-mono text-[15px] font-semibold tabular-nums text-[#3b3226]">
              {c.value}
            </p>
            <p className="text-[8.5px] text-[#8a7a62]">{c.unit}</p>
          </div>
        ))}
      </div>
      <div className="mt-2 flex items-center justify-between rounded-xl border border-[#eadcbc] bg-[#faf4e2] px-3 py-2">
        <span className="flex items-center gap-2">
          <span
            aria-hidden
            className="inline-block h-3.5 w-3.5 rounded-full border border-black/10"
            style={{
              background: `rgb(${Math.round(cr * 255)},${Math.round(cg * 255)},${Math.round(cb * 255)})`,
              boxShadow: s.brightness > 0.05 ? `0 0 10px rgb(${Math.round(cr * 255)},${Math.round(cg * 255)},${Math.round(cb * 255)})` : 'none',
            }}
          />
          <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#8a7a62]">
            Filament color temperature
          </span>
        </span>
        <span className="font-mono text-[12px] font-semibold tabular-nums text-[#3b3226]">
          {broken ? '—' : k <= 310 ? 'cold' : `${k.toFixed(0)} K`}
        </span>
      </div>
    </div>
  )
}

/** The four settings of the demonstration at the current supply. */
function GasCompare() {
  const voltage = useExplorer((s) => s.voltage)
  const fill = useExplorer((s) => s.gasFill)
  const style = useExplorer((s) => s.filamentStyle)
  const rows = useMemo(() => compareGasSettingsAt(Math.max(40, voltage)), [voltage])
  const maxP = Math.max(...rows.map((r) => r.power))

  return (
    <div className="mt-3 rounded-xl border border-[#eadcbc] bg-[#faf4e2] p-3">
      <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#b08d57]">
        Vacuum vs nitrogen · at {Math.max(40, voltage).toFixed(0)} V
      </p>
      <div className="mt-2 space-y-1.5">
        {rows.map((r) => {
          const live =
            (r.label.startsWith('Straight') && style === 'straight' && (fill >= 0.5) === r.label.includes('nitrogen')) ||
            (r.label.startsWith('Coiled') && style === 'coiled' && (fill >= 0.5) === r.label.includes('nitrogen'))
          return (
            <div
              key={r.label}
              className={`rounded-lg border px-2.5 py-1.5 transition ${
                live ? 'border-[#b08d57] bg-[#fff3d8]' : 'border-transparent'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-semibold text-[#4a4033]">{r.label}</span>
                <span className="font-mono text-[10.5px] tabular-nums text-[#6a5a42]">
                  {Math.round(r.efficacy)}% lm/W
                </span>
              </div>
              <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-[#e5d9bd]">
                <div
                  className="h-full rounded-full bg-[#b08d57]"
                  style={{ width: `${Math.round((r.power / maxP) * 100)}%` }}
                />
              </div>
              <p className="mt-1 text-[10.5px] leading-snug text-[#8a7a62]">{r.note}</p>
            </div>
          )
        })}
      </div>
    </div>
  )
}

/** Where on the fill curve the visitor's current setting lands. */
function FillGauge() {
  const fill = useExplorer((s) => s.gasFill)
  const voltage = useExplorer((s) => s.voltage)
  const spec = getActiveFilament()
  const heat = useMemo(() => gasEquilibriumHeat(Math.max(40, voltage), fill, spec), [voltage, fill, spec])
  return (
    <div className="mt-2 flex items-center justify-between rounded-xl border border-[#eadcbc] bg-[#faf4e2] px-3 py-2">
      <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#8a7a62]">
        Predicted filament heat
      </span>
      <span className="font-mono text-[12px] font-semibold tabular-nums text-[#3b3226]">
        ×{heat.toFixed(2)}
      </span>
    </div>
  )
}

export default function LangmuirPowerPanel() {
  const activeTool = useExplorer((s) => s.activeTool)
  const cleanUI = useExplorer((s) => s.cleanUI)
  const voltage = useExplorer((s) => s.voltage)
  const setVoltage = useExplorer((s) => s.setVoltage)
  const powered = useExplorer((s) => s.powered)
  const setPowered = useExplorer((s) => s.setPowered)
  const broken = useExplorer((s) => s.broken)
  const filling = useExplorer((s) => s.gasValve === 'filling')
  const resetFilament = useExplorer((s) => s.resetFilament)

  if (activeTool !== 'power' || cleanUI) return null

  return (
    <motion.section
      aria-label="Power experiment"
      initial={{ opacity: 0, x: -28 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -28 }}
      transition={{ type: 'spring', stiffness: 260, damping: 26 }}
      className="pointer-events-auto fixed z-40 w-[calc(100vw-1.5rem)] max-h-[44dvh] sm:w-[320px] sm:max-h-[60dvh] inset-x-3 bottom-[4.25rem] sm:inset-x-auto sm:bottom-auto sm:left-3 sm:top-36 overflow-y-auto rounded-2xl border border-[#d8c9a8] bg-[#fffdf6]/95 p-4 shadow-xl backdrop-blur"
    >
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#b08d57]">
            Experiment · power
          </p>
          <h3 className="mt-0.5 text-base font-semibold text-[#3b3226]">Drive the filament</h3>
        </div>
        <button
          type="button"
          aria-label="Close power experiment"
          onClick={() => useExplorer.getState().setActiveTool('none')}
          className="rounded-full p-1.5 text-[#8a7a62] transition hover:bg-[#f3e9d2]"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <LiveReadouts />

      {/* supply slider */}
      <div className="mt-3">
        <div className="flex items-center justify-between text-[10px] font-semibold uppercase tracking-[0.16em] text-[#8a7a62]">
          <span>Bench supply</span>
          <span className="font-mono tabular-nums text-[#3b3226]">{voltage.toFixed(0)} V</span>
        </div>
        <input
          type="range"
          min={0}
          max={MAX_VOLTAGE}
          value={voltage}
          onChange={(e) => setVoltage(Number(e.target.value))}
          aria-label="Bench supply voltage"
          className="mt-1.5 w-full accent-[#b08d57]"
        />
        <p className="mt-0.5 text-[10px] text-[#8a7a62]">
          Above ≈130 V is beyond the period&apos;s ≈110 V DC supply — a modern experiment on a
          period lamp.
        </p>
      </div>

      {/* knife switch */}
      <div className="mt-3 flex gap-2">
        <button
          type="button"
          disabled={broken || filling}
          onClick={() => setPowered(!powered)}
          className={`flex flex-1 items-center justify-center gap-1.5 rounded-xl px-3 py-2.5 text-[11px] font-bold uppercase tracking-[0.16em] transition disabled:cursor-not-allowed disabled:opacity-45 ${
            powered
              ? 'bg-[#3b3226] text-[#f6efe0] shadow-inner'
              : 'bg-[#b08d57] text-white hover:bg-[#9a7a48]'
          }`}
        >
          {powered ? 'Open the switch' : 'Close the switch'}
        </button>
        {broken && (
          <button
            type="button"
            onClick={resetFilament}
            className="flex items-center justify-center gap-1.5 rounded-xl border border-[#d8c9a8] px-3 py-2.5 text-[11px] font-bold uppercase tracking-[0.16em] text-[#5a4a35] transition hover:bg-[#f3e9d2]"
          >
            <RotateCcw className="h-3.5 w-3.5" /> New filament
          </button>
        )}
      </div>

      {broken && (
        <p className="mt-2 rounded-lg bg-[#f9e8de] px-3 py-2 text-[11px] font-medium leading-relaxed text-[#8a4a2a]">
          The filament failed — replace it from this panel or swap the geometry in the Gas panel.
        </p>
      )}

      <FillGauge />
      <GasCompare />

      <div className="mt-3">
        <SpectrumStrip />
      </div>

      <p className="mt-2 rounded-lg border border-[#eadcbc] bg-[#faf4e2] px-3 py-2 text-[10px] leading-relaxed text-[#8a7a62]">
        <span className="font-bold uppercase tracking-[0.14em] text-[#a08248]">Educational model</span>{' '}
        — all readouts are SIMULATED for the story, calibrated to qualitative history, never to an
        invented spec sheet.
      </p>
    </motion.section>
  )
}
