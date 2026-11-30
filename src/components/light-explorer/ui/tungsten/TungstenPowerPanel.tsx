'use client'

/**
 * TungstenPowerPanel — Experiment mode (§10 Mode 7) on the physics
 * model (§11: P=VI, P=I²R, brightness ↔ temperature) with the "Why
 * tungsten?" comparison (§12) and the live spectrum strip.
 *
 * Every number is an EDUCATIONAL MODEL — no historical rating is
 * claimed for the 1904 lamp (§11 accuracy rule).
 */

import { useEffect, useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { AlertTriangle, X, RotateCcw, ArrowRight } from 'lucide-react'
import { useExplorer, liveSim } from '@/lib/explorer-store'
import {
  currentAt,
  powerAt,
  resistanceAt,
  kelvinAt,
  glowColorAt,
  MAX_VOLTAGE,
} from '@/lib/explorer-physics'
import {
  compareFilamentsAt,
  TUNGSTEN_NOMINAL_VOLTAGE,
} from '@/data/tungsten-era'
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

/** §12 — the efficiency story: carbon vs tungsten at the same voltage. */
function WhyTungstenCompare() {
  const voltage = useExplorer((s) => s.voltage)
  const compare = useMemo(() => compareFilamentsAt(Math.max(40, voltage)), [voltage])
  const maxW = Math.max(compare.carbon.power, compare.tungsten.power)

  const rows = [
    {
      name: 'Carbon (1879)',
      value: compare.carbon,
      accent: '#8a5a20',
    },
    {
      name: 'Tungsten (1904)',
      value: compare.tungsten,
      accent: '#5a7a6a',
    },
  ]

  return (
    <div className="rounded-xl border border-[#eadcbc] bg-[#faf4e2] p-3">
      <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#b08d57]">
        Why tungsten? · carbon vs tungsten
      </p>
      <div className="mt-2 space-y-2">
        {rows.map((row) => (
          <div key={row.name}>
            <div className="flex items-baseline justify-between text-[11px]">
              <span className="font-semibold text-[#4a4033]">{row.name}</span>
              <span className="font-mono tabular-nums text-[#6a5a42]">
                {row.value.power.toFixed(0)} W · {row.value.kelvin.toFixed(0)} K
              </span>
            </div>
            <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-[#e5d9bd]">
              <div
                className="h-full rounded-full"
                style={{
                  width: `${Math.max(6, (row.value.power / maxW) * 100)}%`,
                  background: row.accent,
                }}
              />
            </div>
            <div className="mt-0.5 flex items-center justify-between text-[10px] text-[#8a7a62]">
              <span>light per watt (model): {row.value.lightPerWatt.toFixed(4)}</span>
              <span>brightness ×{(row.value.brightness).toFixed(2)}</span>
            </div>
          </div>
        ))}
      </div>
      <p className="mt-2 border-t border-[#eadcbc] pt-2 text-[11px] leading-relaxed text-[#6a5a42]">
        Tungsten runs <span className="font-semibold text-[#4a5a20]">hotter and whiter while drawing
        less power</span> — that is why engineers fought so hard to tame it. The trade-off: it was
        brutally hard to manufacture.
      </p>
    </div>
  )
}

/** Filament life — evaporated tungsten never comes back. Polls the
 *  store's ~5 Hz mirror of the sim's life budget. */
function FilamentLifeMeter() {
  const life = useExplorer((s) => s.filamentLife)
  const broken = useExplorer((s) => s.broken)
  const pct = Math.max(0, Math.round(life * 100))
  const low = life < 0.3
  return (
    <div className="rounded-xl border border-[#eadcbc] bg-[#faf4e2] px-3 py-2">
      <div className="flex items-center justify-between text-[10px] font-semibold uppercase tracking-[0.16em] text-[#8a7a62]">
        <span>Filament life</span>
        <span
          className={`font-mono tabular-nums ${low ? 'text-[#8a4a2a]' : 'text-[#3b3226]'}`}
        >
          {pct}%
        </span>
      </div>
      <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-[#e5d9bd]">
        <div
          className="h-full rounded-full transition-all"
          style={{ width: `${pct}%`, background: low ? '#a8432a' : '#5a7a6a' }}
        />
      </div>
      <p className="mt-1 text-[10px] leading-relaxed text-[#8a7a62]">
        {broken
          ? 'The worn metal gave way — mount a new filament from the vial.'
          : 'Hot hours boil tungsten onto the glass — the grey film dims the lamp and the wire never recovers. A good vacuum slows it ~6×.'}
      </p>
    </div>
  )
}

export default function TungstenPowerPanel() {
  const activeTool = useExplorer((s) => s.activeTool)
  const cleanUI = useExplorer((s) => s.cleanUI)
  const voltage = useExplorer((s) => s.voltage)
  const setVoltage = useExplorer((s) => s.setVoltage)
  const powered = useExplorer((s) => s.powered)
  const setPowered = useExplorer((s) => s.setPowered)
  const broken = useExplorer((s) => s.broken)
  const filamentSwap = useExplorer((s) => s.filamentSwap)
  const replaceFilament = useExplorer((s) => s.replaceFilament)
  const vacuumLevel = useExplorer((s) => s.vacuumLevel)
  const sealed = useExplorer((s) => s.sealed)

  if (activeTool !== 'power' || cleanUI) return null

  return (
    <motion.section
      aria-label="Power experiment — educational model"
      initial={{ opacity: 0, x: -28 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -28 }}
      transition={{ type: 'spring', stiffness: 260, damping: 26 }}
      className="pointer-events-auto fixed z-40 w-[calc(100vw-1.5rem)] sm:w-[330px] inset-x-3 bottom-[4.25rem] sm:inset-x-auto sm:bottom-auto sm:left-3 sm:top-16 max-h-[68dvh] overflow-y-auto rounded-2xl border border-[#d8c9a8] bg-[#fffdf6]/95 p-4 shadow-xl backdrop-blur"
    >
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#b08d57]">
            Experiment · electrical test
          </p>
          <h3 className="mt-0.5 text-base font-semibold text-[#3b3226]">Power the lamp</h3>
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
          step={1}
          value={voltage}
          onChange={(e) => setVoltage(Number(e.target.value))}
          aria-label="Bench supply voltage"
          className="mt-1.5 w-full accent-[#b08d57]"
        />
        <p className="text-[10px] text-[#8a7a62]">
          Period-plausible DC supply · {TUNGSTEN_NOMINAL_VOLTAGE} V nominal
        </p>
      </div>

      <button
        type="button"
        disabled={broken || filamentSwap !== 'none'}
        onClick={() => {
          useExplorer.getState().setActiveTool('power')
          setPowered(!powered)
        }}
        className={`mt-3 w-full rounded-xl px-3 py-2.5 text-[11px] font-bold uppercase tracking-[0.18em] transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#3f6e8c] disabled:cursor-not-allowed disabled:opacity-45 ${
          powered && !broken
            ? 'bg-[#3b3226] text-[#f6efe0] hover:bg-[#4a4033]'
            : 'bg-[#b08d57] text-white hover:bg-[#9a7a48]'
        }`}
      >
        {broken || filamentSwap !== 'none'
          ? 'Circuit open — filament out'
          : powered
            ? 'Switch off'
            : 'Switch on'}
      </button>

      <div className="mt-3">
        <LiveReadouts />
      </div>

      <div className="mt-2.5">
        <FilamentLifeMeter />
      </div>

      <div className="mt-2.5">
        <SpectrumStrip />
      </div>

      {broken && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-3 rounded-xl border border-[#d4a894] bg-[#f9e8de] p-3"
        >
          <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-[#8a4a2a]">
            <AlertTriangle className="h-3.5 w-3.5" /> Filament failed
          </p>
          <p className="mt-1 text-[11.5px] leading-relaxed text-[#6a4a38]">
            The brittle tungsten gave way. Even durable filaments die — overload, or running without
            a proper vacuum. The broken rod lies at the bottom of the bulb.
          </p>
          <button
            type="button"
            onClick={replaceFilament}
            disabled={filamentSwap !== 'none'}
            className="mt-2 flex items-center gap-1.5 rounded-xl bg-[#8a4a2a] px-3 py-2 text-[10px] font-bold uppercase tracking-[0.16em] text-white transition hover:bg-[#7a3f22] disabled:cursor-wait disabled:opacity-60"
          >
            {filamentSwap === 'none' ? (
              <>
                <RotateCcw className="h-3 w-3" /> Mount a new filament
              </>
            ) : filamentSwap === 'removing' ? (
              'Lifting out the dead filament…'
            ) : (
              'Mounting the new filament…'
            )}
          </button>
        </motion.div>
      )}

      <div className="mt-3">
        <WhyTungstenCompare />
      </div>

      {/* vacuum context — §10 Mode 6 tie-in */}
      <p className="mt-2.5 flex items-start gap-1.5 text-[10.5px] leading-relaxed text-[#8a7a62]">
        <ArrowRight className="mt-0.5 h-3 w-3 shrink-0" />
        {sealed || vacuumLevel >= 1
          ? 'The bulb is well evacuated — the filament can survive incandescence.'
          : 'Tip: evacuate the bulb (Vacuum tool) before running hot — in open air the filament burns within seconds.'}
      </p>

      <p className="mt-2 rounded-lg border border-[#eadcbc] bg-[#faf4e2] px-3 py-2 text-[10px] leading-relaxed text-[#8a7a62]">
        <span className="font-bold uppercase tracking-[0.14em] text-[#a08248]">Educational model</span>{' '}
        — P = V·I = I²·R with a thermal equilibrium curve. No historical voltage or wattage is
        documented for the 1904 lamp, so none is claimed here.
      </p>
    </motion.section>
  )
}
