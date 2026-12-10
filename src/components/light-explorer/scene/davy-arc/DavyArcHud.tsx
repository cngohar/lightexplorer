import type { Dispatch, RefObject } from 'react'
import { BookOpen, Check, Compass, Focus, MapPin } from 'lucide-react'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog'
import { ARC_EVIDENCE, ARC_INTERPRETATION, ARC_PRESETS, ARC_SOURCES, BANK_IDS, type Atmosphere } from '@/data/davy-arc-era'
import { SOURCE_MAP } from '@/data/sources'
import type { WalkInput } from '../davy/DavyNavigation'
import { WalkingDirections } from '../davy/DavyObjective'
import type { StationId } from '../davy/davy-layout'
import type { Landmark } from '../davy/davy-route'
import styles from '../davy/DavyCampus.module.css'
import { BATTERY_VIEWS, type BatteryView } from './DavyArcBattery'
import { ARC_ROUTES, ARC_STATIONS } from './davy-arc-layout'
import type { ArcObjective } from './davy-arc-objectives'
import { bankReady, arcReadings, GAP_STEP, MAX_GAP_IN, type ArcAction, type ArcObservations, type ArcReading, type ArcRun } from './davy-arc-simulation'
import arcStyles from './DavyArc.module.css'
import { WorkControls } from '../campus/ThirdPersonVisitor'
import type { VisitorWork } from '../campus/visitor-work'
import { ChargePanel } from '../voltaic/ChargePanel'
import { canPour } from '../voltaic/battery-charge'

type Operate = Dispatch<ArcAction>
const MODES = Object.keys(ARC_PRESETS) as Atmosphere[]

export function ArcDirections({ objective, room, input, waypoint, finished }: {
  objective: ArcObjective; room: string; input: RefObject<WalkInput>; waypoint: RefObject<Landmark | null>; finished: boolean
}) {
  return <aside className={styles.objective} aria-label="Chapter objective">
    <div className={styles.location}><MapPin size={11} />{room}</div>
    <div role="status" aria-atomic="true">
      <span className={styles.objectiveLabel}>{finished ? <Check size={13} /> : <Compass size={13} />}{finished ? 'Visit complete' : 'Current objective'}</span>
      <h2>{objective.title}</h2><p>{objective.detail}</p>
    </div>
    {objective.target && <WalkingDirections target={objective.target} input={input} waypoint={waypoint} routes={ARC_ROUTES} />}
  </aside>
}
function BankPanel({ run, operate, view, setView }: { run: ArcRun; operate: Operate; view: BatteryView; setView: (v: BatteryView) => void }) {
  return <>
    <ChargePanel run={run} design="porcelain" prepare={operate} lift={bank => operate({ type:'lift', bank })} />
    <fieldset><legend>Charge the banks</legend><div className={styles.boxControls}>{BANK_IDS.map((bank) => {
      const pouring = run.pouring === bank
      return <button key={bank} disabled={!canPour(run,'porcelain',bank)} aria-pressed={pouring} aria-label={(pouring ? 'Pause bank ' : 'Fill bank ') + bank}
        onClick={() => operate({ type: 'pour', bank })}>Bank {bank}<small>{Math.round(run.levels[bank] * 100)}%</small>
        <i style={{ width: run.levels[bank] * 100 + '%' }} /></button>
    })}</div></fieldset>
    <fieldset><legend>Copper links · {run.links.length} of 4 closed</legend><div className={styles.boxControls}>{BANK_IDS.map((bank) =>
      <button key={bank} disabled={run.levels[bank] < 1 || !run.installed.includes(bank)} aria-pressed={run.links.includes(bank)}
        aria-label={(run.links.includes(bank) ? 'Open link ' : 'Close link ') + bank}
        onClick={() => operate({ type: 'link', bank })}>{bank} · {run.links.includes(bank) ? 'closed' : 'open'}</button>)}</div></fieldset>
    <fieldset><legend>Inspect the battery</legend><div className={styles.choices}>{BATTERY_VIEWS.map((v) =>
      <button key={v} aria-pressed={v === view} onClick={() => setView(v)}>{v}</button>)}</div></fieldset>
    <p className={styles.note}>{view === 'Assembly' ? '200 instruments · 2,000 double plates.' : view === 'Cutaway'
      ? 'The cutaway exposes ten pairs and their reconstructed glass partitions in each porcelain trough.'
      : 'The copper slips lift with the plates. Each single plate has 32 in² of metal surface, each pair 64 in², and the full bank 128,000 in².'}</p>
  </>
}

function Meters({ reading }: { reading: ArcReading }) {
  const { gapIn, amps, volts, plasmaK, tipK, lumens, wear } = reading
  return <dl className={arcStyles.meters}>{[
    ['Gap', (gapIn * 25.4).toFixed(1) + ' mm'], ['Current', amps.toFixed(1) + ' A'], ['Arc drop', volts.toFixed(1) + ' V'],
    ['Resistance', amps ? (volts / amps).toFixed(2) + ' Ω' : 'Open'], ['Plasma', plasmaK ? Math.round(plasmaK) + ' K' : '—'],
    ['Tips', Math.round(tipK) + ' K'], ['Light', Math.round(lumens) + ' lm'], ['Charcoal wear', (100 * wear).toFixed(1) + '%'],
  ].map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
}

type TraceControl = { trace: boolean; setTrace: (enabled: boolean) => void }
function BenchPanel({ run, operate, trace, setTrace }: { run: ArcRun; operate: Operate } & TraceControl) {
  const reading = arcReadings(run)
  const status = run.phase === 'arc' ? 'Continuous ascending arc' : run.phase === 'contact' ? 'Contact spark · points touching'
    : run.phase === 'blown' ? 'Arc extinguished · touch the points to strike again' : run.phase === 'spent' ? 'Charcoal consumed · fit fresh points'
    : run.closed ? 'Contact closed · points apart' : bankReady(run) ? 'Main contact open' : 'Battery incomplete · charge and link all four banks'
  return <>
    <fieldset><legend>Atmosphere{run.mode === 'receiver' ? ' · ¼ in Hg' : ''}</legend><div className={styles.choices}>{MODES.map((mode) =>
      <button key={mode} aria-pressed={run.mode === mode} onClick={() => operate({ type: 'mode', mode })}>{ARC_PRESETS[mode].label}</button>)}</div></fieldset>
    <div className={styles.actions}>
      <button disabled={run.closed || (run.fitted && !run.wear)} onClick={() => operate({ type: 'fit' })}>{run.fitted ? 'Replace charcoal points' : 'Fit charcoal points'}</button>
      <button disabled={!run.closed && (!bankReady(run) || !run.fitted || run.wear >= 1)} aria-pressed={run.closed}
        onClick={() => operate({ type: 'contact' })}>{run.closed ? 'Open main contact' : 'Close main contact'}</button>
    </div>
    <fieldset className={arcStyles.gap}><legend>Gap screw · {run.gapIn.toFixed(2)} in</legend>
      <input type="range" aria-label="Charcoal gap in inches" aria-valuetext={run.gapIn.toFixed(2) + ' inches'} min={0} max={MAX_GAP_IN} step={GAP_STEP}
        value={Math.round(run.gapIn / GAP_STEP) * GAP_STEP} disabled={!run.fitted} onChange={(e) => operate({ type: 'gap', inches: e.currentTarget.valueAsNumber })} />
      <div className={styles.choices}>
        <button disabled={!run.fitted} onClick={() => operate({ type: 'gap', inches: 0 })}>Touch points</button>
        <button disabled={!run.fitted || run.gapIn === 0} aria-label="Narrow gap by a quarter inch" onClick={() => operate({ type: 'step', direction: -1 })}>− ¼ in</button>
        <button disabled={!run.fitted || run.gapIn >= MAX_GAP_IN} aria-label="Widen gap by a quarter inch" onClick={() => operate({ type: 'step', direction: 1 })}>+ ¼ in</button>
        <button disabled={run.recessionIn <= 0} onClick={() => operate({ type: 'feed' })}>Feed points</button>
      </div>
    </fieldset>
    <p role="status" className={styles.benchStatus}>{status}</p>
    <div className={styles.readoutHeading}><span className={styles.specimenName}>Simulated readings</span>
      <button disabled={run.phase !== 'arc' || run.probeFused} onClick={() => operate({ type: 'probe' })}>{run.probeFused ? 'Platinum probe fused' : 'Insert platinum probe'}</button>
    </div>
    <Meters reading={reading} />
    <div className={styles.choices}><button aria-pressed={trace} onClick={() => setTrace(!trace)}>Trace current</button></div>
    {trace && <p className={styles.note}>Gold arrows show conventional current in the leads and posts when the points conduct.</p>}
    {run.mode === 'receiver' && run.probeFused && <details className={arcStyles.discovery}>
      <summary>Examine the globule on the pump plate</summary>
      <p>“…some platina wire attached to it, fused with brilliant scintillations, and fell in large globules upon the plate of the pump.”</p>
      <a href={SOURCE_MAP['davy-elements-86'].url} target="_blank" rel="noreferrer">Humphry Davy, Elements of Chemical Philosophy (1812), p. 86</a>
    </details>}
  </>
}

export function ArcStationPanel({ work, station, run, operate, view, inspect, face, openArchive, trace, setTrace }: TraceControl & {
  work: VisitorWork; station: StationId | null; run: ArcRun; operate: Operate; view: BatteryView; inspect: (v: BatteryView) => void; face: () => void; openArchive: () => void
}) {
  const place = ARC_STATIONS.find((s) => s.id === station)
  if (!place) return null
  return <section className={styles.card} aria-label={place.label}>
    <div className={styles.stationHeading}><h2>{place.label}</h2><button onClick={face} aria-label={'Face ' + place.label.toLowerCase()}><Focus size={15} /></button></div>
    <WorkControls work={work}>
    {station === 'laboratory' && <BankPanel run={run} operate={operate} view={view} setView={inspect} />}
    {station === 'stage' && <BenchPanel {...{ run, operate, trace, setTrace }} />}
    </WorkControls>
    {station === 'folio' && <><p>Compare your measured span with the two pages Davy published in 1812.</p>
      <button className={styles.primary} onClick={openArchive}><BookOpen size={15} /> Open arc folio</button></>}
  </section>
}

export function ArcFolio({ observations, saved, onSave, close }: {
  observations: ArcObservations; saved: ArcObservations; onSave: () => void; close: () => void
}) {
  const readings = { ...saved, ...observations }
  const changed = MODES.some((mode) => observations[mode] && saved[mode] !== observations[mode])
  return <Dialog open onOpenChange={(v) => { if (!v) close() }}><DialogContent className={styles.dialog}>
    <DialogTitle>Carbon-arc observation folio</DialogTitle><DialogDescription>Principal reading room · Royal Institution</DialogDescription>
    <section><h3>Your sustained discharges</h3>
      {MODES.map((mode) => { const sample = readings[mode]
        return <div key={mode}><p><strong>{ARC_PRESETS[mode].label}</strong> · {sample ? sample.gapIn.toFixed(2) + ' in observed' : 'No observation yet'}</p>
          {sample && <Meters reading={sample} />}</div>
      })}
      <p className={styles.note}>The folio takes a simulated reading after one second at the documented span. Davy reported at least four inches in air and six or seven inches in the receiver.</p>
      <button className={styles.primary} disabled={!readings.air || !changed} onClick={onSave}>{!changed && saved.air ? 'Arc observation saved' : 'Save arc observation'}</button>
    </section>
    {ARC_EVIDENCE.map((entry) => <section key={entry.title}><p className={styles.eyebrow}>{entry.label}</p><h3>{entry.title}</h3><p>{entry.text}</p>
      <div className={styles.choices}>{entry.sources.map((id) => <a key={id} href={SOURCE_MAP[id].url} target="_blank" rel="noreferrer" aria-label={SOURCE_MAP[id].title}>Source {ARC_SOURCES.indexOf(id) + 1}</a>)}</div>
    </section>)}
    <section><h3>From arc light to the enclosed filament</h3><p>{ARC_INTERPRETATION}</p></section>
    <details><summary>Sources and facsimiles</summary><ol className={styles.sources}>{ARC_SOURCES.map((id) => { const source = SOURCE_MAP[id]
      return <li key={id}><a href={source.url} target="_blank" rel="noreferrer">{source.title}</a><p>{source.notes}</p></li>
    })}</ol></details>
  </DialogContent></Dialog>
}
