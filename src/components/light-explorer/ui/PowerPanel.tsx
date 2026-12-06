'use client'

/**
 * Power experiment panel — switch, voltage lever, filament Materials Lab
 * and live readouts. HISTORICAL values are the notebook resistance
 * anchors of the 1879 carbon thread; every live number is a SIMULATED
 * educational approximation.
 */

import { AlertTriangle, RotateCcw, Zap } from 'lucide-react'
import { motion } from 'framer-motion'
import { useState } from 'react'
import { useExplorer } from '@/lib/explorer-store'
import {
  NOMINAL_VOLTAGE,
  MAX_VOLTAGE,
  MODEL_OVERLOAD_THRESHOLD,
  resistanceAt,
  currentAt,
  powerAt,
  menloNeedsVacuum,
  filamentHeatPercent,
} from '@/lib/explorer-physics'
import {
  FILAMENT_MATERIALS,
  filamentDef,
  type FilamentMaterialDef,
} from '@/data/filament-materials'
import { SIMULATION } from '@/data/history'
import { getSources } from '@/data/sources'
import { useToast } from '@/hooks/use-toast'
import { menloMaterialLock } from '@/lib/menlo-progress'
import SpectrumStrip from './SpectrumStrip'
import SpecimenComparison, { type Comparison } from './SpecimenComparison'
import OctoberCellBank from './OctoberCellBank'

function Flag({ kind }: { kind: 'historical' | 'simulated' }) {
  return (
    <span
      className={`inline-block rounded px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-[0.14em] ${
        kind === 'historical'
          ? 'bg-[#e5ead8] text-[#4a6a3a]'
          : 'bg-[#eadbc8] text-[#8a5a20]'
      }`}
    >
      {kind}
    </span>
  )
}

export default function PowerPanel({ onVacuum }: { onVacuum: () => void }) {
  const activeTool = useExplorer((s) => s.activeTool)
  const powered = useExplorer((s) => s.powered)
  const setPowered = useExplorer((s) => s.setPowered)
  const voltage = useExplorer((s) => s.voltage)
  const setVoltage = useExplorer((s) => s.setVoltage)
  const broken = useExplorer((s) => s.broken)
  const cracked = useExplorer((s) => s.octoberRun === 'cracked')
  const resetFilament = useExplorer((s) => s.resetFilament)
  const uiHeat = useExplorer((s) => s.uiHeat)
  const uiStress = useExplorer((s) => s.uiStress)
  const needsVacuum = useExplorer((s) => menloNeedsVacuum(s.sealed, s.vacuumLevel))
  const station = useExplorer((s) => s.menloFocus)
  const specimen = useExplorer((s) => s.menloSpecimen)
  const progress = useExplorer((s) => s.menloProgress)
  const cleanUI = useExplorer((s) => s.cleanUI)
  const filamentMaterial = useExplorer((s) => s.filamentMaterial)
  const setFilamentMaterial = useExplorer((s) => s.setFilamentMaterial)
  const { toast } = useToast()
  const [comparison, setComparison] = useState<Comparison | null>(null)

  const mat = filamentDef(filamentMaterial)

  const swapMaterial = (def: FilamentMaterialDef) => {
    if (def.id === filamentMaterial && specimen === 'experiment') return
    const wasPowered = powered
    setFilamentMaterial(def.id)
    toast({
      title: 'Filament swapped',
      description: def.swapNote + (wasPowered ? ' (The switch was opened first.)' : ''),
    })
  }

  if (activeTool !== 'power' || cleanUI || (station !== 'test' && station !== 'filament')) return null

  const i = broken ? 0 : currentAt(powered ? voltage : 0, uiHeat)
  const p = broken ? 0 : powerAt(powered ? voltage : 0, uiHeat)
  const r = resistanceAt(uiHeat)
  const heatPercent = filamentHeatPercent(uiHeat)

  return (
    <motion.section
      aria-label="Power experiment"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: 'easeOut' }}
      className={`pointer-events-auto fixed inset-x-3 ${station === 'test' ? 'bottom-[8.35rem] max-[370px]:bottom-[9.65rem]' : 'bottom-[4.25rem]'} z-40 max-h-[48dvh] overflow-y-auto rounded-2xl border border-[#d8c9a8] bg-[#fffdf6]/95 p-4 shadow-xl backdrop-blur sm:inset-x-auto sm:left-3 sm:w-[320px]`}
    >
      <div className="flex items-center justify-between gap-2">
        <h3 className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.2em] text-[#5a4a35]">
          <Zap className="h-3.5 w-3.5 text-[#b08d57]" /> Power experiment
        </h3>
        <Flag kind="simulated" />
      </div>

      <p className="mt-2 text-xs text-[#725b41]">{specimen === 'experiment' ? 'Filament experiment · simulated comparison' : specimen === 'october' ? '21–22 October overnight · straight cotton thread' : '31 December · Bristol-board arch'}</p>
      {station === 'test' && needsVacuum && (
        <div className="mt-3 rounded-lg border border-[#e0c8a0] bg-[#faf0da] p-2.5 text-[#7a5a20]">
          <p className="flex items-start gap-1.5 text-[11px] leading-snug">
            <AlertTriangle className="size-3.5 shrink-0" aria-hidden="true" />
            <span>Air can burn out a hot filament. Evacuate and seal the globe for a steady burn.</span>
          </p>
          <button type="button" onClick={onVacuum} className="mt-1 min-h-8 rounded-md px-2 text-[11px] font-semibold underline underline-offset-2 hover:bg-[#f3e6ca] focus-visible:outline-2 focus-visible:outline-[#3f6e8c]">
            Walk to Vacuum Bench
          </button>
        </div>
      )}
      {station === 'test' && specimen === 'october' && <OctoberCellBank needsVacuum={needsVacuum} />}
      {/* ── Materials Lab — fits a different filament to the lamp ── */}
      <div className="mt-3 rounded-xl border border-[#eadcbc] bg-[#faf6ea] p-2.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[9px] font-bold uppercase tracking-[0.18em] text-[#8a6a3a]">
            Filament material
          </span>
          <Flag kind={mat.kind} />
        </div>
        <div className="mt-1.5 grid grid-cols-2 gap-1.5">
          {FILAMENT_MATERIALS.map((m) => {
            const active = m.id === mat.id
            const lock = menloMaterialLock(progress, m.id)
            return (
              <button
                key={m.id}
                type="button"
                disabled={Boolean(lock)}
                aria-pressed={active}
                onClick={() => swapMaterial(m)}
                title={lock || `${m.name} (${m.year})`}
                className={`rounded-lg border px-2 py-1.5 text-left transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#3f6e8c] disabled:opacity-60 ${
                  active
                    ? 'bg-[#fffdf6] shadow-inner'
                    : 'border-[#d8c9a8] bg-transparent hover:bg-[#fffdf6]/70'
                }`}
                style={active ? { borderColor: m.accent, borderWidth: 2 } : undefined}
              >
                <span
                  className={`block text-[10.5px] font-bold leading-tight ${
                    active ? 'text-[#3b3226]' : 'text-[#5a4a35]'
                  }`}
                >
                  {m.short}
                </span>
                <span className="block text-[8.5px] font-semibold uppercase tracking-wider text-[#a89878]">
                  {lock || m.year}
                </span>
              </button>
            )
          })}
        </div>
        <p className="mt-1.5 text-[10px] leading-snug text-[#6a5a42]">{mat.blurb}</p>
        <div className="mt-1 flex flex-wrap gap-x-2 gap-y-0.5">
          {getSources(mat.sourceRefs).map((source) => (
            <a
              key={source.id}
              href={source.url}
              target="_blank"
              rel="noreferrer"
              className="text-[9px] text-[#8a6a3a] underline underline-offset-2"
            >
              {source.organization}
            </a>
          ))}
        </div>
      </div>

      {station === 'filament' ? <p className="mt-3 text-xs text-[#725b41]">Run the fitted material at the upstairs Test Bench.</p> : broken ? (
        <div className="mt-3 rounded-xl border border-[#d8a8a0] bg-[#f8e5e0] p-3">
          <p className="flex items-center gap-1.5 text-[13px] font-semibold text-[#8a3a2c]">
            <AlertTriangle className="h-4 w-4" /> {cracked ? 'Glass cracked' : 'Filament failed'}
          </p>
          <p className="mt-1 text-[11px] leading-relaxed text-[#6a4035]">
            {cracked ? 'Reset to fit a fresh globe for the next test.' : `The fitted ${mat.short.toLowerCase()} burned through in the simulation.`}
          </p>
          <button
            type="button"
            onClick={resetFilament}
            className="mt-2.5 flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#8a3a2c] px-3 py-2 text-[11px] font-bold uppercase tracking-[0.16em] text-white transition hover:bg-[#6f2e22]"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Reset
          </button>
        </div>
      ) : (
        <>
          <div className="mt-3 flex items-center gap-3">
            <button
              type="button"
              aria-pressed={powered}
              onClick={() => setPowered(!powered)}
              className={`flex h-11 flex-1 items-center justify-center gap-2 rounded-xl text-[12px] font-bold uppercase tracking-[0.18em] transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#3f6e8c] ${
                powered
                  ? 'bg-[#b08d57] text-white shadow-inner'
                  : 'bg-[#3b3226] text-[#f6efe0] hover:bg-[#4a4033]'
              }`}
            >
              <Zap className="h-4 w-4" />
              {powered ? 'Open switch' : 'Close switch'}
            </button>
            <div className="w-24 text-right">
              <span className="block text-[10px] font-semibold uppercase tracking-wider text-[#8a7a62]">
                Voltage
              </span>
              <span className="text-lg font-semibold tabular-nums text-[#3b3226]">
                {powered ? voltage : 0}
                <span className="ml-0.5 text-[11px] font-normal text-[#8a7a62]">V</span>
              </span>
            </div>
          </div>

          <label className="mt-3 block">
            <span className="sr-only">Applied voltage</span>
            <span className="relative block">
              <input
                type="range"
                min={0}
                max={MAX_VOLTAGE}
                step={1}
                value={voltage}
                onChange={(e) => setVoltage(Number(e.target.value))}
                className="w-full accent-[#b08d57]"
                aria-valuetext={`${voltage} volts${voltage > MODEL_OVERLOAD_THRESHOLD ? ' — above the model overload threshold' : ''}`}
              />
              {/* The 110 V marker is a model reference, not a recorded October 1879 voltage. */}
              <span
                aria-hidden
                className="pointer-events-none absolute top-[9px] h-2.5 w-0.5 -translate-x-1/2 rounded bg-[#7a5a20]"
                style={{ left: `${(NOMINAL_VOLTAGE / MAX_VOLTAGE) * 100}%` }}
              />
            </span>
            <span className="mt-0.5 flex justify-between text-[9px] font-medium uppercase tracking-wider text-[#a89878]">
              <span>0 V</span>
              <span className="text-[#7a5a20]">Model ref · {NOMINAL_VOLTAGE} V</span>
              <span>{MAX_VOLTAGE} V</span>
            </span>
          </label>

          {/* One-click scenario presets */}
          <div className="mt-1.5 flex gap-1.5">
            <button
              type="button"
              aria-pressed={voltage === NOMINAL_VOLTAGE}
              onClick={() => setVoltage(NOMINAL_VOLTAGE)}
              className={`flex-1 rounded-full border px-2 py-1 text-[9.5px] font-semibold uppercase tracking-[0.12em] transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#3f6e8c] ${
                voltage === NOMINAL_VOLTAGE
                  ? 'border-[#8a5a20] bg-[#8a5a20] text-[#fdf6e3]'
                  : 'border-[#d8c9a8] bg-transparent text-[#6a5a42] hover:bg-[#f6efdd]'
              }`}
            >
              {NOMINAL_VOLTAGE} V model ref
            </button>
            <button
              type="button"
              aria-pressed={voltage === 150}
              onClick={() => setVoltage(150)}
              className={`flex-1 rounded-full border px-2 py-1 text-[9.5px] font-semibold uppercase tracking-[0.12em] transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#3f6e8c] ${
                voltage === 150
                  ? 'border-[#8a3a2c] bg-[#8a3a2c] text-[#fdf6e3]'
                  : 'border-[#d8c9a8] bg-transparent text-[#6a5a42] hover:bg-[#f6efdd]'
              }`}
            >
              Overload · 150 V
            </button>
          </div>

          <p className="mt-1 text-[9.5px] leading-snug text-[#8a7a62]">
            110 V is a simulation reference; the October notebook records 18 carbon cells.
          </p>

          {powered && voltage > MODEL_OVERLOAD_THRESHOLD && (
            <p className="mt-2 flex items-start gap-1.5 rounded-lg border border-[#e0c8a0] bg-[#faf0da] px-2.5 py-1.5 text-[10.5px] leading-snug text-[#7a5a20]">
              <Flag kind="simulated" />
              <span>
                Above the model overload threshold. These voltage settings are educational;
                higher settings heat the filament faster in this simulation.
              </span>
            </p>
          )}

          <dl className="mt-3 grid grid-cols-3 gap-2 text-center">
            <div className="rounded-lg bg-[#f6efdd] px-1 py-1.5">
              <dt className="text-[9px] font-semibold uppercase tracking-wider text-[#8a7a62]">Current</dt>
              <dd className="text-sm font-semibold tabular-nums text-[#3b3226]">
                {i.toFixed(3)} <span className="text-[10px] font-normal">A</span>
              </dd>
            </div>
            <div className="rounded-lg bg-[#f6efdd] px-1 py-1.5">
              <dt className="text-[9px] font-semibold uppercase tracking-wider text-[#8a7a62]">Power</dt>
              <dd className="text-sm font-semibold tabular-nums text-[#3b3226]">
                {p.toFixed(1)} <span className="text-[10px] font-normal">W</span>
              </dd>
            </div>
            <div className="rounded-lg bg-[#f6efdd] px-1 py-1.5">
              <dt className="text-[9px] font-semibold uppercase tracking-wider text-[#8a7a62]">
                Resistance
              </dt>
              <dd className="text-sm font-semibold tabular-nums text-[#3b3226]">
                {r.toFixed(0)} <span className="text-[10px] font-normal">Ω</span>
              </dd>
            </div>
          </dl>

          {/* Live blackbody color-temperature strip */}
          <SpectrumStrip />

          <div className="mt-2.5 space-y-1.5">
            <div>
              <div className="flex justify-between text-[9px] font-semibold uppercase tracking-wider text-[#8a7a62]">
                <span>Filament heat</span>
                <span>{Math.round(heatPercent)}%</span>
              </div>
              <div className="h-1.5 overflow-hidden rounded-full bg-[#e5d9bd]">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#8a3a2c] via-[#e0742c] to-[#ffdf9e] transition-all"
                  style={{ width: `${heatPercent}%` }}
                />
              </div>
            </div>
            {uiStress > 0.01 && (
              <div>
                <div className="flex justify-between text-[9px] font-semibold uppercase tracking-wider text-[#8a3a2c]">
                  <span>Filament stress</span>
                  <span>{Math.round(uiStress * 100)}%</span>
                </div>
                <div className="h-1.5 overflow-hidden rounded-full bg-[#f0d5cd]">
                  <div
                    className="h-full rounded-full bg-[#b8482c] transition-all"
                    style={{ width: `${Math.min(100, uiStress * 100)}%` }}
                  />
                </div>
              </div>
            )}
          </div>


        </>
      )}
      {station === 'test' && <SpecimenComparison comparison={comparison} onChange={setComparison} material={filamentMaterial} voltage={voltage} />}

      <p className="mt-3 border-t border-[#eadcbc] pt-2 text-[10px] leading-relaxed text-[#8a7a62]">
        {mat.kind === 'historical' ? (
          <>
            <Flag kind="historical" /> Notebook anchors: <strong>{mat.spec.rCold} Ω</strong> starting,
            ≈<strong> {mat.spec.rHot} Ω</strong> later · V = I × R, P = V × I.{' '}
            {SIMULATION.notes[3].text}
          </>
        ) : (
          <>
            <Flag kind="simulated" /> SIMULATED anchors: <strong>{mat.spec.rCold} Ω</strong> cold →
            ≈<strong> {mat.spec.rHot} Ω</strong> hot · V = I × R, P = V × I. The October notebook records the documented cotton-thread readings.
          </>
        )}
      </p>
    </motion.section>
  )
}
