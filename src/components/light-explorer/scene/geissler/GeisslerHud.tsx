import { useState } from 'react'
import { ArrowLeft, ArrowRight, BookOpen, DoorOpen, Eclipse, Trophy, X } from 'lucide-react'
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog'
import { CELL_COUNTS, GAS_IDS, GASES, GEISSLER_WORKSHOP_PLAQUE, PRESSURE } from '@/data/geissler-era'
import { useExplorer } from '@/lib/explorer-store'
import { WorkControls } from '../campus/ThirdPersonVisitor'
import type { VisitorWork } from '../campus/visitor-work'
import styles from '../campus/WorkshopHud.module.css'
import { GeisslerRecords } from './GeisslerRecords'
import { isBench, type Stop, type StopId, type Venue } from './geissler-layout'
import { canLogField, canLogSpectrum, complete, optics, PUMP_STEPS, REGIMES, STEADY_SECONDS, type Action, type Inspection, type Trial } from './geissler-simulation'

type Operate = (action: Action) => void
type Props = {
  venue: Venue; focus: Stop | null; moving: string | null; area: string; work: VisitorWork
  run: Trial; operate: Operate; inspection: Inspection; inspect: (v: Inspection) => void
  closed: boolean; shutters: () => void; go: (id: StopId) => void; leave: () => void
  transfer: () => void; guide: () => void
}
function Choices<T extends string | number>({ label, values, selected, choose, names, disabled }: {
  label: string; values: readonly T[]; selected: T; choose: (v: T) => void; names?: Partial<Record<T, string>>; disabled?: boolean
}) {
  return <fieldset disabled={disabled}><legend>{label}</legend><div className={styles.choices}>
    {values.map(v => <button key={v} aria-pressed={selected === v} onClick={() => choose(v)}>{names?.[v] ?? v}</button>)}
  </div></fieldset>
}
const pressure = (p: number) => p.toFixed(p < 10 ? 2 : 0)
function Readings({ run }: { run: Trial }) {
  return <dl className={styles.meters}>
    <div><dt>Simulated pressure</dt><dd>{pressure(run.mmHg)} <small>mmHg</small></dd></div>
    <div><dt>Tube fill</dt><dd>{GASES[run.gas].symbol}</dd></div>
  </dl>
}
function Glass({ run, operate, inspection, inspect, go }: Pick<Props, 'run' | 'operate' | 'inspection' | 'inspect' | 'go'>) {
  return <>
    <p className={styles.note}><strong>Documented (secondary)</strong> · In 1857 Geissler showed a roughly 40 cm tube with platinum fused through the glass.</p>
    <Choices label="Tube" values={['plain', 'capillary'] as const} names={{ plain: 'Plain glass', capillary: 'Plücker capillary' }}
      selected={run.geometry} choose={geometry => operate({ type: 'geometry', geometry })} disabled={run.sealed} />
    <Choices label="Lead through glass" values={['platinum', 'base-metal'] as const} names={{ platinum: 'Fused platinum', 'base-metal': 'Base-metal test' }}
      selected={run.lead} choose={lead => operate({ type: 'lead', lead })} disabled={run.sealed} />
    <Choices label="Inspect the seal" values={['Assembly', 'Cutaway', 'X-Ray'] as const} selected={inspection} choose={inspect} />
    <p className={styles.note}>{run.lead === 'platinum' ? 'Simulated · The platinum seal holds a vacuum. Choose the narrow capillary for a prism reading.' : 'Simulated · The base-metal lead cracks the glass as it cools. Air enters through the fracture.'}</p>
    {run.sealed && <button onClick={() => operate({ type: 'new-tube' })}>Prepare another tube</button>}
    <button className={styles.primary} onClick={() => go('pump')}>Go to the mercury pump <ArrowRight size={15} /></button>
  </>
}
function Pump({ run, operate, transfer, go }: Pick<Props, 'run' | 'operate' | 'transfer' | 'go'>) {
  const ready = run.pump === 'exhaust', filling = !run.sealed && ready && run.lead === 'platinum' && run.mmHg < 1
  return <>
    <Readings run={run} />
    <p className={styles.note}><strong>Curatorial / Modern Estimate</strong> · The model starts at {PRESSURE.air} mmHg and approaches {PRESSURE.floor} mmHg. A striated trial needs 0.40 to just below 1.00 mmHg.</p>
    {run.sealed ? <>
      <p className={styles.note}>The tube is sealed for the cabinet.</p>
      <button className={styles.primary} onClick={transfer}>Take tube to the cabinet <DoorOpen size={15} /></button>
      <button onClick={() => operate({ type: 'new-tube' })}>Prepare another tube</button>
    </> : <>
      <div className={styles.hold}>
        <span>{run.cycles} complete {run.cycles === 1 ? 'cycle' : 'cycles'}</span><span>Step {Object.keys(PUMP_STEPS).indexOf(run.pump) + 1} of 4</span>
      </div>
      <button className={styles.primary} onClick={() => operate({ type: 'pump', step: run.pump })}>{PUMP_STEPS[run.pump]}</button>
      {run.lead === 'base-metal' && <button onClick={() => go('glass')}>Return to repair the cracked seal</button>}
      <Choices label="Gas manifold" values={GAS_IDS} selected={run.gas} names={{ air: 'Air', hydrogen: 'H₂', nitrogen: 'N₂', co2: 'CO₂', mercury: 'Hg' }}
        choose={gas => operate({ type: 'fill', gas })} disabled={!filling} />
      <p className={styles.note}>{filling
        ? 'Simulated · Seal at this pressure, or admit a measured gas fill to at least 0.75 mmHg.'
        : 'Finish a pump cycle below one Torr to admit a measured fill.'}</p>
      <button onClick={() => operate({ type: 'seal' })} disabled={!ready}>Seal off the tube</button>
    </>}
  </>
}
function Spectrum({ run }: { run: Trial }) {
  const gas = GASES[run.gas], visible = optics(run).glow && run.geometry === 'capillary'
  return <figure className="my-3">
    <div className="relative h-10 overflow-hidden rounded-sm border border-[#69615e] bg-[#1c2029]" role="img"
      aria-label={visible ? gas.name + ' spectrum. ' + gas.description : 'The prism field is dark'}>
      {visible && gas.spectrum.map(([nm, width, color]) => <span key={nm} className="absolute inset-y-1" style={{
        left: (nm - 400) / 3 + '%', width: width / 3 + '%', minWidth: 1,
        background: gas.wavelengths ? color : 'linear-gradient(90deg, transparent, ' + color + ')',
      }} />)}
    </div>
    <figcaption className="mt-1 text-xs leading-relaxed">{visible
      ? gas.wavelengths ? 'Curatorial / Modern Physics · ' + gas.wavelengths : 'Simulated bands · ' + gas.description
      : run.geometry !== 'capillary' ? 'Fit a narrow-waist tube at the glass bench to resolve a spectrum.' : 'The prism needs a glowing capillary.'}</figcaption>
  </figure>
}
function CabinetBench({ id, run, operate, go }: { id: 'coil' | 'spectra' } & Pick<Props, 'run' | 'operate' | 'go'>) {
  const { mode } = optics(run)
  return <>
    <Readings run={run} />
    <p className={styles.note} aria-live="polite"><strong>Simulated · {REGIMES[mode]}</strong>{mode === 'spark' && (run.sealed && run.lead === 'platinum' ? '. The pressure is too high for a continuous glow.' : '. Air entered through the open or cracked seal.')}</p>
    {id === 'coil' && <>
      <Choices label="Primary cells" values={['Bunsen', 'Grove'] as const} selected={run.battery} disabled={run.powered} choose={battery => operate({ type: 'battery', battery })} />
      <Choices label="Cells in series" values={CELL_COUNTS} selected={run.cells} disabled={run.powered} choose={cells => operate({ type: 'cells', cells })} />
    </>}
    <div className={styles.choices}>
      <button className={styles.primary} onClick={() => operate({ type: 'power' })}>{run.powered ? 'Open primary circuit' : 'Close primary circuit'}</button>
      <button aria-pressed={run.reversed} onClick={() => operate({ type: 'reverse' })}>Reverse commutator</button>
    </div>
    {id === 'coil' ? <>
      <div className={styles.hold}><span>Steady sub-one-Torr glow</span><span>{run.notebook.glow ? 'Recorded' : run.held.toFixed(1) + ' / ' + STEADY_SECONDS + ' s'}</span>
        <progress aria-label="Continuous striated glow" max={STEADY_SECONDS} value={run.notebook.glow ? STEADY_SECONDS : run.held} /></div>
      <p className={styles.note}>Simulated · Six cells gradually deposit platinum on the glass at the negative end.</p>
      <button onClick={() => go('spectra')}>Inspect the prism and magnet <ArrowRight size={15} /></button>
    </> : <>
      <Spectrum run={run} />
      <button disabled={!canLogSpectrum(run)} onClick={() => operate({ type: 'spectrum' })}>
        {run.notebook.spectra.some(r => r.gas === run.gas) ? 'Spectrum recorded' : 'Record ' + GASES[run.gas].name.toLowerCase() + ' spectrum'}</button>
      <Choices label="Horseshoe electromagnet" values={['off', 'north', 'south'] as const} selected={run.magnet}
        names={{ off: 'Off', north: 'North', south: 'South' }} choose={pole => operate({ type: 'magnet', pole })} />
      <p className={styles.note}>Documented (primary) · The positive light bends across the field. The negative light follows a magnetic curve. Reverse the poles to compare them.</p>
      <button disabled={!canLogField(run)} onClick={() => operate({ type: 'field-note' })}>{run.notebook.magnetic ? 'Magnetic trial recorded' : 'Record magnetic deflection'}</button>
    </>}
  </>
}
function Notebook({ run }: { run: Trial }) {
  const { glow, spectra, magnetic } = run.notebook
  return <section aria-label="Recorded Bonn observations" className="space-y-2 py-2 text-sm">
    <p className="font-semibold">{complete(run.notebook) ? 'Bonn discharge study complete' : 'Simulated · Observations'}</p>
    <p>Striated glow · {glow ? GASES[glow.gas].symbol + ' at ' + pressure(glow.mmHg) + ' mmHg' : 'Hold the glow below one Torr for three seconds.'}</p>
    <p>Capillary spectra · {spectra.length} distinct {spectra.length === 1 ? 'fill' : 'fills'} recorded{spectra.length < 2 && ' (two required)'}</p>
    {spectra.length > 0 && <ul className="list-disc pl-5">{spectra.map(r => <li key={r.gas}>{GASES[r.gas].name} · {pressure(r.mmHg)} mmHg · {r.cells} cells</li>)}</ul>}
    <p>Magnetic deflection · {magnetic ? magnetic.pole + ' pole, ' + GASES[magnetic.gas].symbol : 'Bring a pole beside a glowing tube and record the deflection.'}</p>
  </section>
}
export function GeisslerHud(props: Props) {
  const { venue, focus, area, moving, go, leave, transfer, guide, run, work, closed, shutters } = props
  const [dialog, setDialog] = useState<'ledger' | 'help' | null>(null)
  const cabinet = venue.id === 'bonn-cabinet', station = focus && isBench(focus.id) ? focus.id : null
  const other = cabinet ? 'Geissler’s workshop' : 'Plücker’s cabinet'
  return <div className={styles.hud}>
    <header className={styles.header}>
      <div className={styles.identity}><button aria-label="Return to timeline" onClick={() => useExplorer.getState().returnToGateway()}><ArrowLeft size={18} /></button>
        <div><p>Bonn · {cabinet ? '1858–59' : '1855–58'}</p><h1>{venue.name}</h1></div></div>
      <div className={styles.tools}>
        {cabinet && <button aria-label={closed ? 'Open wooden shutters' : 'Close wooden shutters'} title={closed ? 'Open wooden shutters' : 'Close wooden shutters'} aria-pressed={closed} onClick={shutters}><Eclipse /></button>}
        <button aria-label="Walking controls" title="Walking controls" onClick={() => setDialog('help')}><BookOpen /></button>
        <button aria-label="Achievement cabinet" title="Achievement cabinet" onClick={() => useExplorer.getState().setAchievementsOpen(true)}><Trophy /></button>
      </div>
    </header>
    {station ? <aside className={styles.panel} aria-label={focus!.name}>
      <div className={styles.panelHead}><div><p>{venue.inside}</p><h2>{focus!.name}</h2></div><button onClick={leave} aria-label="Leave station"><X size={17} /></button></div>
      <WorkControls work={work}>
        {station === 'glass' && <Glass {...props} />}
        {station === 'pump' && <Pump {...props} />}
        {(station === 'coil' || station === 'spectra') && <CabinetBench id={station} {...props} />}
        {station === 'ledger' && <><Notebook run={run} /><button onClick={() => setDialog('ledger')}>Open Bonn evidence ledger</button></>}
      </WorkControls>
    </aside> : <section className={styles.arrival} aria-label="Visitor location">
      <p>{area}</p><h2>{moving ? 'Walking to ' + moving : cabinet ? 'Light in a magnetic field' : 'A tube that holds a vacuum'}</h2>
      {!moving && <><p>{cabinet ? 'Documented (primary) · Plücker used an induction coil, a prism and a magnet to examine the light in Geissler’s tubes.' : 'Documented (secondary) · ' + GEISSLER_WORKSHOP_PLAQUE}</p>
        <p className={styles.provenance}>Reconstructed assumption · {cabinet ? 'The cabinet fittings and palace threshold.' : 'The workshop frontage, furnace and bench positions.'}</p></>}
      <button className={styles.primary} onClick={moving ? leave : () => go(cabinet ? 'coil' : 'glass')}>
        {moving ? 'Stop walking' : cabinet ? 'Visit the induction coil' : 'Visit the glass bench'} <ArrowRight size={15} /></button>
    </section>}
    <footer className={styles.footer}>
      <nav aria-label="Walking destinations">{venue.stops.filter(s => s.id !== 'portal').map(s =>
        <button key={s.id} aria-current={focus?.id === s.id ? 'location' : undefined} onClick={() => go(s.id)}>{s.name}</button>)}</nav>
      <button className={styles.transfer} onClick={transfer}><DoorOpen size={16} />Visit {other}</button>
    </footer>
    <Dialog open={dialog !== null} onOpenChange={open => { if (!open) setDialog(null) }}>
      <DialogContent className="max-h-[85dvh] overflow-y-auto bg-[#f5efdf] text-[#302f27] sm:max-w-2xl" aria-describedby={undefined}>
        <DialogTitle className="pr-6 font-serif text-2xl">{dialog === 'ledger' ? 'Bonn research and evidence ledger' : 'Walking controls'}</DialogTitle>
        {dialog === 'ledger' ? <GeisslerRecords /> : <div className="space-y-3 text-sm">
          <p>Walk with WASD or the arrow keys. Drag to look, or tap the floor or a destination to walk there. Press E near a station to inspect it and Escape to step away.</p>
          <p>Use the street sign or the venue button to carry your tube to the other site. Your completed observations are saved in this browser.</p>
          <button className="underline" onClick={() => { setDialog(null); guide() }}>Open text guide</button>
        </div>}
      </DialogContent>
    </Dialog>
  </div>
}
