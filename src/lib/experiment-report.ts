/**
 * Experiment report — a plain-text snapshot of the bench for the
 * notebook's "take your findings home" export. Reads live store +
 * simulation state at call time; deterministic, no side effects.
 */

import { currentAt, powerAt, resistanceAt, kelvinAt, filamentHeatPercent, NOMINAL_VOLTAGE } from '@/lib/explorer-physics'
import { filamentDef } from '@/data/filament-materials'
import { liveSim, useExplorer } from '@/lib/explorer-store'

export function buildExperimentReport(): string {
  const st = useExplorer.getState()
  const mat = filamentDef(st.filamentMaterial)
  const v = st.powered ? st.voltage : 0
  const i = st.broken ? 0 : currentAt(v, liveSim.heat)
  const p = st.broken ? 0 : powerAt(v, liveSim.heat)
  const r = resistanceAt(liveSim.heat)
  const kelvin = kelvinAt(st.broken ? 0 : liveSim.heat)
  const heatPct = Math.round(filamentHeatPercent(liveSim.heat))
  const stressPct = Math.round(liveSim.stress * 100)
  const coldStart = NOMINAL_VOLTAGE / mat.spec.rCold

  const lines: string[] = [
    'LIGHT EXPLORER — EXPERIMENT REPORT',
    'Menlo Park · Main Laboratory test bench',
    `Generated: ${new Date().toLocaleString()}`,
    '',
    'TEST BENCH SPECIMEN',
    `  Preset: ${st.menloSpecimen === 'october' ? 'October cotton thread' : st.menloSpecimen === 'december' ? 'December Bristol-board arch' : 'Simulated material comparison'}`,
    `  Material: ${mat.name} (${mat.year})`,
    mat.kind === 'historical'
      ? `  Notebook readings: ${mat.spec.rCold} Ω starting → ≈${mat.spec.rHot} Ω later  [HISTORICAL — Edison notebook, 22 Oct 1879]`
      : `  Resistance endpoints: ${mat.spec.rCold} Ω ambient → ${mat.spec.rHot} Ω incandescent  [SIMULATED]`,
    `  Model-reference current at ${NOMINAL_VOLTAGE} V: ${coldStart.toFixed(3)} A  [SIMULATED]`,
    '',
    'BENCH STATE',
    `  Switch: ${st.powered ? 'closed (powered)' : 'open'}`,
    `  Voltage lever: ${st.voltage} V`,
    `  Globe: ${st.sealed ? 'sealed & evacuated' : st.vacuumLevel >= 0.99 ? 'evacuated, tip open' : `air inside (≈${Math.round(st.vacuumLevel * 100)}% pumped)`}`,
    `  Filament: ${st.broken ? 'FAILED — burned out' : liveSim.heat > 0.05 ? `glowing (${heatPct}% heat)` : 'cold'}`,
    '',
    'LIVE READINGS (SIMULATED)',
    `  Current: ${i.toFixed(3)} A · Power: ${p.toFixed(1)} W · Resistance: ${r.toFixed(0)} Ω`,
    `  Filament heat: ${heatPct}% · Filament stress: ${stressPct}%`,
    `  Light color: ≈${Math.round(kelvin / 10) * 10} K (blackbody approximation)`,
    '',
    'NOTES',
    '  V = I × R · P = V × I. The physics is a deterministic educational',
    "  approximation anchored to Edison's 22 Oct 1879 notebook where marked.",
    '  Sources: see the Sources panel in the app (Smithsonian, Rutgers',
    '  Edison Papers, NPS, US DOE).',
    '',
  ]
  return lines.join('\n')
}
