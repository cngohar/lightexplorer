import { ArrowLeft, ArrowRight, BookOpen, CircleHelp, Trophy, X } from 'lucide-react'
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog'
import { SWAN_VENUES } from '@/data/swan-era'
import { useExplorer } from '@/lib/explorer-store'
import type { SwanVenue } from '@/lib/store/types'
import { WorkControls } from '../campus/ThirdPersonVisitor'
import type { VisitorWork } from '../campus/visitor-work'
import styles from '../campus/WorkshopHud.module.css'
import { SwanRecords } from './SwanRecords'
import { isStation, type Stop, type StopId, type Venue } from './swan-layout'
import { BURNERS, GAS_JETS, HALL_LAMPS, HOLD_SECONDS, PUMP_PRESSURE, complete, delivered, type Action, type Burner, type LampBurner, type Stage, type Trial } from './swan-simulation'

export type DialogPage = 'ledger' | 'help' | null
type Controls = {
  run: Trial; operate: (action: Action) => void; select: (burner: Burner) => void
  travel: (id: SwanVenue) => void
}
const STAGE_LABELS: Record<Stage, string> = {
  stock: 'On the preparation bench', treated: 'Washed and formed', prepared: 'Ready to pack', posted: 'Parcel at Rock Ferry',
  mounted: 'Globe on pump', rough: 'Rough vacuum', fine: 'Residual gas', exhausted: 'Cold vacuum', outgassed: 'Outgassed under current',
  'sealed-cold': 'Cold-sealed globe', 'sealed-live': 'Outgassed and sealed', 'delivered-cold': 'Cold seal at Newcastle', 'delivered-live': 'Live seal at Newcastle',
}
const SAMPLES: Burner[] = ['paper', 'rod', 'thread']
const SAMPLE_LABELS = { paper: '1860 paper', rod: '1878 carbon pencil', thread: '1880 cotton thread' }
function Preparation({ run, select, operate, travel }: Controls) {
  const burner = run.selected, stage = run.study.stages[burner]
  return <>
    <fieldset><legend>Compare the burners</legend><div className={styles.choices}>{SAMPLES.map(b =>
      <button key={b} aria-pressed={b === burner} onClick={() => select(b)}>{SAMPLE_LABELS[b]}</button>)}</div></fieldset>
    <dl className={styles.meters}><div><dt>Burner trial</dt><dd>{BURNERS[burner].year}</dd></div>
      <div><dt>Estimated resistance</dt><dd>{BURNERS[burner].resistance}</dd></div></dl>
    <p className={styles.note}>{burner === 'paper' ? 'Documented (secondary) · Swan’s porous carbonised paper burned away quickly in the early vacuum. This is a look back at his 1860 trial.' :
      burner === 'rod' ? 'Curatorial / Modern Estimate · A thick, low-resistance carbon pencil draws substantial current.' :
      'Documented (primary) · The 1880 patent treats cotton thread in two parts sulphuric acid to one part water. The washed loop keeps its shape during carbonisation.'}</p>
    <p className={styles.hold} role="status">{STAGE_LABELS[stage]}</p>
    {stage === 'stock' && burner === 'thread' ? <button className={styles.primary} onClick={() => operate({ type: 'treat', burner })}>Treat thread in the 2:1 bath</button> :
      (stage === 'stock' || stage === 'treated') ? <button className={styles.primary} onClick={() => operate({ type: 'prepare', burner })}>
        {burner === 'rod' ? 'Trim the carbon pencil' : burner === 'paper' ? 'Carbonise the paper strip' : 'Carbonise the washed loop'}</button> : null}
    {stage === 'prepared' && (burner === 'paper' ? <p className={styles.note}>Select the 1878 pencil to prepare the first parcel.</p> :
      <button className={styles.primary} onClick={() => operate({ type: 'post', burner })}>Pack and post to Rock Ferry</button>)}
    {burner !== 'paper' && stage !== 'stock' && stage !== 'treated' && stage !== 'prepared' && <div className={styles.choices}>
      <button className={styles.primary} onClick={() => travel(delivered(stage) ? 'lit-phil' : 'rock-ferry')}>{delivered(stage) ? 'Visit the Lit & Phil' : 'Follow parcel to Rock Ferry'} <ArrowRight size={14} /></button>
      {delivered(stage) && <button onClick={() => operate({ type: 'replace', burner })}>Prepare a replacement</button>}
    </div>}
  </>
}
export function pumpBurner(run: Trial): LampBurner {
  const active = (b: LampBurner) => !['stock', 'treated', 'prepared'].includes(run.study.stages[b])
  if (run.selected !== 'paper' && active(run.selected)) return run.selected
  return active('thread') && !active('rod') ? 'thread' : 'rod'
}
function Pump({ run, select, operate, travel }: Controls) {
  const burner = pumpBurner(run), stage = run.study.stages[burner], pressure = PUMP_PRESSURE[stage]
  const arrived = stage !== 'stock' && stage !== 'prepared' && stage !== 'treated'
  return <>
    <fieldset><legend>Burner parcels</legend><div className={styles.choices}>{(['rod', 'thread'] as const).map(b =>
      <button key={b} aria-pressed={b === burner} disabled={['stock', 'prepared', 'treated'].includes(run.study.stages[b])} onClick={() => select(b)}>{BURNERS[b].name}</button>)}</div></fieldset>
    <p className={styles.note} role="status">{arrived ? STAGE_LABELS[stage] : 'The workroom is waiting for a burner from Underhill.'}</p>
    {!arrived && <button className={styles.primary} onClick={() => travel('underhill')}>Visit the preparation bench</button>}
    {stage === 'posted' && <button className={styles.primary} onClick={() => operate({ type: 'mount', burner })}>Blow and mount the globe</button>}
    {pressure !== undefined && <>
      <dl className={styles.meters}><div><dt>Simulated pressure</dt><dd>{pressure} <small>mmHg</small></dd></div><div><dt>Tip-off below</dt><dd>0.1 <small>mmHg</small></dd></div></dl>
      <p className={styles.note}>Simulated · Heat the burner under vacuum to drive out occluded gas. Gas released after cold sealing can ionise and blacken the glass.</p>
      <div className={styles.choices}>
        {stage !== 'exhausted' && stage !== 'outgassed' && <button className={styles.primary} onClick={() => operate({ type: 'pump', burner, heated: false })}>Run the drop pump</button>}
        {(stage === 'fine' || stage === 'exhausted') && <button onClick={() => operate({ type: 'pump', burner, heated: true })}>Heat burner while pumping</button>}
        {pressure < 0.1 && <button onClick={() => operate({ type: 'seal', burner })}>{stage === 'outgassed' ? 'Tip off the outgassed globe' : 'Tip off cold'}</button>}
      </div>
    </>}
    {stage.startsWith('sealed-') && <button className={styles.primary} onClick={() => operate({ type: 'return', burner })}>Post sealed lamp to Newcastle</button>}
    {delivered(stage) && <button className={styles.primary} onClick={() => travel('lit-phil')}>Follow lamp to the Lit & Phil <ArrowRight size={14} /></button>}
  </>
}
function Lecture({ run, operate, travel }: Controls) {
  const seal = delivered(run.study.stages.rod)
  return <>
    <p className={styles.note}>Documented (secondary) · On 3 February 1879 Swan showed the carbon pencil before more than 700 people. The high-current trial replays the failure of 18 December 1878.</p>
    <p className={styles.note}>Documented (primary) · The mounted museum lamp measures 155 × 142 × 65 mm. Its mahogany base carries exposed binding terminals.</p>
    {seal ? <>
      <p className={styles.note}>Curatorial / Modern Estimate · The 2 Ω model pencil draws 2 A at 4 V and 6 A at 12 V. The higher current puts nine times as much power into the burner.</p>
      <div className={styles.choices}>
        <button className={styles.primary} disabled={run.lecture === 'running'} onClick={() => operate({ type: 'lecture', feed: 'limited' })}>Apply limited current</button>
        <button disabled={run.lecture === 'running'} onClick={() => operate({ type: 'lecture', feed: 'excess' })}>Replay excessive current</button>
      </div>
      {(run.lecture === 'running' || run.lecture === 'steady') && <div className={styles.hold}><span>Steady incandescence</span><span>{run.held.toFixed(1)} / {HOLD_SECONDS} s</span><progress aria-label="Simulated lecture hold" value={run.held} max={HOLD_SECONDS} /></div>}
      <p role="status" className={styles.note}>{{
        idle: 'Simulated · The returned pencil is clamped to the heavy supply leads.',
        running: 'Simulated · Current is flowing through the carbon.',
        steady: 'Simulated · Steady carbon-rod demonstration recorded.',
        burnout: 'Simulated · Excess current broke the pencil. Replay the trial on limited current.',
        blackened: 'Simulated · Gas escaped from the cold-sealed pencil and blackened the globe. Send a fresh pencil through live-heated exhaustion.',
      }[run.lecture]}</p>
    </> : <p className={styles.note}>The display shows the museum-scale assembly. Post a sealed carbon pencil from Rock Ferry to power the trial.</p>}
    {(!seal || run.lecture === 'blackened' || run.study.rodProved) && <button onClick={() => travel('underhill')}>{run.study.rodProved ? 'Go to Underhill for the 1880 thread' : 'Return to Underhill'}</button>}
  </>
}
function Switchboard({ run, operate, travel, seeHall, ledger }: Controls & { seeHall: () => void; ledger: () => void }) {
  const seal = delivered(run.study.stages.thread)
  return <>
    <p className={styles.note}>Documented (secondary) · On 20 October 1880 the Lit & Phil hosted Swan’s public-room lighting demonstration.</p>
    <dl className={styles.meters}><div><dt>Gas jets alight</dt><dd>{run.gas ? GAS_JETS : 0} <small>/ {GAS_JETS}</small></dd></div>
      <div><dt>Swan lamps alight</dt><dd>{run.hall === 'lit' ? HALL_LAMPS : 0} <small>/ {HALL_LAMPS}</small></dd></div></dl>
    <div className={styles.choices}>
      <button disabled={run.hall === 'lit'} onClick={() => operate({ type: 'gas' })}>{run.gas ? 'Extinguish 70 gas jets' : 'Relight the gas jets'}</button>
      <button className={styles.primary} disabled={run.gas || !seal} onClick={() => operate({ type: 'feeder' })}>{run.hall === 'lit' ? 'Open the feeder' : 'Light 20 Swan lamps'}</button>
    </div>
    <p className={styles.note} role="status">{run.hall === 'lit' ? 'Simulated · Twenty parchmentised-thread lamps now light the hall.' :
      run.hall === 'blackened' ? 'Simulated · The cold-sealed thread blackened the glass. Return a live-heated thread lamp to try again.' :
      !seal ? 'The switchboard needs a returned 1880 parchmentised-thread lamp. Prepare and post it at Underhill.' :
      run.gas ? 'The thread lamp has arrived. Close the gas stopcock before switching the feeder.' : 'The hall is dark. Close the feeder to light the lamps.'}</p>
    <div className={styles.choices}>{(!seal || run.hall === 'blackened') && <button onClick={() => travel('underhill')}>Return to Underhill</button>}
      <button onClick={seeHall}>View the theatre</button><button onClick={ledger}>Open evidence ledger</button></div>
    <p className={styles.note}>Archival gap · The feeder represents the external supply. Its 1880 power source remains unresolved.</p>
  </>
}

type Props = Controls & {
  venue: Venue; focus: Stop | null; moving: string | null; area: string; is1880: boolean
  work: VisitorWork; go: (id: StopId) => void; leave: () => void
  dialog: DialogPage; openDialog: (page: DialogPage) => void; guide: () => void
}
export function SwanHud(props: Props) {
  const { venue, focus, area, moving, go, leave, travel, guide, run, work, dialog, openDialog, is1880 } = props
  const info = SWAN_VENUES[venue.id], station = focus && isStation(focus.id) ? focus.id : null
  const next = venue.id === 'underhill' ? 'burners' : venue.id === 'rock-ferry' ? 'pump' : is1880 ? 'switchboard' : 'lecture'
  const ledger = () => openDialog('ledger')
  return <div className={styles.hud}>
    <header className={styles.header}>
      <div className={styles.identity}><button aria-label="Return to timeline" onClick={() => useExplorer.getState().returnToGateway()}><ArrowLeft size={18} /></button>
        <div><p>{info.place}</p><h1>{info.name}</h1></div></div>
      <div className={styles.tools}>
        <button aria-label="Swan research ledger" title="Research ledger" onClick={ledger}><BookOpen /></button>
        <button aria-label="Walking controls" title="Walking controls" onClick={() => openDialog('help')}><CircleHelp /></button>
        <button aria-label="Achievement cabinet" title="Achievement cabinet" onClick={() => useExplorer.getState().setAchievementsOpen(true)}><Trophy /></button>
      </div>
    </header>
    {station && focus ? <aside className={styles.panel} aria-label={focus.name}>
      <div className={styles.panelHead}><div><p>{station === 'lecture' ? '3 February 1879' : station === 'switchboard' ? '20 October 1880' : info.short}</p><h2>{focus.name}</h2></div>
        <button aria-label="Leave station" onClick={leave}><X size={17} /></button></div>
      <WorkControls work={work}>
        {station === 'burners' && <Preparation {...props} />}
        {station === 'pump' && <Pump {...props} />}
        {station === 'lecture' && <Lecture {...props} />}
        {station === 'switchboard' && <Switchboard {...props} seeHall={() => go('hall')} ledger={ledger} />}
      </WorkControls>
    </aside> : <section className={styles.arrival} aria-label="Visitor location">
      <p>{area}</p><h2>{moving ? 'Walking to ' + moving : venue.id === 'underhill' ? 'Swan’s conservatory' : venue.id === 'rock-ferry' ? 'Glassblowing and exhaustion' : is1880 ? 'Lighting the lecture theatre' : 'The carbon pencil lecture'}</h2>
      {!moving && <><p>{venue.id === 'lit-phil' && is1880 ? 'Simulated · ' + (run.hall === 'lit' ? 'Twenty Swan lamps illuminate the theatre.' : run.gas ? 'Seventy gas jets illuminate the theatre.' : 'Both supplies are off.') : info.arrival}</p><p className={styles.provenance}>{info.evidence}</p></>}
      <button className={styles.primary} onClick={moving ? leave : () => go(next)}>{moving ? 'Stop walking' : 'Visit the ' + venue.stops.find(s => s.id === next)!.name.toLowerCase()} <ArrowRight size={14} /></button>
    </section>}
    <footer className={styles.footer}>
      <nav aria-label="Walking destinations">{venue.stops.map(s => <button key={s.id} aria-current={focus?.id === s.id ? 'location' : undefined} onClick={() => go(s.id)}>{s.name}</button>)}</nav>
      <nav aria-label="Postal route">{(Object.keys(SWAN_VENUES) as SwanVenue[]).map(id => <button key={id} aria-current={id === venue.id ? 'location' : undefined} onClick={() => travel(id)}>{SWAN_VENUES[id].short}</button>)}</nav>
    </footer>
    <Dialog open={dialog !== null} onOpenChange={open => { if (!open) openDialog(null) }}>
      <DialogContent className="max-h-[85dvh] overflow-y-auto bg-[#f6efdf] text-[#302f27] sm:max-w-2xl" aria-describedby={undefined}>
        <DialogTitle className="pr-6 font-serif text-2xl">{dialog === 'ledger' ? 'Swan’s research ledger' : 'Walking controls'}</DialogTitle>
        {dialog === 'ledger' ? <>
          <section aria-label="Swan research progress" className="space-y-1 border-b border-[#b5a384] pb-3 text-sm">
            <h3 className="font-semibold">{complete(run.study) ? 'Swan carbon-filament study complete' : 'Parcel and lecture record'}</h3>
            {(['rod', 'thread'] as const).map(b => <p key={b}>{BURNERS[b].name} · {STAGE_LABELS[run.study.stages[b]]}</p>)}
            <p>1879 steady demonstration · {run.study.rodProved ? 'Recorded' : 'Pending'}</p>
            <p>1880 hall lighting · {run.study.hallProved ? 'Recorded' : 'Pending'}</p>
          </section><SwanRecords /></> : <div className="space-y-3 text-sm">
            <p>Walk with WASD or the arrow keys. Drag to look. Tap the floor or a walking destination to move there. Press E near a bench to work and Escape to step away.</p>
            <p>The three venue buttons follow the postal route. Use the bench controls to dispatch each parcel. Your parcel stages and completed demonstrations are saved in this browser.</p>
            <button className="underline" onClick={() => { openDialog(null); guide() }}>Open text guide</button>
          </div>}
      </DialogContent>
    </Dialog>
  </div>
}
