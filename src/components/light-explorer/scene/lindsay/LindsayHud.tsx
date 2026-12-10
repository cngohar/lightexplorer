import Image from 'next/image'
import { useState, type Dispatch, type ReactNode } from 'react'
import { ArrowLeft, ArrowRight, BookOpen, Check, DoorOpen, HelpCircle, Map as MapIcon, Moon, Sun, Trophy, X } from 'lucide-react'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog'
import { BURNERS, RAIL_STOPS, type Burner } from '@/data/lindsay-era'
import { useExplorer } from '@/lib/explorer-store'
import { INSPECTIONS, type Inspection } from './LindsayBattery'
import { WorkControls } from '../campus/ThirdPersonVisitor'
import type { VisitorWork } from '../campus/visitor-work'
import { LindsayRecords } from './LindsayRecords'
import { AREAS, ENTRY, STATIONS, VISIT_ORDER, onSurveySheet, type Area, type Destination, type StationId } from './lindsay-layout'
import { BRANCHES } from './lindsay-note'
import { lindsayObjective, trialReport } from './lindsay-objectives'
import { canSwitch, canTry, circuit, HOLD_SECONDS, lightAtPage, type LindsayAction, type LindsayRun, type Observations, type Trial } from './lindsay-simulation'
import styles from './LindsayStudy.module.css'

type Operate = Dispatch<LindsayAction>
type ViewProps = { view: Inspection; inspect: (value: Inspection) => void }
const TRIALS: Record<Trial, string> = { draft: 'Bellows gust', mist: 'Water mist', 'glass-card': 'Card at glass', 'candle-card': 'Card at candle' }

function Choice({ children, selected, onClick, disabled }: { children: ReactNode; selected: boolean; onClick: () => void; disabled?: boolean }) {
  return <button type="button" aria-pressed={selected} disabled={disabled} onClick={onClick} className={styles.choice}>{children}</button>
}
function Field({ label, children }: { label: string; children: ReactNode }) {
  return <fieldset className={styles.field}><legend>{label}</legend><div className={styles.choices}>{children}</div></fieldset>
}
function Act({ children, onClick, disabled }: { children: ReactNode; onClick: () => void; disabled?: boolean }) {
  return <button type="button" className={styles.act} onClick={onClick} disabled={disabled}>{children}</button>
}
function Inspect({ view, inspect }: ViewProps) {
  return <Field label="Inspect apparatus">{INSPECTIONS.map((mode) => <Choice key={mode} selected={view === mode} onClick={() => inspect(mode)}>{mode}</Choice>)}</Field>
}
function Meter({ entries }: { entries: [string, string][] }) {
  return <dl className={styles.meter} aria-label="Simulated readings">{entries.map(([name, value]) => <div key={name}><dt>{name}</dt><dd>{value}</dd></div>)}</dl>
}
function BatteryPanel({ run, operate, view, inspect }: { run: LindsayRun; operate: Operate } & ViewProps) {
  const c = circuit(run)
  return <>
    <p><b>Documented · 1847 letter.</b> Each plate was one inch square.</p>
    <p><b>Reconstructed assumption.</b> Six copper–zinc pairs in a single fluid.</p>
    <p className={styles.note}>Fit the plates, then select the jug or Charge cells to pour electrolyte into the chest.</p>
    <div className={styles.actions}>
      <Act disabled={run.plates} onClick={() => operate({ type: 'plates' })}>{run.plates ? 'Plate pairs fitted' : 'Fit plate pairs'}</Act>
      <Act disabled={!run.plates || run.charged} onClick={() => operate({ type: 'charge' })}>{run.charged ? 'Cells charged' : run.fill > 0 ? 'Resume charging · ' + Math.floor(run.fill * 100) + '%' : 'Charge cells'}</Act>
    </div>
    <Field label="Battery links">{(['series', 'parallel'] as const).map((link) => <Choice key={link} disabled={!run.charged}
      selected={run.link === link} onClick={() => operate({ type: 'link', link })}>{link === 'series' ? 'Series' : 'Parallel'}</Choice>)}</Field>
    <Meter entries={[['Terminal voltage', c.volts.toFixed(2) + ' V'], ['Total current', c.amps.toFixed(2) + ' A'], ['Polarization', Math.round(run.polarization * 100) + '%']]} />
    <Act disabled={!run.charged} onClick={() => operate({ type: 'refresh' })}>Agitate electrolyte</Act>
    <Inspect view={view} inspect={inspect} />
  </>
}
function BurnerPanel({ run, operate, view, inspect }: { run: LindsayRun; operate: Operate } & ViewProps) {
  const light = lightAtPage(run)
  const failure = run.burner === 'copper' ? 'The copper melted.' : 'The sliver oxidized through.'
  return <>
    <p><b>Archival gap.</b> Lindsay left the emitter material and tube seal undescribed.</p>
    <Field label="Reconstructed hypothesis">{(Object.keys(BURNERS) as Burner[]).map((burner) =>
      <Choice key={burner} selected={run.burner === burner} onClick={() => operate({ type: 'mount', burner })}>{BURNERS[burner].name}</Choice>)}</Field>
    {run.burner && <p className={styles.note}>{BURNERS[run.burner].evidence}. {run.remaining <= 0 ? failure + ' Fit a fresh specimen to repeat.' : 'Fitting a specimen opens the contact.'}</p>}
    <Field label="Enclosure">
      <Choice selected={!run.glass} onClick={() => operate({ type: 'enclose', glass: false })}>Open air</Choice>
      <Choice selected={run.glass} onClick={() => operate({ type: 'enclose', glass: true })}>Glass tube</Choice>
    </Field>
    <Act disabled={!canSwitch(run)} onClick={() => operate({ type: 'switch' })}>{run.closed ? 'Open contact' : 'Close contact'}</Act>
    <Meter entries={[['Temperature', Math.round(run.kelvin) + ' K'], ['Flux per light', light.lumens.toFixed(1) + ' lm'], ['Specimen left', Math.round(run.remaining * 100) + '%']]} />
    <Field label="Wind, water & flax">{(Object.keys(TRIALS) as Trial[]).map((trial) =>
      <button key={trial} type="button" className={styles.choice} disabled={!canTry(run, trial)} onClick={() => operate({ type: 'trial', trial })}>
        {run.observedTrial[trial] !== undefined && <Check size={12} aria-hidden="true" />}{TRIALS[trial]}</button>)}</Field>
    <p className={styles.note} aria-live="polite">{run.trial ? 'Simulated · ' + trialReport(run.trial, !!run.observedTrial[run.trial]) : 'Light the specimen to try wind or water. Lower the tube for the flax-paper test.'}</p>
    {!run.candle && <Act onClick={() => operate({ type: 'relight' })}>Relight candle</Act>}
    <Inspect view={view} inspect={inspect} />
    {(view === 'Cutaway' || view === 'X-Ray') && <p className={styles.note}>Gold arrows trace conventional current. {run.glass ? 'Ochre traces represent residual gas near the hot wire.' : 'Blue traces represent warm air rising past the wire.'}</p>}
  </>
}
type PageView = { pageClose: boolean; setPageClose: (value: boolean) => void }
function RailPanel({ run, operate, pageClose, setPageClose }: { run: LindsayRun; operate: Operate } & PageView) {
  const light = lightAtPage(run), stop = RAIL_STOPS.find((s) => s.inches === run.inches)!
  return <>
    <Meter entries={[['At the page', light.lux.toFixed(2) + ' lx'], ['Foot-candles', light.footCandles.toFixed(2) + ' fc'], ['Per branch', circuit(run).branchA.toFixed(2) + ' A']]} />
    <div className={styles.reading} aria-live="polite">
      <BookOpen size={19} aria-hidden="true" />
      <span><strong>{light.readable ? (run.inches <= 8 ? 'Letter legible' : 'Book legible') : 'Page too dim'}</strong>
        <small>{run.inches === 18 && run.steadySeconds >= HOLD_SECONDS ? '18-inch reading recorded' :
          run.closed && !light.readable && run.inches === 18 ? 'Try series links or refresh the electrolyte.' : 'Simulated · 1 lux reading threshold'}</small></span>
      <Choice selected={pageClose} onClick={() => setPageClose(!pageClose)}>Inspect page</Choice>
    </div>
    {pageClose && run.inches <= 8 && light.readable && <details className={styles.letter}>
      <summary>Read on in Lindsay’s letter</summary>
      <blockquote>“...it will be used in lighthouses and for telegraphs.”</blockquote>
      <p>Lindsay signed the letter in Dundee on 28 October 1835. J. J. Fahie reprinted it in 1899.</p>
      <a href="/lindsay/thistle-fahie-page-20.webp" target="_blank" rel="noreferrer">See the printed passage on page 20</a>
    </details>}
    {run.inches === 18 && <progress aria-label="Steady 18-inch reading" max={HOLD_SECONDS} value={run.steadySeconds} />}
    <label className={styles.slider}>
      <span>Slide the page or tap the brass scale</span>
      <input type="range" min={0} max={RAIL_STOPS.length - 1} value={RAIL_STOPS.indexOf(stop)} aria-valuetext={stop.label}
        onChange={(e) => operate({ type: 'distance', inches: RAIL_STOPS[Number(e.target.value)].inches })} />
    </label>
    <Field label="Page distance">{RAIL_STOPS.map((s) => <Choice key={s.inches} selected={s.inches === run.inches}
      onClick={() => operate({ type: 'distance', inches: s.inches })}>{s.label}</Choice>)}</Field>
    <p className={styles.note}>{stop.evidence} · {stop.inches === 36 ? 'Far comparison beyond the reported distances.' : stop.task + ' distance in Lindsay’s October letter.'}</p>
    <Field label="Split-light tap">{BRANCHES.map((branches) => <Choice key={branches} selected={run.branches === branches}
      onClick={() => operate({ type: 'branches', branches })}>{branches} {branches === 1 ? 'light' : 'lights'}</Choice>)}</Field>
    <Field label="Portable chest at the rail">
      <Act disabled={!run.charged} onClick={() => operate({ type: 'refresh' })}>Agitate electrolyte</Act>
      <Act disabled={!canSwitch(run)} onClick={() => operate({ type: 'switch' })}>{run.closed ? 'Open contact' : 'Close contact'}</Act>
    </Field>
  </>
}
function LedgerPanel({ run, saved, save, open }: { run: LindsayRun; saved: Observations; save: () => void; open: () => void }) {
  const readings = { ...saved, ...run.observations }
  const hasNew = BRANCHES.some((n) => run.observations[n] && run.observations[n] !== saved[n])
  return <>
    <p>Compare your reading with the July press notice, Lindsay’s October letter and his later account of the battery.</p>
    <Act onClick={open}>Read archival records <BookOpen size={15} aria-hidden="true" /></Act>
    <h3 className={styles.rule}>Simulated readings at 18 inches</h3>
    {!Object.keys(readings).length ? <p className={styles.note}>Hold a legible page at 18 inches for three seconds to enter a measurement.</p> :
      <ul className={styles.notes}>{BRANCHES.map((n) => {
        const r = readings[n]
        return r && <li key={n}><strong>{n} {n === 1 ? 'light' : 'lights'} · {r.lux.toFixed(2)} lx</strong><br />{BURNERS[r.burner].name} · {r.glass ? 'glass tube' : 'open air'} · {Math.round(r.kelvin)} K</li>
      })}</ul>}
    <Act disabled={!hasNew} onClick={save}>{hasNew || !Object.keys(saved).length ? 'Save ledger note' : 'Ledger note saved'}</Act>
  </>
}

function HallPlan({ choose }: { choose: (id: Destination) => void }) {
  const pin = (id: Destination, label: string, number: string, at: { x: number; z: number }) => {
    const p = onSurveySheet(at)
    return <button key={id} className={styles.mapPin} aria-label={label} title={label} onClick={() => choose(id)}
      style={{ left: (100 * p.x / 864) + '%', top: (100 * p.y / 816) + '%' }}>{number}</button>
  }
  return <>
    <figure className={styles.survey}>
      <div className={styles.sheet}>
        <Image unoptimized loading="eager" src="/lindsay/thistle-hall-os-1857-58.webp" alt="The 1857–58 survey shows the undivided assembly hall, four openings in the cross-wall and stair banks behind it." width={864} height={816} />
        {pin('entrance', 'Walk to the entrance', '↧', ENTRY)}
        {VISIT_ORDER.map(s => pin(s.id, 'Walk to station ' + s.number + ', ' + s.label, String(s.number), s.at))}
        <span className={styles.scale}>5 m</span>
      </div>
      <figcaption>Ordnance Survey, Dundee, 1857–58, 1:500. The four numbered markers locate the present exhibit. Map reproduced with the permission of the National Library of Scotland. <a href="https://mapseries-tilesets.s3.amazonaws.com/towns/dundee1857/openlayers.html" target="_blank" rel="noreferrer">Original survey</a></figcaption>
    </figure>
    <ol className={styles.itinerary}>{VISIT_ORDER.map(s => <li key={s.id}><button onClick={() => choose(s.id)}><b>{s.number} · {s.label}</b><span>{s.task}</span></button></li>)}</ol>
    <p className={styles.planNote}>Lindsay demonstrated here in 1836 and 1837. The survey supplies the floor plan. The street entrance and five-bay elevation follow the listed building. The walk uses one level and sectioned walls because the original roof, storey heights and stair connections are unverified.</p>
  </>
}
export function LindsayHud({ work, area, near, travelling, visitedHall, cancel, station, go, leave, run, operate, saved, save, view, inspect, pageClose, setPageClose, openGuide }: {
  work: VisitorWork
  area: Area; near: StationId | null; travelling: Destination | 'floor' | null; visitedHall: boolean; cancel: () => void
  station: StationId | null; go: (id: Destination) => void; leave: () => void; run: LindsayRun; operate: Operate
  saved: Observations; save: () => void; openGuide: () => void
} & ViewProps & PageView) {
  const [dialog, setDialog] = useState<'map' | 'records' | 'help' | null>(null)
  const night = useExplorer(s => s.nightMode)
  const quality = useExplorer(s => s.quality)
  const objective = lindsayObjective(run, Object.keys(saved).length > 0)
  const atStreet = area === 'street', outside = atStreet && !travelling
  const active = station ? STATIONS[station] : null
  const next = active ? VISIT_ORDER[active.number] : null
  const chooseOnPlan = (id: Destination) => { setDialog(null); requestAnimationFrame(() => go(id)) }
  const travelName = travelling === 'street' ? 'Union Street' : travelling === 'entrance' ? 'the entrance' :
    travelling && travelling !== 'floor' ? 'Station ' + STATIONS[travelling].number + ' · ' + STATIONS[travelling].label : null
  return <div className={styles.hud}>
    <header className={styles.header}>
      <div className={styles.titleBlock}>
        <button type="button" className={styles.back} aria-label="Return to timeline" title="Return to timeline" onClick={() => useExplorer.getState().returnToGateway()}><ArrowLeft size={19} /></button>
        <div><p>DUNDEE <span>·</span> 1836–37</p><h1>Lindsay’s constant light</h1></div>
      </div>
      <div className={styles.tools}>
        <button type="button" aria-label="Hall plan" title="Hall plan" onClick={() => setDialog('map')}><MapIcon /></button>
        <button type="button" aria-label="Night mode" aria-pressed={night} title="Night mode" onClick={() => useExplorer.getState().toggleNight()}>{night ? <Moon /> : <Sun />}</button>
        <button type="button" aria-label="Achievement cabinet" title="Achievement cabinet" onClick={() => useExplorer.getState().setAchievementsOpen(true)}><Trophy /></button>
        <button type="button" aria-label="Walking controls" title="Walking controls" onClick={() => setDialog('help')}><HelpCircle /></button>
      </div>
    </header>
    {!active && <section className={styles.arrival} aria-label="Visitor location">
      <p>{outside ? 'Union Street · Dundee' : 'Thistle Hall · visitor walk'}</p>
      <h2 aria-live="polite">{outside ? visitedHall ? 'Back on Union Street' : 'Thistle Hall' : AREAS[area]}</h2>
      {travelling ? <><div className={styles.direction} role="status">{travelName ? 'Walking to ' + travelName : 'Walking'}</div>
        <button onClick={cancel}>Stop walking</button></> : outside ? <>
        <div className={styles.direction}>Enter the hall where Lindsay exhibited his electric light. Four stations revisit the 1835 model.</div>
        <button onClick={() => go('entrance')}>Walk through the entrance <ArrowRight size={16} /></button>
      </> : near ? <button onClick={() => go(near)}>Work at station {STATIONS[near].number} · {STATIONS[near].label} <ArrowRight size={16} /></button> :
        <button onClick={() => go(objective.station)}>Station {STATIONS[objective.station].number} · {objective.text} <ArrowRight size={16} /></button>}
      {!travelling && <small>{atStreet ? 'Walk with the arrow keys or tap the paving. Drag to look.' : 'Choose a numbered stop to follow a walking route.'}</small>}
    </section>}
    {station && active && <section key={station} className={styles.panel} aria-label={active.title}>
      <div className={styles.panelTitle}><div><p>Station {active.number} of 4 · {active.place}</p><h2>{active.title}</h2></div>
        <button type="button" onClick={leave} aria-label="Step back from the table" title="Step back from the table"><X size={17} /></button>
      </div>
      <div className={styles.panelBody}>
        <WorkControls work={work}>
        {station === 'battery' && <BatteryPanel {...{ run, operate, view, inspect }} />}
        {station === 'burner' && <BurnerPanel {...{ run, operate, view, inspect }} />}
        {station === 'rail' && <RailPanel {...{ run, operate, pageClose, setPageClose }} />}
        </WorkControls>
        {station === 'ledger' && <LedgerPanel {...{ run, saved, save }} open={() => setDialog('records')} />}
        <button className={styles.continue} onClick={() => go(next?.id ?? 'street')}>{next ? 'Walk to ' + next.number + ' · ' + next.label : 'Walk back to Union Street'} <ArrowRight size={15} /></button>
      </div>
    </section>}
    <nav className={styles.nav} aria-label="Visitor route">
      {VISIT_ORDER.map(s => <button type="button" key={s.id} aria-label={'Station ' + s.number + ', ' + s.label} aria-pressed={station === s.id} onClick={() => go(s.id)}>
        <b>{s.number}</b><span>{s.label}</span></button>)}
      <button type="button" aria-label="Walk to Union Street" title="Walk to Union Street" onClick={() => go('street')}><DoorOpen size={16} /><span>Street</span></button>
    </nav>
    <Dialog open={!!dialog} onOpenChange={open => { if (!open) setDialog(null) }}>
      <DialogContent className="max-h-[85dvh] overflow-y-auto bg-[#f5edda] text-[#352d22] sm:max-w-2xl">
        <DialogTitle className="pr-7 font-serif text-2xl">{dialog === 'records' ? 'The Dundee Advertiser ledger' : dialog === 'map' ? 'Thistle Hall · survey plan' : 'Walking controls'}</DialogTitle>
        <DialogDescription>{dialog === 'map' ? 'Select a numbered station to walk there.' : dialog === 'records' ? 'Newspaper notices, letters and the evidence behind this exhibit.' : 'Walk with W, A, S and D. The arrow keys move and turn. Press E beside a station to inspect it.'}</DialogDescription>
        {dialog === 'map' ? <HallPlan choose={chooseOnPlan} /> : dialog === 'records' ? <LindsayRecords /> : <div className={styles.help}>
          <p>Drag to turn the camera around the visitor. Tap paving or floorboards to walk. The numbered stops guide you through the same doorways. Escape steps away from a table or stops a walk.</p>
          <Field label="Rendering quality">{(['auto', 'low', 'medium', 'high'] as const).map(q =>
            <Choice key={q} selected={quality === q} onClick={() => useExplorer.getState().setQuality(q)}>{q}</Choice>)}</Field>
          <Act onClick={() => { setDialog(null); openGuide() }}>Open text guide</Act>
        </div>}
      </DialogContent>
    </Dialog>
  </div>
}
