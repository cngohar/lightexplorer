import { useState } from 'react'
import { ArrowLeft, ArrowRight, BookOpen, CircleHelp, X } from 'lucide-react'
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog'
import { COTTON_CLAIMS as claims, OCTOBER_RECORD as record } from '@/data/cotton-thread-era'
import { useExplorer } from '@/lib/explorer-store'
import { WorkControls } from '../campus/ThirdPersonVisitor'
import type { VisitorWork } from '../campus/visitor-work'
import styles from '../campus/WorkshopHud.module.css'
import { Note } from '../regulator/RegulatorRecords'
import css from '../regulator/RegulatorHud.module.css'
import { CottonLedger, CottonLog } from './CottonRecords'
import { CottonTrace } from './CottonTrace'
import { STOPS, isStation, type Station, type Stop, type StopId } from './cotton-layout'
import { MODEL, SPECIMENS, liveRun, notebookTime, postJitter, replayStage, resistance, type Specimen, type Speed } from './cotton-model'
import { TRIALS, baked, replaying, studyReducer, type Action, type Study } from './cotton-study'

type BenchProps = { study: Study; operate: (action: Action) => void }
type Choice = [label: string, action: Action]
function Actions({ study, operate, choices }: BenchProps & { choices: Choice[] }) {
  return <div className={styles.choices}>{choices.map(([label, action]) =>
    <button key={label} disabled={studyReducer(study, action) === study} onClick={() => operate(action)}>{label}</button>)}</div>
}
const copperSteps: Choice[] = [
  ['Cut two copper leads', { type: 'cutLeads' }], ['Form clockwise loops', { type: 'loop', winding: 'CW' }],
  ['Form counterclockwise loops', { type: 'loop', winding: 'CCW' }], ['Fit nuts and lock-nuts', { type: 'lock' }],
  ['Solder the connections', { type: 'solder' }], ['Test under vibration', { type: 'shake' }],
]
function WireControls(props: BenchProps) {
  const { post, checked, mount } = props.study
  return <><Note claim={claims.hookup} /><h3>External copper leads</h3>
    <p className={css.readout}>{!post.cut ? 'On spool' : (post.end === 'loop' ? post.winding + ' loops' : 'Straight ends') + ' · ' +
      ({ thumb: 'Thumb-screws', locked: 'Lock-nuts fitted', soldered: 'Soldered' })[post.fastener]}
      {checked ? ' · Vibration check passed' : ''}</p>
    <Actions {...props} choices={copperSteps} />
    {post.cut && !checked && postJitter(post, 0) > 0 && <p className={css.note}>Simulated · A slipping post adds {MODEL.slipMin}–{MODEL.slipMax} Ω of jitter.</p>}
    <h3>Internal platinum wires</h3><Note claim={claims.thread} />
    <p className={css.readout}>{{ spool: 'Thread on spool', cut: 'Straight thread cut', platinumA: 'First end fastened', mounted: 'Both ends fastened' }[mount]}</p>
    <Actions {...props} choices={[[ 'Cut No. 24 thread', { type: 'cutThread' } ], ['Fasten platinum A', { type: 'platinumA' }], ['Fasten platinum B', { type: 'platinumB' }]]} />
    <details><summary>Binding posts and thread number</summary><Note claim={claims.posts} /><Note claim={claims.threadNumber} /></details>
  </>
}
function BakeControls(props: BenchProps) {
  const { study: s } = props, done = baked(s)
  const hold = record.schedule[s.bakeStage], replay = s.replay
  return <><h3>Cotton · 22 October</h3><Note claim={claims.chamber} /><Note claim={claims.cottonSchedule} />
    <p className={css.readout}>{done ? 'Straight thread carbonized' : s.holdLeft > 0 ? 'Simulated hold · ' + s.holdLeft.toFixed(1) + ' s' :
      s.chamberClosed ? 'Next heat · ' + hold : 'Chamber open'}</p>
    <Actions {...props} choices={!s.chamberClosed ? [['Close chamber around mounted thread', { type: 'closeChamber' }]] :
      done ? [] : [[hold === 'Full flame' ? 'Apply full flame' : 'Hold at ' + hold, { type: 'heat' }]]} />
    <h3>Closed glass tube · 21 October</h3>
    <p className={css.note}>Inspect the straight-carbon oil release to complete the comparison. Each replay uses its own specimen.</p>
    <Actions {...props} choices={(Object.entries(SPECIMENS) as [Specimen, typeof SPECIMENS[Specimen]][]).map(([specimen, item]) =>
      [item.name, { type: 'replay', specimen }])} />
    {replay && <div aria-live="polite">{replaying(s) ? <p className={css.readout}>Simulated · Heating {replay.specimen === 'staged'
      ? record.schedule[replayStage(replay.elapsed)] : 'over the flame'}…</p> : <Note claim={SPECIMENS[replay.specimen].evidence} />}</div>}
    {replay?.specimen === 'oil' && <Note claim={claims.oilSpeed} />}
  </>
}
const globeLabels: Record<Study['globe'], string> = {
  empty: 'Globe on rack', seated: 'Thread seated', open: 'Neck fused · exhaust open', roughing: 'Geissler roughing',
  roughed: 'Ready for warming', sprengel: 'Warming · mercury falling', exhausted: 'High vacuum', sealed: 'Tip sealed',
}
function PumpControls(props: BenchProps) {
  const { study: s } = props
  return <><Note claim={claims.pump} /><dl className={styles.meters}>
    <div><dt>Simulated pressure</dt><dd>{s.torr < 1 ? s.torr.toFixed(3) : s.torr.toFixed(1)} <small>Torr</small></dd></div>
    <div><dt>Globe</dt><dd><small>{globeLabels[s.globe]}</small></dd></div></dl>
    <Actions {...props} choices={[['Seat carbonized thread in globe', { type: 'seat' }], ['Fuse the stem neck', { type: 'fuse' }],
      ['Start Geissler roughing', { type: 'rough' }], ['Warm globe and start Sprengel pump', { type: 'warm' }], ['Tip off the exhaust', { type: 'seal' }]]} />
    <p className={css.note}>Simulated · Rough to {MODEL.roughTorr} Torr, then warm the globe and pump below {MODEL.highTorr} Torr before tip-off.</p>
    {(s.globe === 'sealed' || s.run.phase === 'oxidized') && <Actions {...props} choices={[['Fit a replacement globe', { type: 'newGlobe' }]]} />}
  </>
}
function BatteryControls({ study: s, operate }: BenchProps) {
  const [trace, setTrace] = useState(false)
  const live = liveRun(s.run), reference = s.cells === record.comparisonCells
  const boost = s.run.boostAt !== null
  return <><Note claim={claims.run} /><p className={css.readout}>{s.cells} carbon cells{boost ? ' + extra cells' : ''} · {s.connected ? 'Leads connected' : 'Circuit disconnected'}</p>
    <div role="group" aria-label="Battery taps" className={styles.choices}>{([9, 18] as const).map(cells =>
      <button key={cells} aria-pressed={s.cells === cells} disabled={cells !== s.cells && studyReducer(s, { type: 'tap', cells }) === s}
        onClick={() => operate({ type: 'tap', cells })}>{cells}-cell {cells === 9 ? 'comparison' : 'cotton test'}</button>)}</div>
    {reference && <p className={css.note}>{s.observed.includes('staged') ? 'The staged straight-carbon comparison is ready.' : 'Replay staged straight carbon at the carbonizing bench to fit the nine-cell comparison.'}</p>}
    <Actions study={s} operate={operate} choices={[['Connect copper leads', { type: 'connect' }],
      [reference ? 'Test straight carbon on nine cells' : 'Close the 18-cell circuit', { type: 'power' }]]} />
    {reference ? s.run.phase === 'benchmark' && <p className={css.readout}>Documented (primary) · 43° deflection · 9 Condit &amp; Hanson cells</p> :
      <><dl className={styles.meters}><div><dt>Bench clock</dt><dd>{notebookTime(s.run.hours)}</dd></div>
        <div><dt>Simulated resistance</dt><dd>{live && !boost ? resistance(s.run.hours, s.post).toFixed(1) + ' Ω' : '—'}</dd></div></dl>
        <p className={css.readout}>{s.run.hours.toFixed(2)} h · {s.run.phase === 'cracked' ? 'Glass cracked' : s.run.phase === 'oxidized' ? 'Filament oxidized' :
          boost ? 'Three gas jets' : live ? 'About half a candle' : 'Switch open'}</p>
        <fieldset><legend>Simulated playback speed</legend><div className={styles.choices}>
          {(Object.keys(MODEL.playback) as Speed[]).map(speed => <button key={speed} aria-pressed={s.speed === speed} onClick={() => operate({ type: 'speed', speed })}>{speed}</button>)}
        </div></fieldset>
        <Actions study={s} operate={operate} choices={[['Add cells · three gas jets', { type: 'boost' }]]} />
        <button aria-expanded={trace} onClick={() => setTrace(!trace)}>{trace ? 'Hide' : 'Show'} modern trace</button>
        {trace && <><CottonTrace run={s.run} post={s.post} /><Note claim={claims.trace} /></>}
      </>}
    <details open={s.run.phase === 'cracked' || undefined}><summary>Batchelor and Upton’s readings</summary><CottonLog study={s} /></details>
    <details><summary>Battery make and instruments</summary><Note claim={claims.cells} /><Note claim={claims.mirror} /><Note claim={claims.fracture} /></details>
    {s.completed === 4 && <Actions study={s} operate={operate} choices={[['Start a fresh sandbox specimen', { type: 'newSpecimen' }]]} />}
  </>
}
function nextStation(s: Study): Station {
  if (s.run.phase === 'oxidized') return 'pump'
  return (['wire', 'bake', 'pump', 'battery', 'battery'] as const)[s.completed]
}
export type CottonDialog = 'notebook' | 'help' | null
type Props = BenchProps & {
  work: VisitorWork; focus: Stop | null; moving: string | null; area: string; go: (id: StopId) => void; leave: () => void
  dialog: CottonDialog; open: (d: CottonDialog) => void; guide: () => void
}
const controls = { wire: WireControls, bake: BakeControls, pump: PumpControls, battery: BatteryControls }
const nav: [StopId, string][] = [['yard', 'Yard'], ['office', 'Main Lab'], ['stair', 'Upstairs'], ['wire', 'Wire and thread'],
  ['bake', 'Carbonizing bench'], ['glass', 'Glass House'], ['pump', 'Pump rack'], ['battery', 'Battery stand']]
export function CottonHud({ study, operate, work, focus, moving, area, go, leave, dialog, open, guide }: Props) {
  const station = focus && isStation(focus.id) ? focus.id : null
  const next = nextStation(study), Bench = station && controls[station]
  const sandbox = study.completed === 4
  const destination = focus?.id === 'yard' ? 'office' : focus?.id === 'glass' ? 'pump' : next
  return <div className={styles.hud + ' ' + css.hud}>
    <header className={styles.header}><div className={styles.identity}>
      <button aria-label="Return to timeline" onClick={() => useExplorer.getState().returnToGateway()}><ArrowLeft size={18} /></button>
      <div><p>Menlo Park · 7–22 October 1879</p><h1>Cotton-thread lamp workshop</h1></div></div>
      <div className={styles.tools}><button aria-label="Open workshop notebook" title="Workshop notebook" onClick={() => open('notebook')}><BookOpen /></button>
        <button aria-label="Walking controls" title="Walking controls" onClick={() => open('help')}><CircleHelp /></button></div></header>
    {Bench && focus ? <aside className={styles.panel} aria-label={focus.name}><div className={styles.panelHead}>
      <div><p>{sandbox ? 'Freeform sandbox' : 'Guided trial ' + (study.completed + 1) + ' of 4'}</p><h2>{focus.name}</h2></div>
      <button aria-label="Leave station" onClick={leave}><X size={17} /></button></div>
      <WorkControls work={work}><Bench study={study} operate={operate} /></WorkControls>
      {study.message && <p className={css.feedback} role="status">Simulated · {study.message}</p>}
      {station !== next && <button className={css.next} onClick={() => go(next)}>Continue at {STOPS[next].name.toLowerCase()} <ArrowRight size={14} /></button>}
      {sandbox && <button onClick={() => open('notebook')}>Read the filed run and later experiments</button>}
    </aside> : <section className={styles.arrival} aria-label="Visitor location"><p>{area}</p><h2>{moving ? 'Walking to ' + moving : focus?.id === 'yard' ? 'Main Laboratory and Glass House' : focus?.name ?? area}</h2>
      {!moving && <><p>{sandbox ? 'Freeform sandbox' : 'Trial ' + (study.completed + 1) + ' · ' + TRIALS[study.completed]}</p>
        <p className={styles.provenance}>{area.includes('Glass') ? 'Interpretive · Bellows table and pump layout' : 'Approximate · Site positions from the circa-1880 map'}</p></>}
      <button className={styles.primary} onClick={moving ? leave : () => go(destination)}>{moving ? 'Stop walking' : destination === 'office' ? 'Enter the Main Laboratory' : 'Visit ' + STOPS[destination].name.toLowerCase()} <ArrowRight size={14} /></button></section>}
    <footer className={styles.footer}><nav aria-label="Walking destinations">{nav.map(([id, name]) =>
      <button key={id} aria-current={focus?.id === id ? 'location' : undefined} onClick={() => go(id)}>{name}</button>)}</nav></footer>
    <Dialog open={!!dialog} onOpenChange={show => { if (!show) open(null) }}><DialogContent className={css.dialog + ' max-h-[85dvh] overflow-y-auto bg-[#f6efe0] text-[#3a2f21] sm:max-w-2xl'} aria-describedby={undefined}>
      <DialogTitle className="pr-8 font-serif text-2xl">{dialog === 'help' ? 'Walking controls' : 'Workshop notebook'}</DialogTitle>
      {dialog === 'notebook' ? <CottonLedger study={study} /> : <><p>Walk with WASD or the arrow keys. Drag to look. Click the floor, a bench or a destination to walk there.</p>
        <p>Press E or Enter near a station to work. Escape releases the bench. Your trials and notebook are saved in this browser.</p>
        <button className={css.textButton} onClick={() => { open(null); guide() }}>Open text guide</button></>}
    </DialogContent></Dialog>
  </div>
}
