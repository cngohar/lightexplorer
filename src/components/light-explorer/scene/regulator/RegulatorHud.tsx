import { ArrowLeft, ArrowRight, BookOpen, CircleHelp, Trophy, X } from 'lucide-react'
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog'
import { CLAIMS } from '@/data/regulator-era'
import { useExplorer } from '@/lib/explorer-store'
import { WorkControls } from '../campus/ThirdPersonVisitor'
import type { VisitorWork } from '../campus/visitor-work'
import styles from '../campus/WorkshopHud.module.css'
import { MODEL, TAPS, VARIANTS, runTime, toCelsius, type Setup, type Variant } from './regulator-model'
import { STOPS, isStation, type Station, type Stop, type StopId } from './regulator-layout'
import { TRIALS, type Action, type Study, type Visit } from './regulator-study'
import type { Inspection } from './RegulatorApparatus'
import { Comparison, LogTable, Note, PatentLedger } from './RegulatorRecords'
import { Trace } from './RegulatorTrace'
import css from './RegulatorHud.module.css'

type Props = {
  state: Visit; work: VisitorWork; focus: Stop | null; area: string; moving: string | null
  operate: (action: Action) => void; configure: (changes: Partial<Setup>) => void
  go: (id: StopId) => void; leave: () => void
  inspection: Inspection; inspect: (mode: Inspection) => void
  trace: boolean; toggleTrace: () => void
  dialog: 'help' | 'ledger' | null; open: (dialog: Props['dialog']) => void; guide: () => void
}
function trialNext(study: Study): Station {
  if (study.completed === 0) return 'wire'
  if (study.completed === 4 || study.air) return 'trials'
  return study.setup.variant === (['unregulated', 'us-214636', 'us-214637'] as const)[study.completed - 1] ? 'battery' : 'assembly'
}
function Wire({ state, operate }: Props) {
  const { cut, end, winding, fastener } = state.study.post
  return <><Note claim={CLAIMS.posts} />
    <p className={css.readout}>{cut ? (end === 'loop' ? winding + ' loop' : 'Straight end') + ' · ' +
      { thumb: 'Thumb-screw', locked: 'Nut + lock-nut', soldered: 'Soldered' }[fastener] : 'Copper on spool'}</p>
    <fieldset disabled={state.run.status === 'running'}><legend>Prepare the leads</legend>
      <div className={styles.choices}><button onClick={() => operate({ type: 'cut' })}>{cut ? 'Cut fresh leads' : 'Cut copper leads'}</button>
        {cut && <>{(['CW', 'CCW'] as const).map(dir => <button key={dir} onClick={() => operate({ type: 'form', end: 'loop', winding: dir })}>{dir === 'CW' ? 'Clockwise loop' : 'Counterclockwise loop'}</button>)}
          <button onClick={() => operate({ type: 'form', end: 'straight', winding })}>Straight end</button>
          <button disabled={end !== 'loop' || fastener !== 'thumb'} onClick={() => operate({ type: 'lock' })}>Fit nut and lock-nut</button>
          <button disabled={fastener !== 'locked'} onClick={() => operate({ type: 'solder' })}>Solder connection</button>
          <button className={styles.primary} onClick={() => operate({ type: 'shake' })}>Test under vibration</button></>}</div></fieldset>
    <Note claim={CLAIMS.winding} />
    <details><summary>Sounder tension fixture</summary><Note claim={CLAIMS.sounder} />
      <button aria-pressed={state.sounderDouble} onClick={() => operate({ type: 'sounder' })}>{state.sounderDouble ? 'Remove second sounder nut' : 'Fit second sounder nut'}</button>
      <p className={css.note}>Simulated · {state.sounderDouble ? 'Two nuts hold the sounder adjustment under vibration.' : 'One nut lets the sounder adjustment drift under vibration.'}</p></details>
  </>
}
function Gap({ state, configure }: Props) {
  const { setup } = state.study
  return <label className={css.slider}>Contact gap · Simulated <output>{setup.gap}%</output>
    <input aria-label="Contact gap" type="range" min={MODEL.minGap} max={MODEL.maxGap} step={MODEL.gapStep} value={setup.gap}
      disabled={state.run.status === 'running'} onChange={e => configure({ gap: Number(e.target.value) })} /></label>
}
function Assembly(props: Props) {
  const { state, operate, configure, inspection, inspect } = props, { setup, completed } = state.study
  const wire = setup.variant === 'us-214636', air = setup.variant === 'us-214637'
  return <>
    <fieldset disabled={state.run.status === 'running'}><legend>Fit an assembly</legend><div className={styles.choices}>
      {(Object.entries(VARIANTS) as [Variant, string][]).map(([variant, name]) =>
        <button key={variant} aria-pressed={variant === setup.variant} onClick={() => operate({ type: 'setup', changes: { variant } })}>{name}</button>)}
    </div></fieldset>
    <Note claim={wire ? CLAIMS.wire : air ? CLAIMS.diaphragm : CLAIMS.baseline} />
    {setup.variant !== 'unregulated' && <Gap {...props} />}
    {completed === 4 && <fieldset disabled={state.run.status === 'running'}><legend>Sandbox assembly</legend>
      <label className={css.field}>Conductor · Documented (primary)<select aria-label="Conductor" value={setup.conductor} onChange={e => configure({ conductor: e.target.value as Setup['conductor'] })}>
        <option value="platinum">Platinum</option><option value="platinum-iridium">Platinum–iridium</option></select></label>
      {wire && <><label className={css.field}>Expansion wire · Documented (primary)<select aria-label="Expansion wire heating" value={setup.mode214636} onChange={e => configure({ mode214636: e.target.value as Setup['mode214636'] })}>
        <option value="current-wire">Fig. 1 · Current-heated wire</option><option value="radiated-heat">Fig. 2 · Radiated heat</option></select></label>
        <label className={css.check}><input type="checkbox" checked={setup.alumJacket} onChange={e => configure({ alumJacket: e.target.checked })} /> Fit alum-water jacket</label></>}
      {air && <><label className={css.field}>Diaphragm · Documented (primary)<select aria-label="Diaphragm mechanism" value={setup.mode214637} onChange={e => configure({ mode214637: e.target.value as Setup['mode214637'] })}>
        <option value="vessel-diaphragm">Fig. 1 · Vessel diaphragm</option><option value="separated-lever">Fig. 3 · Separate lever</option><option value="mercury">Fig. 3 · Mercury</option></select></label>
        <label className={css.check}><input type="checkbox" checked={setup.primaryFault} onChange={e => configure({ primaryFault: e.target.checked })} /> Simulated · Fail primary contact</label><Note claim={CLAIMS.separated} /></>}
      <Note claim={CLAIMS.metals} /></fieldset>}
    <fieldset><legend>Inspect apparatus</legend><div className={styles.choices}>
      {(['Assembly', 'Cutaway', 'Thermal view'] as const).map(mode => <button key={mode} aria-pressed={inspection === mode} onClick={() => inspect(mode)}>{mode}</button>)}
    </div></fieldset>
    <p className={css.note}>{inspection === 'Thermal view' ? 'Simulated · Colour follows the spiral and actuator temperatures.' : 'Interpretive · Fittings, scale and screw detailing are reconstructed.'}</p>
    {trialNext(state.study) !== 'battery' && <button onClick={() => props.go('battery')}>Walk to the test stand <ArrowRight size={14} /></button>}
  </>
}
function TestStandControls(props: Props) {
  const { state, operate, configure, trace, toggleTrace } = props, { run, study } = state, { setup } = study
  const active = run.status === 'running', sandbox = study.completed === 4
  return <>
    <p className={css.readout}>{VARIANTS[setup.variant]} · {setup.conductor === 'platinum' ? 'Platinum' : 'Platinum–iridium'}</p>
    <Note claim={setup.chemistry === 'bunsen' ? CLAIMS.bunsen : CLAIMS.cells} />
    {sandbox ? <fieldset disabled={active}><legend>Sandbox supply</legend>
      <label className={css.field}>Battery<select aria-label="Battery chemistry" value={setup.chemistry} onChange={e => configure({ chemistry: e.target.value as Setup['chemistry'] })}>
        <option value="condit">Condit &amp; Hanson · Documented</option><option value="bunsen">Bunsen · Approximate, Mar–Apr 1879</option></select></label>
      <label className={css.field}>Cells<select aria-label="Cells" value={setup.cells} onChange={e => configure({ cells: Number(e.target.value) })}>
        {TAPS.map(t => <option key={t.cells} value={t.cells}>{t.cells} · {setup.chemistry === 'condit' ? t.label : 'Simulated Bunsen bank'}</option>)}</select></label>
      <label className={css.slider}>Actuator lag · Simulated <output>{setup.lag.toFixed(1)}×</output><input type="range" aria-label="Actuator lag" min={MODEL.minLag} max={MODEL.maxLag} step={MODEL.lagStep}
        value={setup.lag} onChange={e => configure({ lag: Number(e.target.value) })} /></label>
    </fieldset> : <p className={css.readout}>8 cells · Condit &amp; Hanson</p>}
    {setup.variant !== 'unregulated' && <Gap {...props} />}
    {study.completed === 2 && <p className={css.note}>Simulated · Hold repeated shunt cycles for {MODEL.holdSeconds} s. Below {MODEL.chatterGap}% the contacts can chatter. Above {MODEL.lateGap}% the spiral risks fusion.</p>}
    {study.completed === 3 && study.wire && <p className={css.note}>Simulated · Repeat the wire run with the diaphragm at {study.wire.gap}% gap on the same eight cells.</p>}
    <div className={styles.choices}><button className={styles.primary} onClick={() => operate({ type: 'power' })}>
      {active ? 'Open the switch' : run.status === 'fused' ? 'Fit fresh spiral and energize' : 'Energize spiral'}</button></div>
    <p className={css.note}>Simulated · {run.status === 'fused' ? 'Spiral fused. Circuit open.' : run.chatterCount && active ? 'Rapid contact chatter.' :
      active ? run.backupContactClosed ? 'Backup contact carrying the shunt.' : run.shuntClosed ? 'Shunt closed.' : 'Current through spiral.' : 'Circuit open.'}</p>
    {run.postSlipActive && <p className={css.feedback}>Simulated · Lead slipping, {run.postResistance.toFixed(2)} Ω at the post.</p>}
    <dl className={styles.meters}><div><dt>Simulated spiral</dt><dd>{toCelsius(run.spiralKelvin).toFixed(0)} <small>°C</small></dd></div>
      <div><dt>Reflected spot</dt><dd>{run.galvanometerSpotDeflection.toFixed(1)} <small>mm</small></dd></div>
      <div><dt>Run time</dt><dd>{runTime(run).toFixed(1)} <small>s</small></dd></div><div><dt>Shunt closures</dt><dd>{run.closures}</dd></div></dl>
    <Note claim={CLAIMS.mirror} /><LogTable rows={study.rows.slice(-3)} />
    <button aria-pressed={trace} onClick={toggleTrace}>{trace ? 'Hide modern diagnostic overlay' : 'Show modern diagnostic overlay'}</button>
    {trace && <><Trace run={run} /><Note claim={CLAIMS.traces} /></>}
  </>
}
function Trials(props: Props) {
  const { state: { study }, open, operate, go } = props
  return <><p className={css.note}>Simulated · Guided trials</p><ol className={css.trials}>
    {TRIALS.map((label, i) => <li key={label} aria-current={i === study.completed ? 'step' : undefined}><span>{i + 1}. {label}</span>
      <small>{i < study.completed ? 'Recorded' : i === study.completed ? 'In progress' : 'Pending'}</small></li>)}</ol>
    <Comparison study={study} /><Note claim={CLAIMS.comparison} />
    {study.completed === 3 && study.air ? <button className={styles.primary} onClick={() => operate({ type: 'file' })}>File comparison and unlock sandbox</button> :
      study.completed < 4 && <button className={styles.primary} onClick={() => go(trialNext(study))}>Continue trial at {STOPS[trialNext(study)].name.toLowerCase()} <ArrowRight size={14} /></button>}
    {study.completed === 4 && <><h3>Freeform sandbox</h3><p className={css.note}>Fit either patent variant at the assembly bench. Change the battery supply and actuator lag at the test stand.</p>
      <button onClick={() => go('assembly')}>Choose a sandbox assembly <ArrowRight size={14} /></button></>}
    <button onClick={() => open('ledger')}>Read patent ledger</button>
  </>
}
export function RegulatorHud(props: Props) {
  const { state, work, focus, moving, area, go, leave, dialog, open, guide } = props
  const station = focus && isStation(focus.id) ? focus.id : null
  const next = trialNext(state.study)
  return <div className={styles.hud + ' ' + css.hud}>
    <header className={styles.header}><div className={styles.identity}>
      <button aria-label="Return to timeline" onClick={() => useExplorer.getState().returnToGateway()}><ArrowLeft size={19} /></button>
      <div><p>Menlo Park · Oct 1878 – Apr 1879</p><h1>Thermal regulator workshop</h1></div></div>
      <div className={styles.tools}><button aria-label="Open patent ledger" title="Patent ledger" onClick={() => open('ledger')}><BookOpen /></button>
        <button aria-label="Walking controls" title="Walking controls" onClick={() => open('help')}><CircleHelp /></button>
        <button aria-label="Achievement cabinet" title="Achievement cabinet" onClick={() => useExplorer.getState().setAchievementsOpen(true)}><Trophy /></button></div></header>
    {station && focus ? <aside className={styles.panel} aria-label={focus.name}><div className={styles.panelHead}>
      <div><p>{state.study.completed === 4 ? 'Freeform sandbox' : 'Guided trial ' + (state.study.completed + 1) + ' of 4'}</p><h2>{focus.name}</h2></div>
      <button aria-label="Leave station" onClick={leave}><X size={18} /></button></div>
      <WorkControls work={work}>
        {station === 'wire' && <Wire {...props} />}{station === 'assembly' && <Assembly {...props} />}
        {station === 'battery' && <TestStandControls {...props} />}{station === 'trials' && <Trials {...props} />}
      </WorkControls>
      {state.message && <p role="status" className={css.feedback}>Simulated · {state.message}</p>}
      {station !== next && <button className={css.next} onClick={() => go(next)}>Continue at {STOPS[next].name.toLowerCase()} <ArrowRight size={14} /></button>}
    </aside> : <section className={styles.arrival} aria-label="Visitor location"><p>{area}</p><h2>{moving ? 'Walking to ' + moving : 'Menlo Park laboratory'}</h2>
      {!moving && <><p>Documented (primary) · The office, library, model room and machine shop lay below the full-length laboratory.</p>
        <p className={styles.provenance}>Interpretive · Stair and bench positions</p></>}
      <button className={styles.primary} onClick={moving ? leave : () => go(focus?.id === 'yard' ? 'office' : next)}>{moving ? 'Stop walking' : focus?.id === 'yard' ? 'Enter the laboratory' : 'Visit ' + STOPS[next].name.toLowerCase()} <ArrowRight size={14} /></button></section>}
    <footer className={styles.footer}><nav aria-label="Walking destinations">{(['yard', 'office', 'stair', 'wire', 'assembly', 'battery', 'trials'] as const).map(id =>
      <button key={id} aria-current={focus?.id === id ? 'location' : undefined} onClick={() => go(id)}>{STOPS[id].name}</button>)}</nav></footer>
    <Dialog open={dialog !== null} onOpenChange={value => { if (!value) open(null) }}>
      <DialogContent className={css.dialog + ' max-h-[85dvh] overflow-y-auto bg-[#f6efe0] text-[#3a2f21] sm:max-w-2xl'} aria-describedby={undefined}>
        <DialogTitle className="pr-8 font-serif text-2xl">{dialog === 'ledger' ? 'Patent ledger' : 'Walking controls'}</DialogTitle>
        {dialog === 'ledger' ? <PatentLedger study={state.study} /> : <><p>Walk with WASD or the arrow keys. Drag to look around. Click the floor, a bench or a walking destination to follow a route.</p>
          <p>Press E or Enter near a bench to work. Escape leaves the station. The four trials and resistance notebook are saved in this browser.</p>
          <button className={css.textButton} onClick={() => { open(null); guide() }}>Open text guide</button></>}
      </DialogContent></Dialog>
  </div>
}
