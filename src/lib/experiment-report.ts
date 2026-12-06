/**
 * Experiment report — a plain-text snapshot of the bench for the
 * notebook's "take your findings home" export. Reads live store +
 * simulation state at call time; deterministic, no side effects.
 */

import { currentAt, powerAt, resistanceAt, kelvinAt, filamentHeatPercent, NOMINAL_VOLTAGE } from '@/lib/explorer-physics'
import { filamentDef } from '@/data/filament-materials'
import { DECEMBER_NTC_OHMS, TRIAL_CANDIDATES } from '@/data/trial-candidates'
import { getSources } from '@/data/sources'
import { MENLO_MISSIONS, CARBON_TEST_DEFLECTION } from '@/components/light-explorer/scene/menlo/menlo-campaign'
import { formatBurnHours, loadTrialsRecord } from '@/lib/filament-trials'
import { loadMenloRuns, MENLO_RUN_LABELS, menloRunTitle } from '@/lib/menlo-progress'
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
  const trials = loadTrialsRecord()
  const lampRuns = loadMenloRuns()
  const campaign = MENLO_MISSIONS.filter(({ id }) => st.menloProgress.completed.includes(id))
  const completed = campaign.map(({ id, title }) => `  Chapter ${id} · ${title}`)
  const evidence = [
    ...(st.menloProgress.completed.includes(4) ? [`  21 Oct · Separate straight-carbon specimen; nine Condit & Hanson cells gave a ${CARBON_TEST_DEFLECTION}° galvanometer deflection.`, `    ${getSources(['rutgers-batchelor-1830-results'])[0].url}`] : []),
    ...(st.menloProgress.completed.includes(5) ? ['  21–22 Oct overnight · Notebook entry dated 22 Oct; 18 cells, roughly ½ candle for 13½ h. Recorded resistance 113 Ω → ≈140 Ω.', `    ${getSources(['rutgers-batchelor-1831'])[0].url}`] : []),
    ...(st.menloProgress.completed.includes(6) ? [`  8 Dec · Nos. 141–142 measured ${DECEMBER_NTC_OHMS.map((pair) => `${pair.join(' → ')} Ω`).join(' and ')} before and after heating.`, `    ${getSources(['rutgers-december-resistance'])[0].url}`] : []),
  ]
  const candidateResults = TRIAL_CANDIDATES.flatMap((candidate) => {
    const entry = trials.byMaterial[candidate.id]
    if (!entry) return []
    const setup = entry.voltage !== null ? `${entry.voltage} V · ${formatBurnHours(entry.hours)}` : entry.hours > 0 ? formatBurnHours(entry.hours) : 'Screened before electrical test'
    const outcome = [entry.grade, entry.failureReason].filter(Boolean).join(' · ').replace(/\s+/g, ' ')
    const sourceNotes = candidate.profile && candidate.profile !== 'oxide' ? [`    [HISTORICAL] ${candidate.benchmarkNote}`] : []
    return [`  ${candidate.name} · ${candidate.year}`, `    [SIMULATED] ${setup}${outcome ? ` · ${outcome}` : ''}`,
      ...sourceNotes, ...getSources(candidate.sourceRefs).map((source) => `    ${source.title} · ${source.url}`)]
  })
  const lampRunResults = lampRuns.flatMap((run) => [
    `  ${new Date(run.recordedAt).toLocaleString()} · ${menloRunTitle(run)}`,
    `    [${MENLO_RUN_LABELS[run.outcome].toUpperCase()}] ${run.detail}`,
    ...(run.historical ? [`    [HISTORICAL] ${run.historical}`] : []),
    ...getSources(run.sourceIds).map((source) => `    ${source.title} · ${source.url}`),
  ])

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
    'MENLO PARK CAMPAIGN & TRIALS SUMMARY',
    `  Campaign progress: ${completed.length} of ${MENLO_MISSIONS.length} chapters completed`,
    ...completed,
    ...(evidence.length ? ['', '  RECORDED BENCHMARKS [HISTORICAL]', ...evidence] : []),
    '',
    '1879 LAMP-WORK HISTORY',
    ...(lampRunResults.length ? lampRunResults : ['  No visitor attempts saved yet.']),
    '',
    `  TRIALS LOGBOOK · ${trials.testsRun} electrical tests · ${trials.burnouts} burnouts [SIMULATED]`,
    ...(candidateResults.length ? candidateResults : ['  No screening results recorded yet.']),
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
