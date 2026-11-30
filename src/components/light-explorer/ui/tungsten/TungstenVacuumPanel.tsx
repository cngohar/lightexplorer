'use client'

/**
 * TungstenVacuumPanel — Vacuum/atmosphere mode (§10 Mode 6): visualize
 * the internal environment, compare air vs evacuated, and make the
 * educational point that a hot filament NEEDS a controlled environment.
 * Never implies gas filling was a 1904 solution (guardrail).
 */

import { motion } from 'framer-motion'
import { Wind, Flame, X, Lock } from 'lucide-react'
import { useExplorer } from '@/lib/explorer-store'

export default function TungstenVacuumPanel() {
  const activeTool = useExplorer((s) => s.activeTool)
  const cleanUI = useExplorer((s) => s.cleanUI)
  const vacuumRunning = useExplorer((s) => s.vacuumRunning)
  const vacuumLevel = useExplorer((s) => s.vacuumLevel)
  const sealed = useExplorer((s) => s.sealed)
  const startVacuum = useExplorer((s) => s.startVacuum)
  const stopVacuum = useExplorer((s) => s.stopVacuum)
  const sealTip = useExplorer((s) => s.sealTip)
  const resetVacuum = useExplorer((s) => s.resetVacuum)
  const powered = useExplorer((s) => s.powered)
  const broken = useExplorer((s) => s.broken)

  if (activeTool !== 'vacuum' || cleanUI) return null

  return (
    <motion.section
      aria-label="Vacuum experiment"
      initial={{ opacity: 0, x: -28 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -28 }}
      transition={{ type: 'spring', stiffness: 260, damping: 26 }}
      className="pointer-events-auto fixed z-40 w-[calc(100vw-1.5rem)] sm:w-[320px] inset-x-3 bottom-[4.25rem] sm:inset-x-auto sm:bottom-auto sm:left-3 sm:top-16 max-h-[68dvh] overflow-y-auto rounded-2xl border border-[#d8c9a8] bg-[#fffdf6]/95 p-4 shadow-xl backdrop-blur"
    >
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#b08d57]">
            Experiment · atmosphere
          </p>
          <h3 className="mt-0.5 text-base font-semibold text-[#3b3226]">Inside the bulb</h3>
        </div>
        <button
          type="button"
          aria-label="Close vacuum experiment"
          onClick={() => useExplorer.getState().setActiveTool('none')}
          className="rounded-full p-1.5 text-[#8a7a62] transition hover:bg-[#f3e9d2]"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <p className="mt-2 text-[12.5px] leading-relaxed text-[#4a4033]">
        A filament at incandescence is a controlled fire. In open air it burns away in seconds —
        the envelope exists to remove the air and keep it out.
      </p>

      {/* level */}
      <div className="mt-3">
        <div className="flex items-center justify-between text-[10px] font-semibold uppercase tracking-[0.16em] text-[#8a7a62]">
          <span>Vacuum level</span>
          <span className="font-mono tabular-nums text-[#3b3226]">
            {Math.round(vacuumLevel * 100)}%
          </span>
        </div>
        <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-[#e5d9bd]">
          <div
            className="h-full rounded-full bg-[#b08d57] transition-all"
            style={{ width: `${Math.round(vacuumLevel * 100)}%` }}
          />
        </div>
        <p className="mt-1 flex items-center justify-between text-[10px] text-[#8a7a62]">
          <span>Bourdon bench gauge</span>
          <span className="font-mono tabular-nums text-[#3b3226]">
            {Math.round((1 - vacuumLevel) * 760)} Hg mm
          </span>
        </p>
      </div>

      <div className="mt-3 flex gap-2">
        {!sealed ? (
          <>
            <button
              type="button"
              onClick={() => (vacuumRunning ? stopVacuum() : startVacuum())}
              className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#b08d57] px-3 py-2.5 text-[11px] font-bold uppercase tracking-[0.16em] text-white transition hover:bg-[#9a7a48]"
            >
              <Wind className="h-3.5 w-3.5" />
              {vacuumRunning ? 'Stop pump' : 'Pump the bulb'}
            </button>
            <button
              type="button"
              onClick={sealTip}
              disabled={vacuumLevel < 1}
              title={
                vacuumLevel < 1
                  ? 'Pump to 100% first — then fuse the exhaust tip shut'
                  : 'Fuse the exhaust tip shut'
              }
              className="flex items-center justify-center gap-1.5 rounded-xl bg-[#3b3226] px-3 py-2.5 text-[11px] font-bold uppercase tracking-[0.16em] text-[#f6efe0] transition hover:bg-[#4a4033] disabled:opacity-35"
            >
              <Flame className="h-3.5 w-3.5" /> Seal
            </button>
          </>
        ) : (
          <button
            type="button"
            onClick={resetVacuum}
            className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-[#d8c9a8] px-3 py-2.5 text-[11px] font-bold uppercase tracking-[0.16em] text-[#5a4a35] transition hover:bg-[#f3e9d2]"
          >
            Open the bulb (reset)
          </button>
        )}
      </div>

      {sealed && (
        <p className="mt-2 flex items-center gap-1.5 rounded-lg border border-[#cbb98e] bg-[#fff3d8] px-3 py-2 text-[11px] font-medium text-[#7a5a20]">
          <Lock className="h-3 w-3 shrink-0" /> Exhaust tip fused shut — the vacuum is sealed in.
        </p>
      )}

      {/* air vs evacuated comparison (§10 Mode 6) */}
      <div className="mt-3 rounded-xl border border-[#eadcbc] bg-[#faf4e2] p-3">
        <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#b08d57]">
          Air vs evacuated
        </p>
        <ul className="mt-1.5 space-y-1.5 text-[11.5px] leading-relaxed text-[#6a5a42]">
          <li className="flex gap-2">
            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#8a4a2a]" />
            <span>
              <span className="font-semibold text-[#4a4033]">Air:</span> oxygen attacks the
              white-hot metal — the filament burns through in seconds. Try it: pump nothing and run
              hot.
            </span>
          </li>
          <li className="flex gap-2">
            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#4a5a20]" />
            <span>
              <span className="font-semibold text-[#4a4033]">Evacuated:</span> nothing left to burn
              — the filament can glow at last. Watch the dust motes inside the glass vanish as the
              pump works.
            </span>
          </li>
        </ul>
        {!broken && powered && vacuumLevel < 0.6 && (
          <p className="mt-2 rounded-lg bg-[#f9e8de] px-2.5 py-1.5 text-[10.5px] font-medium leading-relaxed text-[#8a4a2a]">
            The filament is burning RIGHT NOW — no vacuum protection.
          </p>
        )}
      </div>

      <p className="mt-2 rounded-lg border border-[#eadcbc] bg-[#faf4e2] px-3 py-2 text-[10px] leading-relaxed text-[#8a7a62]">
        <span className="font-bold uppercase tracking-[0.14em] text-[#a08248]">Historical note</span>{' '}
        — in 1904 the best practice was a well-evacuated bulb. Gas-filled lamps came decades later
        (1913) and are deliberately kept out of this era.
      </p>
    </motion.section>
  )
}
