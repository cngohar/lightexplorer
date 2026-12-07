'use client'

/**
 * Vacuum panel — run the pump, watch the air leave, seal the tip.
 * The top tip is the documented vacuum-pump connection point.
 */

import { Play, Square, Flame, RotateCcw, Wind, Check } from 'lucide-react'
import { motion, useReducedMotion } from 'framer-motion'
import { useExplorer } from '@/lib/explorer-store'
import { MENLO_DEGAS_AT, MENLO_ROUGH_AT } from '@/lib/menlo-progress'
import { getSources } from '@/data/sources'

export default function VacuumPanel({ onTestLamp }: { onTestLamp: () => void }) {
  const activeTool = useExplorer((s) => s.activeTool)
  const vacuumRunning = useExplorer((s) => s.vacuumRunning)
  const vacuumLevel = useExplorer((s) => s.vacuumLevel)
  const warming = useExplorer((s) => s.warmingVacuum)
  const warmVacuum = useExplorer((s) => s.warmVacuum)
  const unforgiving = useExplorer((s) => s.menloProgress.unforgiving)
  const sealed = useExplorer((s) => s.sealed)
  const startVacuum = useExplorer((s) => s.startVacuum)
  const stopVacuum = useExplorer((s) => s.stopVacuum)
  const sealTip = useExplorer((s) => s.sealTip)
  const resetVacuum = useExplorer((s) => s.resetVacuum)
  const cleanUI = useExplorer((s) => s.cleanUI)
  const reduceMotion = useReducedMotion()

  if (activeTool !== 'vacuum' || cleanUI) return null
  const canSeal = vacuumLevel >= 0.999 && !sealed
  const canWarm = vacuumLevel >= MENLO_DEGAS_AT && !vacuumRunning
  const roughing = vacuumLevel < MENLO_ROUGH_AT

  return (
    <motion.section
      aria-label="Vacuum experiment"
      initial={reduceMotion ? false : { opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: 'easeOut' }}
      className="pointer-events-auto fixed inset-x-3 bottom-[4.25rem] z-40 max-h-[48dvh] overflow-y-auto rounded-2xl border border-[#d8c9a8] bg-[#fffdf6]/95 p-4 shadow-xl backdrop-blur sm:inset-x-auto sm:left-3 sm:w-[320px]"
    >
      <div className="flex items-center justify-between gap-2">
        <h3 className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.2em] text-[#5a4a35]">
          <Wind className="h-3.5 w-3.5 text-[#b08d57]" /> Vacuum
        </h3>
        <span className="inline-block rounded bg-[#e5ead8] px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-[0.14em] text-[#4a6a3a]">
          historical
        </span>
      </div>

      <p className="mt-2 text-[11.5px] leading-relaxed text-[#4a4033]">
        The Geissler pump removes most of the air. Falling mercury in the Sprengel tubes draws a deeper vacuum. Moving motes are illustrative; air is invisible.
      </p>

      <div className="mt-3">
        <div className="flex justify-between text-[10px] font-semibold uppercase tracking-wider text-[#8a7a62]">
          <span>Simulated vacuum</span>
          <span className="tabular-nums">{Math.round(vacuumLevel * 100)}%</span>
        </div>
        <div className="mt-1 h-2 overflow-hidden rounded-full bg-[#e5d9bd]">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#8aa4b8] to-[#3f6e8c] transition-all"
            style={{ width: `${Math.round(vacuumLevel * 100)}%` }}
          />
        </div>
      </div>

      <div className="mt-3 flex gap-2">
        {sealed ? (
          <>
            <div className="flex items-center justify-center gap-1.5 px-1 text-[11px] font-semibold text-[#3f6e8c]" role="status">
              <Check className="h-3.5 w-3.5" aria-hidden="true" /> Sealed
            </div>
            <button type="button" onClick={onTestLamp} className="min-h-10 flex-1 rounded-xl bg-[#3f6e8c] px-3 py-2 text-[11px] font-bold uppercase tracking-[0.16em] text-white hover:bg-[#335a74] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3f6e8c]">
              Test lamp
            </button>
          </>
        ) : canSeal ? (
          <motion.button
            type="button"
            onClick={sealTip}
            title="Fuse the glass tip shut with the sealing torch"
            initial={reduceMotion ? false : { opacity: 0.7 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.22 }}
            className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#b08d57] px-3 py-2 text-[11px] font-bold uppercase tracking-[0.16em] text-white transition hover:bg-[#9a7a48]"
          >
            <Flame className="h-3.5 w-3.5" /> Seal the tip
          </motion.button>
        ) : canWarm ? (
          <button type="button" onClick={warmVacuum} className="flex min-h-10 flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#895125] px-3 py-2 text-xs font-bold text-white hover:bg-[#6b3b1a]">
            <Flame className="size-4" aria-hidden="true" /> Warm &amp; degas
          </button>
        ) : vacuumRunning ? (
          <button
            type="button"
            onClick={stopVacuum}
            className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#3b3226] px-3 py-2 text-[11px] font-bold uppercase tracking-[0.16em] text-[#f6efe0]"
          >
            <Square className="h-3.5 w-3.5" /> {warming ? 'Stop degassing' : roughing ? 'Stop Geissler pump' : 'Stop Sprengel pump'}
          </button>
        ) : (
          <button
            type="button"
            onClick={startVacuum}
            disabled={vacuumLevel >= 0.999}
            className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#3f6e8c] px-3 py-2 text-[11px] font-bold uppercase tracking-[0.16em] text-white transition hover:bg-[#335a74] disabled:opacity-40"
          >
            <Play className="h-3.5 w-3.5" /> {roughing ? 'Start Geissler roughing' : 'Start Sprengel fall-tubes'}
          </button>
        )}
        <button
          type="button"
          onClick={resetVacuum}
          aria-label="Reset vacuum"
          title="Reset the vacuum experiment"
          className="flex items-center justify-center rounded-xl border border-[#d8c9a8] px-3 text-[#5a4a35] transition hover:bg-[#f3e9d2]"
        >
          <RotateCcw className="h-3.5 w-3.5" />
        </button>
      </div>

      <p className="mt-3 border-t border-[#eadcbc] pt-2 text-[11px] leading-relaxed text-[#6a5a42]">
        {warming ? 'Warming releases trapped gases, which the pump carries away.'
          : 'Geissler to 85% · Sprengel to 95% · Warm and degas to 100%. The gauge and percentages are simulated.'}
        {unforgiving && !sealed && ' In Unforgiving Bench mode the simulated early pump loses vacuum after five seconds at rest.'}
      </p>
      <a className="mt-1 inline-block text-xs text-[#345e70] underline" href={getSources(['rutgers-platinum-filament'])[0].url} target="_blank" rel="noreferrer">Rutgers · Menlo Park pumps</a>
    </motion.section>
  )
}
