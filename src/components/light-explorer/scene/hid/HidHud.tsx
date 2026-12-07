import { useId, useState, type ReactNode } from 'react'
import { ArrowLeft, ArrowRight, BookOpen, Power, X } from 'lucide-react'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { HID_LAMPS, HID_MILESTONES, HID_PART_LABELS, HID_PARTS, type HidClaim, type HidLamp, type HidPart } from '@/data/hid-era'
import { getSources } from '@/data/sources'
import { STATUS_BUTTON } from '../campus/CampusJobHud'
import type { CampusPoint } from '../campus/campus-position'
import { evidenceLabel, HID_EVIDENCE, HID_TOUR } from './hid-evidence'
import { HID_TASK_SWIVEL } from './HidBenchDetails'
import { HID_CAUSES, HID_CHECKS, HID_TARGETS, hidTargetLight, type HidFault, type HidReading } from './hid-experiments'
import { BUILDING_IDS, FOCUS_IDS, HID_BUILDINGS, HID_FOCUSES, POOL_RADIUS, type HidBuilding, type HidFocus, type HidRoom } from './hid-layout'
import { HID_DETECTOR, HID_OUTAGES, hidIlluminance, hidOutput, hidSpectrum, hidStage, restrikeWait, type HidRun } from './hid-simulation'
import type { HidLabControls } from './useHidLab'

const BUTTON = `${STATUS_BUTTON} disabled:opacity-55 aria-pressed:border-[#f6c580] aria-pressed:bg-[#563b22]`
const MAP_BUTTON = 'min-h-10 rounded-md border border-[#c8b79c] bg-[#fff9ec] px-3 text-left text-xs font-semibold text-[#4d3c2e] hover:bg-[#f1e2c7] focus-visible:outline-2 focus-visible:outline-[#426c72]'
const PANEL = 'pointer-events-auto absolute inset-x-3 bottom-3 z-30 max-h-[48dvh] overflow-y-auto rounded-xl border border-[#c6a676]/70 bg-[#242923]/95 p-3.5 text-[#fff1d5] shadow-xl sm:inset-x-auto sm:bottom-5 sm:right-5 sm:w-[25rem] sm:max-h-[64dvh] sm:p-4'
const NOTE = 'mt-2 text-xs leading-relaxed text-[#e2d1b4]'
const RANGE_INPUT = 'block h-7 w-full cursor-pointer accent-[#efbc68] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ffd48d]'
const INSTRUMENTS = { photometer: 'Photometer', spectrum: 'Spectrum', parts: 'Lamp parts' }
export type HidInstrument = keyof typeof INSTRUMENTS

function SourceLinks({ ids, dark = false }: { ids: string[]; dark?: boolean }) {
  return <div className={`mt-1 flex flex-wrap gap-x-3 gap-y-1 text-xs ${dark ? 'text-[#f0cc93]' : 'text-[#275863]'}`}>
    {getSources(ids).map(({ id, url, title }) => <a key={id} href={url} target="_blank" rel="noreferrer" className="underline underline-offset-2">{title}</a>)}
  </div>
}

export type HidOverlay = 'map' | 'records' | 'build' | 'notebook' | 'help'
const OVERLAYS = {
  map: ['Nela Park campus map', 'Choose a station to walk there on this schematic of the quadrangle.'],
  records: ['Campus Records', 'Dated records support documented claims. Approximate, interpretive and simulated labels identify the limits of each display.'],
  build: ['Choose an arc lamp', 'Follow the reconstructed assembly from the Engineering Building to the Photometric Test Bay.'],
  notebook: ['Bench notebook', 'Simulated readings are relative to each lamp’s own steady output at one meter.'],
  help: ['Exploring Nela Park', 'Walk between buildings and use the same lamp circuit at the test bay, endurance bay and yard.'],
}

export function HidDialog({ kind, onClose, children }: { kind: HidOverlay | null; onClose: () => void; children: ReactNode }) {
  return <Dialog open={kind !== null} onOpenChange={(open) => { if (!open) onClose() }}>
    {kind && <DialogContent className="max-h-[88dvh] max-w-2xl overflow-y-auto border-[#c8b79c] bg-[#fff9ee] text-[#46372a]">
      <DialogHeader>
        <DialogTitle>{OVERLAYS[kind][0]}</DialogTitle>
        <DialogDescription className="text-[#68563f]">{OVERLAYS[kind][1]}</DialogDescription>
      </DialogHeader>
      {children}
    </DialogContent>}
  </Dialog>
}

export function HidMap({ position, visit, enter, visitQuad }: {
  position: CampusPoint; visit: (focus: HidFocus) => void; enter: (id: HidBuilding) => void; visitQuad: () => void
}) {
  return <>
    <svg role="img" aria-label="Engineering is north, Advertising east, Lamp Laboratory south and the Institute west. Niskayuna is an off-site exhibit." viewBox="-25 -22 65 45" className="max-h-[39dvh] w-full rounded-lg border border-[#d5c4a7] bg-[#e8e8d4]">
      <rect x="-23" y="-20" width="46" height="41" rx="1" fill="#d3d6bc" />
      <path d="M -12.5 0 H 12.6 M 0 -9.5 V 9.5" stroke="#f6ebd4" strokeWidth="1.7" />
      <circle r={POOL_RADIUS + 1.15} fill="#f5ebd5" />
      <circle r={POOL_RADIUS} fill="#6b9999" stroke="#faf0d8" strokeWidth=".31" />
      <path d="M 20.4 0 H 23 V -13 H 28.25" stroke="#8c826a" strokeWidth=".58" strokeDasharray="1 .65" fill="none" />
      {BUILDING_IDS.map((id) => {
        const { x, z, width, depth, turn } = HID_BUILDINGS[id]
        return <rect key={id} width={width} height={depth} x={-width / 2} y={-depth / 2} rx=".42" transform={`translate(${x} ${z}) rotate(${-turn * 90})`}
          fill={id === 'research' ? '#8a8f79' : '#a5634c'} stroke="#6c4e38" strokeWidth=".34" />
      })}
      <g fontFamily="system-ui, sans-serif" fontSize="1.65" fontWeight="650" textAnchor="middle" fill="#45372a">
        <text x="0" y="-18.6">Engineering</text><text x="-16.5" y="8.8">Institute</text>
        <text x="16.5" y="8.6">Advertising</text><text x="0" y="20.7">Lamp Laboratory</text>
        <text x="32" y="-4.7">Niskayuna, NY</text><text x="32" y="-2.65" fontSize="1.36">Off-site exhibit</text>
        <text x="5.8" y="6.2" textAnchor="middle" fontSize="1.45">Floodlight</text>
        <text x="-20.5" y="-15.6">N</text>
      </g>
      <path d="M-20.5 -14.5 l-1 2.1 h2 z" fill="#45372a" />
      <circle cx={HID_FOCUSES.yard.x} cy={HID_FOCUSES.yard.z} r=".65" fill="#cc902c" />
      <circle cx={position.x} cy={position.z} r=".87" fill="#145d6c" stroke="#fff8e6" strokeWidth=".33" />
    </svg>
    <p className="text-xs text-[#68563f]">Blue dot marks your location. The dashed route links the interpretive exhibit for GE’s separate research site in New York.</p>
    <nav aria-label="Campus buildings" className="flex flex-wrap gap-1.5">
      <button type="button" className={MAP_BUTTON} onClick={visitQuad}>Quadrangle</button>
      {BUILDING_IDS.map((id) => <button type="button" className={MAP_BUTTON} key={id} onClick={() => enter(id)}>{HID_BUILDINGS[id].name}</button>)}
    </nav>
    <nav aria-label="Workstations" className="flex flex-wrap gap-1.5 border-t border-[#ded0b8] pt-3">
      {FOCUS_IDS.map((id) => <button type="button" className={MAP_BUTTON} key={id} onClick={() => visit(id)}>{HID_FOCUSES[id].name}</button>)}
    </nav>
  </>
}

function Claim({ claim }: { claim: HidClaim }) {
  return <li>
    <p className="text-sm font-semibold">{claim.title} <span className="ml-1 text-[11px] text-[#76522a]">{evidenceLabel(claim)}</span></p>
    <p className="mt-0.5 text-sm leading-relaxed">{claim.text}</p>
    <SourceLinks ids={claim.sourceRefs} />
  </li>
}

export function HidRecords({ room, chronology }: { room: HidRoom; chronology: boolean }) {
  return <div className="space-y-2.5">
    <details open={chronology || undefined} className="rounded-lg border border-[#e1d1b8] bg-[#faf0dc] p-3">
      <summary className="cursor-pointer font-semibold">HID chronology</summary>
      <ol className="mt-3 space-y-3">{HID_MILESTONES.map((claim) => <Claim key={claim.title} claim={claim} />)}</ol>
    </details>
    {(['yard', ...BUILDING_IDS] as const).map((id) => <details key={id} open={!chronology && id === room || undefined} className="rounded-lg border border-[#e1d1b8] bg-[#faf0dc] p-3">
      <summary className="cursor-pointer font-semibold">{id === 'yard' ? 'Quadrangle and Test Yard' : HID_BUILDINGS[id].name}</summary>
      <ul className="mt-3 space-y-3">{HID_EVIDENCE[id].map((claim) => <Claim key={claim.title} claim={claim} />)}</ul>
    </details>)}
  </div>
}

export function HidHelp() {
  return <ul className="space-y-2 text-sm">
    <li>Click or tap the ground to walk. Use WASD or the arrow keys, and press E near a station. The map also has buttons for each destination.</li>
    <li>Start a lamp job for guided assembly, or visit the Photometric Test Bay to fit a sample. Press Space at the bay to switch the circuit.</li>
    <li>Drag the photometer carriage to move along the rail. Drag away from the equipment to orbit, and press R to reset the view.</li>
    <li>At the Lamp Comparison Bench, start both lamps and save matched readings to the notebook. The Endurance Bay has a timed breaker and a Lucalox fault exercise.</li>
    <li>Turn the manifold wheel and swivel the work light at the assembly bench. Aim the floodlight in the yard or fire alumina at the off-site research bench.</li>
  </ul>
}

export function HidBuildChoices({ onStart, onResume }: { onStart: (lamp: HidLamp) => void; onResume?: () => void }) {
  return <div className="grid gap-2 sm:grid-cols-2">
    {(Object.keys(HID_LAMPS) as HidLamp[]).map((lamp) => <button key={lamp} type="button" className={`${MAP_BUTTON} grid gap-0.5 p-3`} onClick={() => onStart(lamp)}>
      <span className="font-serif text-lg">Build {HID_LAMPS[lamp].name}</span>
      <span>{HID_LAMPS[lamp].type} · {HID_LAMPS[lamp].tube}</span>
    </button>)}
    {onResume && <button type="button" className={`${MAP_BUTTON} sm:col-span-2`} onClick={onResume}>Resume current lamp job</button>}
  </div>
}

function RunStatus({ run }: { run: HidRun }) {
  const output = Math.round(hidOutput(run) * 100)
  return <>
    <div className="mt-2 flex items-baseline justify-between gap-3 text-xs text-[#f2daba]">
      <span role="status" className="font-semibold">{hidStage(run)}</span>
      <span className="tabular-nums">{output}% relative output</span>
    </div>
    <progress aria-label="Simulated relative light output" value={output} max={100} className="mt-1 block h-1.5 w-full appearance-none overflow-hidden rounded-full bg-[#4c513f] [&::-moz-progress-bar]:bg-[#efbc68] [&::-webkit-progress-bar]:bg-[#4c513f] [&::-webkit-progress-value]:bg-[#efbc68]" />
    {run.power && !run.arc && <p className={NOTE}>The starter is waiting for the hot tube to cool. About {Math.ceil(restrikeWait(run))} s to restart.</p>}
  </>
}

function Spectrum({ run }: { run: HidRun }) {
  const scale = useId()
  const [wavelength, setWavelength] = useState(589)
  const intensity = hidSpectrum(run, wavelength)
  const x = wavelength - 400
  const y = 42 - intensity * 41
  const points = Array.from({ length: 151 }, (_, i) => `${i * 2},${(42 - hidSpectrum(run, 400 + i * 2) * 41).toFixed(1)}`)
  return <figure className="mt-2">
    <figcaption className="mb-0.5 text-[11px] text-[#e2d1b4]">Simulated emission spectrum</figcaption>
    <svg role="img" aria-label={run.lamp === 'hps' ? 'Illustrative sodium band with a central dip as the lamp warms' : 'Illustrative mercury and metal-halide emission lines'} viewBox="0 0 300 49" preserveAspectRatio="none" className="h-14 w-full rounded bg-[#141c1d]">
      <defs>
        <linearGradient id={scale}>
          {['#7657c1', '#537ed8', '#4da794', '#93b663', '#e0ba57', '#cf7146', '#a84944'].map((color, index) =>
            <stop key={color} offset={index / 6} stopColor={color} />)}
        </linearGradient>
      </defs>
      <path d="M0 14H300 M0 28H300 M50 0V42 M100 0V42 M150 0V42 M200 0V42 M250 0V42" stroke="#6d7a68" strokeOpacity=".25" />
      <rect y="44" width="300" height="5" fill={`url(#${scale})`} />
      <polyline points={points.join(' ')} stroke={run.lamp === 'hps' ? '#ffc26c' : '#d1dfff'} strokeWidth="1.8" fill="none" />
      <path d={`M${x} 0V49`} stroke="#fff1d5" strokeOpacity=".74" />
      <circle cx={x} cy={y} r="2.7" fill="#fff6e2" />
    </svg>
    <div className="flex justify-between text-[10px] text-[#e2d1b4]"><span>400 nm</span><span>550 nm</span><span>700 nm</span></div>
    <label className="mt-2 block text-xs font-semibold">
      <span className="flex justify-between gap-2"><span>Wavelength probe</span><span className="tabular-nums text-[#ffd398]">{wavelength} nm · {Math.round(intensity * 100)}%</span></span>
      <input type="range" className={RANGE_INPUT} min={400} max={700} value={wavelength} onChange={(event) => setWavelength(event.currentTarget.valueAsNumber)}
        aria-label="Wavelength probe" aria-valuetext={wavelength + ' nanometers'} />
    </label>
    <p className="text-[11px] leading-relaxed text-[#e2d1b4]">{run.lamp === 'hps'
      ? 'Probe either side of 589 nm as Lucalox warms to see the sodium band broaden and dip at the center.'
      : 'Compare the blue line near 436 nm and green near 546 nm as the mercury discharge warms.'}</p>
  </figure>
}

function DetectorDistance({ distance, move }: { distance: number; move: (value: number) => void }) {
  return <label className="block text-xs font-semibold">
    <span className="flex justify-between gap-2"><span>Detector distance</span><span className="tabular-nums text-[#ffd398]">{distance.toFixed(2)} m</span></span>
    <input type="range" className={RANGE_INPUT} min={HID_DETECTOR.min} max={HID_DETECTOR.max} step={HID_DETECTOR.step} value={distance}
      aria-label="Detector distance" aria-valuetext={distance.toFixed(2) + ' meters'} onChange={(event) => move(event.currentTarget.valueAsNumber)} />
  </label>
}

function ComparisonPanel({ bench, openNotebook }: { bench: HidLabControls['comparison']; openNotebook: () => void }) {
  const { pair, distance, drawer } = bench
  return <>
    <h2 className="font-serif text-xl">Compare the lamps</h2>
    <p className={NOTE}>Start both lamps together. Each lane lights the same color samples and uses the same detector distance.</p>
    <div className="mt-2 grid grid-cols-2 gap-2">
      {(['mh', 'hps'] as const).map((id) => {
        const run = pair[id]
        const light = hidTargetLight(run)
        const reading = hidIlluminance(run, distance).toFixed(2) + '×'
        return <div key={id} className="rounded-md border border-[#a78e64]/45 bg-[#181e1a] p-2.5">
          <p className="flex flex-wrap items-baseline justify-between gap-x-2 text-sm font-semibold">
            <span>{HID_LAMPS[id].name}</span><output aria-label={HID_LAMPS[id].name + ' relative illuminance'} className="tabular-nums text-[#ffd398]">{reading}</output>
          </p>
          <p className="mt-0.5 text-[11px] text-[#dbc8ab]">{hidStage(run)}</p>
          <div className="mt-2 flex gap-1.5" aria-label={HID_LAMPS[id].name + ' color samples'}>
            {HID_TARGETS.map(({ name, reflectance }) => {
              const level = reflectance.map((value, i) => Math.round((value * light[i]) ** (1 / 2.2) * 255))
              return <span key={name} role="img" title={name} aria-label={name + ' sample'} className="h-3.5 min-w-0 flex-1 rounded-sm border border-white/25" style={{ backgroundColor: `rgb(${level.join(' ')})` }} />
            })}
          </div>
        </div>
      })}
    </div>
    {pair.mh.heat > 0.7 && pair.hps.heat > 0.7 && <p className="mt-1.5 text-[11px] leading-relaxed text-[#e2d1b4]">The blue sample receives less blue light from Lucalox in this model.</p>}
    <div className="mt-2"><DetectorDistance distance={distance} move={bench.onDistance} /></div>
    <div className="mt-1 flex flex-wrap gap-1.5">
      <button type="button" className={BUTTON} onClick={bench.onPower}><Power className="size-4" aria-hidden="true" />{pair.mh.power ? 'Switch both off' : 'Start both lamps'}</button>
      {!pair.mh.power && (pair.mh.heat > 0 || pair.hps.heat > 0) && <button type="button" className={BUTTON} onClick={bench.onReset}>Fit cooled samples</button>}
      <button type="button" className={BUTTON} disabled={!pair.mh.arc || !pair.hps.arc} onClick={bench.onRecord}>Save both readings</button>
      <button type="button" className={BUTTON} onClick={openNotebook}><BookOpen className="size-4" aria-hidden="true" /> Bench notebook</button>
    </div>
    {bench.saved && <p className={NOTE} role="status">{bench.saved}</p>}
    <p className="mt-2 text-[11px] text-[#e2d1b4]">Warm-up is accelerated. Readings are relative to each lamp’s steady output at 1 m.</p>
    <div className="mt-2 flex flex-wrap gap-1.5 border-t border-[#a78e64]/40 pt-2" aria-label="Specimen drawers" role="group">
      <button type="button" className={BUTTON} aria-pressed={drawer === 'quartz'} onClick={() => bench.onDrawer('quartz')}>Quartz drawer</button>
      <button type="button" className={BUTTON} aria-pressed={drawer === 'alumina'} onClick={() => bench.onDrawer('alumina')}>Alumina drawer</button>
    </div>
    {drawer && <p className={NOTE}>{drawer === 'quartz' ? 'Clear quartz tubing for the Multi-Vapor arc tube.' : 'Translucent alumina tubing for the Lucalox arc tube.'}</p>}
  </>
}

export function HidNotebook({ entries }: { entries: HidReading[] }) {
  if (!entries.length) return <p className="text-sm">Start both lamps at the comparison bench, move the detectors, and save a pair of readings.</p>
  return <ol className="space-y-2">
    {entries.map((entry, index) => <li key={entry.at + ':' + index} className="rounded-lg border border-[#d6c8ac] bg-[#f8edd8] p-3 text-sm">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4">
        <p className="font-semibold">{entry.distance.toFixed(2)} m <span className="font-normal text-[#65523d]">· {entry.elapsed.toFixed(1)} s into the simulated run</span></p>
        <time className="text-xs text-[#65523d]" dateTime={new Date(entry.at).toISOString()}>{new Date(entry.at).toLocaleString()}</time>
      </div>
      <dl className="mt-2 grid grid-cols-2 gap-2 tabular-nums">
        <div><dt className="text-xs">Multi-Vapor</dt><dd className="font-semibold">{entry.mh.toFixed(3)}×</dd></div>
        <div><dt className="text-xs">Lucalox</dt><dd className="font-semibold">{entry.hps.toFixed(3)}×</dd></div>
      </dl>
    </li>)}
  </ol>
}

function FaultPanel({ fault, controls }: { fault: HidFault; controls: HidLabControls['diagnostic'] }) {
  const solved = fault.diagnosis === 'starter'
  const result = HID_CAUSES.find(({ id }) => id === fault.diagnosis)
  return <>
    <h2 className="font-serif text-xl">Lucalox no-start exercise</h2>
    <p className={NOTE}>This cold lamp has a fault. Close the test circuit, then check the supply and starter.</p>
    <div className="mt-2 flex flex-wrap gap-1.5">
      <button type="button" className={BUTTON} onClick={controls.onPower}><Power className="size-4" aria-hidden="true" />{fault.run.power ? 'Open fault circuit' : 'Close fault circuit'}</button>
      <button type="button" className={BUTTON} onClick={controls.onLeave}>Back to hot restrike</button>
    </div>
    {!solved && <>
      <ul className="mt-2 space-y-1.5">
        {HID_CHECKS.map(({ id, action, result: observation }) => <li key={id} className="flex items-start gap-2 text-xs">
          <button type="button" className={`${BUTTON} shrink-0`} disabled={!fault.run.power} onClick={() => controls.onCheck(id)}>{action}</button>
          {fault.checks.includes(id) && <span className="self-center leading-relaxed text-[#f1dcc1]">{observation}</span>}
        </li>)}
      </ul>
      {fault.checks.length === HID_CHECKS.length && <fieldset className="mt-2 border-t border-[#a78e64]/40 pt-2">
        <legend className="text-xs font-semibold text-[#f2daba]">What kept the lamp dark?</legend>
        <div className="mt-1 flex flex-wrap gap-1.5">
          {HID_CAUSES.map(({ id, label }) => <button className={BUTTON} type="button" key={id} disabled={!fault.run.power} onClick={() => controls.onDiagnose(id)}>{label}</button>)}
        </div>
      </fieldset>}
    </>}
    {result && <p className={NOTE} role="status">{result.result}</p>}
    {solved && <RunStatus run={fault.run} />}
  </>
}

export function HidStationPanel({ focus, run, selected, cutaway, sintered, backlight, firing, instrument, distance, outage, aim, lab, openNotebook,
  onLamp, onPower, onInterrupt, onCancelTrial, onPart, onCutaway, onSinter, onBacklight, onFire, onInstrument, onDetector, onOutage, onAim,
  onRecords, onVisit, onBuild }: {
  focus: HidFocus; run: HidRun; selected?: HidPart; cutaway: boolean; sintered: boolean
  backlight: boolean; firing: boolean; instrument: HidInstrument; distance: number; outage: (typeof HID_OUTAGES)[number]; aim: number
  lab: HidLabControls; openNotebook: () => void
  onLamp: (lamp: HidLamp) => void; onPower: () => void; onInterrupt: () => void; onCancelTrial: () => void; onPart: (part: HidPart) => void
  onCutaway: () => void; onSinter: (sintered: boolean) => void; onBacklight: () => void; onFire: () => void
  onInstrument: (instrument: HidInstrument) => void; onDetector: (distance: number) => void; onOutage: (outage: (typeof HID_OUTAGES)[number]) => void
  onAim: (aim: number) => void; onRecords: (chronology?: boolean) => void; onVisit: (id: HidFocus) => void; onBuild: () => void
}) {
  const [reference, setReference] = useState<{ lamp: HidLamp; distance: number; light: number }>()
  const parts = HID_PARTS[run.lamp]
  const part = selected && parts[selected]
  const lamp = HID_LAMPS[run.lamp]
  const light = hidIlluminance(run, distance)
  const timerActive = run.trial?.restart === null
  return <section aria-label={HID_FOCUSES[focus].name + ' controls'} className={PANEL}>
    {focus === 'test' && <>
      <div className="flex flex-wrap items-center justify-between gap-1.5">
        <h2 className="font-serif text-xl">{lamp.name}</h2>
        <span className="text-xs text-[#f3cc91]">{lamp.type} · Simulated test</span>
      </div>
      <div className="mt-2 flex flex-wrap gap-1.5" role="group" aria-label="Lamp and circuit">
        <button type="button" className={BUTTON} aria-pressed={run.lamp === 'mh'} disabled={run.power || timerActive} onClick={() => onLamp('mh')}>Multi-Vapor</button>
        <button type="button" className={BUTTON} aria-pressed={run.lamp === 'hps'} disabled={run.power || timerActive} onClick={() => onLamp('hps')}>Lucalox</button>
        <button type="button" className={BUTTON} disabled={timerActive} onClick={onPower}><Power className="size-3.5" aria-hidden="true" />{run.power ? 'Switch off' : 'Energize lamp'}</button>
      </div>
      <RunStatus run={run} />
      <div className="mt-3 flex flex-wrap gap-1.5 border-t border-[#a78e64]/40 pt-2" role="group" aria-label="Test bay instruments">
        {(Object.keys(INSTRUMENTS) as HidInstrument[]).map((id) => <button key={id} type="button" className={BUTTON}
          aria-pressed={instrument === id} onClick={() => onInstrument(id)}>{INSTRUMENTS[id]}</button>)}
      </div>
      {instrument === 'photometer' && <div className="mt-3">
        <DetectorDistance distance={distance} move={onDetector} />
        <div className="flex items-center justify-between gap-2">
          <p className="text-xs text-[#e2d1b4]"><span className="block text-[11px]">Relative illuminance</span>
            <output aria-label="Relative illuminance" className="font-mono text-base text-[#ffd398]">{light.toFixed(2)}×</output>
          </p>
          <button type="button" className={BUTTON} disabled={!run.arc} onClick={() => setReference({ lamp: run.lamp, distance, light })}>Record reading</button>
        </div>
        {!reference && <p className="mt-1 text-[11px] leading-relaxed text-[#e2d1b4]">Drag the carriage or use the slider. Double the distance to test how light falls off.</p>}
        {reference && <p role="status" className="mt-1 text-xs text-[#f3cc91]">Recorded {HID_LAMPS[reference.lamp].name} at {reference.distance.toFixed(2)} m · {reference.light.toFixed(2)}×</p>}
      </div>}
      {instrument === 'spectrum' && <Spectrum run={run} />}
      {instrument === 'parts' && <>
        <div className="mt-2 flex flex-wrap gap-1.5" role="group" aria-label="Inspect lamp components">
          <button type="button" className={BUTTON} aria-pressed={cutaway} onClick={onCutaway}>Cutaway</button>
          {(Object.keys(parts) as HidPart[]).map((id) => <button key={id} type="button" className={BUTTON} aria-pressed={selected === id} onClick={() => onPart(id)}>{HID_PART_LABELS[id]}</button>)}
        </div>
        {part && <div className="border-t border-[#a78e64]/40 mt-2 pt-1">
          <p className={NOTE}>{part[0]}</p>
          <SourceLinks ids={part.slice(1)} dark />
        </div>}
      </>}
      <button type="button" className={`${BUTTON} mt-2`} onClick={() => onVisit('compare')}>Walk to the comparison bench <ArrowRight className="size-4" aria-hidden="true" /></button>
    </>}
    {focus === 'compare' && <ComparisonPanel bench={lab.comparison} openNotebook={openNotebook} />}
    {focus === 'endurance' && (lab.diagnostic.fault ? <FaultPanel fault={lab.diagnostic.fault} controls={lab.diagnostic} /> : <>
      <h2 className="font-serif text-xl">Hot restrike test</h2>
      <p className={NOTE}>Set how long the breaker stays open. Compare how long the hot lamp takes to relight after power returns.</p>
      <RunStatus run={run} />
      <div className="mt-2 flex flex-wrap items-center gap-1.5" role="group" aria-label="Outage duration">
        <span className="mr-1 text-xs">Breaker open</span>
        {HID_OUTAGES.map((seconds) => <button key={seconds} type="button" className={BUTTON} aria-pressed={outage === seconds}
          disabled={timerActive} onClick={() => onOutage(seconds)}>{seconds} s</button>)}
      </div>
      <div className="mt-2 flex flex-wrap gap-1.5">
        {timerActive
          ? <button type="button" className={BUTTON} onClick={onCancelTrial}>Cancel timed outage</button>
          : <>
            <button type="button" className={BUTTON} onClick={onPower}>{run.power ? 'Open circuit' : 'Close circuit'}</button>
            <button type="button" className={BUTTON} disabled={!run.arc} onClick={onInterrupt}>Interrupt and restart</button>
          </>}
      </div>
      {run.trial && !run.power && timerActive && <p className={NOTE}>Power returns in {Math.max(0, run.trial.outage - run.trial.elapsed).toFixed(1)} s.</p>}
      {run.trial && run.trial.restart !== null && <p role="status" className={NOTE}>After a {run.trial.outage} s outage, the arc returned {run.trial.restart < 0.05
        ? 'as soon as power was restored.' : run.trial.restart.toFixed(1) + ' s after power was restored.'}</p>}
      <button type="button" className={`${BUTTON} mt-2`} onClick={lab.diagnostic.onBegin}>Start fault exercise</button>
    </>)}
    {focus === 'research' && <>
      <p className="text-xs font-semibold text-[#f3cc91]">Off-site exhibit · Niskayuna, NY</p>
      <h2 className="mt-1 font-serif text-xl">Translucent alumina</h2>
      <p className={NOTE}>{sintered ? 'Sintered alumina lets the backlight show through the ceramic. Lucalox used the material for its arc tube.' : 'The pressed sample scatters the backlight. Watch the stripes behind each sample.'}</p>
      <div className="mt-2 flex flex-wrap gap-1.5">
        <button type="button" className={BUTTON} aria-pressed={!sintered} disabled={firing} onClick={() => onSinter(false)}>Pressed sample</button>
        <button type="button" className={BUTTON} aria-pressed={sintered} disabled={firing} onClick={() => onSinter(true)}>Sintered sample</button>
        <button type="button" className={BUTTON} aria-pressed={backlight} onClick={onBacklight}>Backlight</button>
        <button type="button" className={BUTTON} disabled={firing || sintered} onClick={onFire}>{firing ? 'Firing sample…' : 'Fire pressed sample'}</button>
      </div>
      {firing && <p role="status" className={NOTE}>The furnace is sintering the alumina in this accelerated demonstration.</p>}
      <SourceLinks ids={['patent-us3026210a']} dark />
    </>}
    {focus === 'yard' && <>
      <h2 className="font-serif text-xl">{lamp.name} floodlight</h2>
      <p className={NOTE}>Aim the beam across the quadrangle. Its color and output follow the test circuit.</p>
      <RunStatus run={run} />
      <label className="mt-3 block text-xs font-semibold">
        <span className="flex justify-between gap-2"><span>Floodlight aim</span><span className="tabular-nums text-[#ffd398]">{aim > 0 ? '+' : ''}{aim}°</span></span>
        <input type="range" className={RANGE_INPUT} min={-28} max={28} value={aim} onChange={(event) => onAim(event.currentTarget.valueAsNumber)}
          aria-label="Floodlight aim" aria-valuetext={aim + ' degrees'} />
      </label>
      <button type="button" className={`${BUTTON} mt-1`} onClick={() => onVisit('test')}>Walk to the test bay <ArrowRight className="size-4" aria-hidden="true" /></button>
    </>}
    {focus === 'assembly' && <>
      <h2 className="font-serif text-xl">Assemble an arc lamp</h2>
      <p className={NOTE}>Turn the manifold wheel to exhaust the demonstration line. Close it to hold pressure, or vent the line to start again.</p>
      <label className="mt-2 block text-xs font-semibold">
        <span className="flex justify-between gap-2"><span>Manifold valve</span><span className="tabular-nums text-[#ffd398]">{Math.round(lab.assembly.manifold.opening * 100)}% open</span></span>
        <input type="range" className={RANGE_INPUT} min={0} max={100} step={5} value={Math.round(lab.assembly.manifold.opening * 100)}
          aria-label="Manifold valve" aria-valuetext={Math.round(lab.assembly.manifold.opening * 100) + ' percent open'}
          onChange={(event) => lab.assembly.onValve(event.currentTarget.valueAsNumber / 100)} />
      </label>
      <div className="flex items-center justify-between gap-2 text-xs text-[#e2d1b4]">
        <p>Simulated pressure <output aria-label="Relative manifold pressure" className="font-mono text-sm text-[#ffd398]">{Math.round(lab.assembly.manifold.pressure * 100)}%</output></p>
        <button type="button" className={BUTTON} onClick={lab.assembly.onVent}>Vent manifold</button>
      </div>
      <label className="mt-2 block border-t border-[#a78e64]/40 pt-2 text-xs font-semibold">
        <span className="flex justify-between gap-2"><span>Work light aim</span><span className="tabular-nums text-[#ffd398]">{lab.assembly.workLamp.aim}°</span></span>
        <input type="range" className={RANGE_INPUT} min={-HID_TASK_SWIVEL} max={HID_TASK_SWIVEL} value={lab.assembly.workLamp.aim}
          aria-label="Work light aim" aria-valuetext={lab.assembly.workLamp.aim + ' degrees'} onChange={(event) => lab.assembly.onAim(event.currentTarget.valueAsNumber)} />
      </label>
      <div className="mt-1 flex flex-wrap gap-1.5">
        <button type="button" className={BUTTON} aria-pressed={lab.assembly.workLamp.on} onClick={lab.assembly.onLight}>Work light</button>
        <button type="button" className={BUTTON} onClick={onBuild}>Choose a lamp job</button>
      </div>
    </>}
    {(focus === 'institute' || focus === 'exhibit') && <>
      <h2 className="font-serif text-xl">{focus === 'institute' ? 'From laboratory to market' : '1962–1965 public debut'}</h2>
      <p className={NOTE}>{focus === 'institute' ? 'Follow the early material research, patents, announcements and catalog entry in the Campus Records.' : HID_TOUR[3].text}</p>
      <button type="button" className={`${BUTTON} mt-3`} onClick={() => onRecords(true)}><BookOpen className="size-4" aria-hidden="true" /> Read the HID chronology</button>
    </>}
  </section>
}

export function HidTourCard({ index, step, close }: { index: number; step: (direction: -1 | 1) => void; close: () => void }) {
  const stop = HID_TOUR[index]
  return <section className={PANEL} aria-label="Nela Park guided tour">
    <div className="flex items-start justify-between gap-2">
      <div>
        <p className="text-xs font-semibold text-[#f3cc91]">Tour stop {index + 1} of {HID_TOUR.length}</p>
        <h2 className="mt-1 font-serif text-xl" aria-live="polite">{stop.title}</h2>
      </div>
      <button type="button" className={BUTTON} onClick={close} aria-label="Close guided tour"><X className="size-4" /></button>
    </div>
    <p className={NOTE}>{stop.text}</p>
    <SourceLinks ids={stop.sourceRefs} dark />
    <div className="mt-3 flex justify-between gap-2">
      <button type="button" className={BUTTON} disabled={index === 0} onClick={() => step(-1)}><ArrowLeft className="size-4" aria-hidden="true" /> Previous</button>
      <button type="button" className={BUTTON} onClick={() => step(1)}>{index === HID_TOUR.length - 1 ? 'Finish tour' : 'Next stop'} <ArrowRight className="size-4" aria-hidden="true" /></button>
    </div>
  </section>
}
