import { useState } from 'react'
import { ArrowLeft, ArrowRight, BookOpen, Check, HelpCircle, Trophy, X } from 'lucide-react'
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog'
import { BATTERIES, CELL_BANKS, DEMOLEYNS_SUMMARY, fahrenheit, GLOBE, POWDERS, THERMAL } from '@/data/demoleyns-era'
import { useExplorer } from '@/lib/explorer-store'
import { WorkControls } from '../campus/ThirdPersonVisitor'
import type { VisitorWork } from '../campus/visitor-work'
import type { Inspection } from '../delarue/DeLaRueTubeRig'
import styles from '../campus/WorkshopHud.module.css'
import { DeMoleynsRecords } from './DeMoleynsRecords'
import { STATIONS, type Station, type StationId } from './demoleyns-layout'
import { canClose, transmittedLumens, trialHint, type Reading, type ToolAction, type Trial } from './demoleyns-simulation'

type Operate = (action: ToolAction) => void
function Choices<T extends string | number>({ label, options, selected, choose, name = String, disabled }: {
  label: string; options: readonly T[]; selected: T; choose: (value: T) => void; name?: (value: T) => string; disabled?: boolean
}) {
  return <fieldset disabled={disabled}><legend>{label}</legend><div className={styles.choices}>
    {options.map(value => <button key={value} aria-pressed={selected === value} onClick={() => choose(value)}>{name(value)}</button>)}
  </div></fieldset>
}

function BatteryBench({ run, act }: { run: Trial; act: Operate }) {
  return <>
    <p className={styles.note}>{run.battery === 'membrane'
      ? 'Documented (primary) · Mullins described porous partitions and caoutchouc insulation in 1836.'
      : 'Archival gap · The later Napier account places ammonium chloride at the zinc and ammonium nitrate at the platinum. Its edition and page are uncertain.'}</p>
    <Choices label="Cell construction" options={['membrane', 'napier'] as const} selected={run.battery} name={v => BATTERIES[v]}
      choose={battery => act({ type: 'battery', battery })} disabled={run.closed} />
    <div className={styles.choices}>
      <button disabled={run.closed || run.assembled} onClick={() => act({ type: 'assemble' })}>
        {run.assembled ? 'Cells assembled' : run.battery === 'membrane' ? 'Fit porous partitions' : 'Fit porous pots'}</button>
      <button disabled={run.closed || !run.assembled || run.leads} onClick={() => act({ type: 'leads' })}>
        {run.leads ? 'Leads seated' : 'Seat insulated leads'}</button>
    </div>
    <Choices label="Series bridge bars · reconstruction" options={CELL_BANKS} selected={run.cells} name={n => n + ' cells'}
      choose={cells => act({ type: 'cells', cells })} disabled={run.closed || !run.assembled} />
    <button disabled={run.closed || !run.assembled || run.charge === 1} onClick={() => act({ type: 'recharge' })}>
      Renew cells · {Math.round(run.charge * 100)}% charge</button>
  </>
}
function GlobeBench({ run, act }: { run: Trial; act: Operate }) {
  return <>
    <p className={styles.note}>Documented (secondary) · One platinum spiral descends through the feeding tube. The other rises from the base.</p>
    <fieldset disabled={run.closed}><legend>Platinum spirals</legend><div className={styles.choices}>
      {(['lower', 'upper'] as const).map(spiral => <button key={spiral} disabled={run[spiral]} onClick={() => act({ type: 'fit', spiral })}>
        {run[spiral] ? (spiral === 'upper' ? 'Upper fitted' : 'Lower fitted') : (run.fused && spiral === 'upper' ? 'Replace fused spiral' : 'Fit ' + spiral + ' spiral')}</button>)}
    </div></fieldset>
    <fieldset disabled={run.closed}><legend>Load the glass tube · opens globe to air</legend><div className={styles.choices}>
      {(['boxwood', 'plumbago'] as const).map(powder => <button key={powder} aria-pressed={run.powder === powder && run.hopper > 0}
        onClick={() => act({ type: 'load', powder })}>Load {POWDERS[powder].name.toLowerCase()}</button>)}
    </div></fieldset>
    <dl className={styles.meters}><div><dt>Simulated pressure</dt><dd>{run.mmHg.toFixed(1)} <small>mmHg</small></dd></div>
      <div><dt>Powder remaining</dt><dd>{Math.round(run.hopper * 100)}<small>%</small></dd></div></dl>
    <div className={styles.choices}>
      <button disabled={run.closed} onClick={() => act({ type: 'stroke' })}>Stroke piston</button>
      <button disabled={run.closed || run.mmHg === GLOBE.air} onClick={() => act({ type: 'vent' })}>Admit air</button>
      <button disabled={run.closed || run.soot === 0} onClick={() => act({ type: 'clean' })}>Wipe glass</button>
    </div>
  </>
}
function IgnitionBench({ run, act }: { run: Trial; act: Operate }) {
  return <>
    <Choices label="Gravity feed" options={['off', 'trickle', 'flood'] as const} selected={run.feed}
      name={v => ({ off: 'Off', trickle: 'Trickle', flood: 'Flood' })[v]} choose={feed => act({ type: 'feed', feed })}
      disabled={run.hopper <= 0 || run.fused || run.soot >= GLOBE.blackout} />
    <button className={styles.primary} disabled={!run.closed && !canClose(run)} onClick={() => act({ type: 'switch' })}>
      {run.closed ? 'Open contact' : 'Close contact'}</button>
    <p className="mt-3 text-xs font-semibold">Simulated readings</p>
    <dl className={styles.meters} aria-label="Simulated readings">
      <div><dt>Bridge heat</dt><dd>{Math.round(run.kelvin)} <small>K</small></dd><small>{Math.round(fahrenheit(run.kelvin))} °F</small></div>
      <div><dt>Through glass</dt><dd>{transmittedLumens(run).toFixed(1)} <small>lm</small></dd><small>{Math.round(run.soot * 100)}% soot</small></div>
      <div><dt>Globe pressure</dt><dd>{run.mmHg.toFixed(1)} <small>mmHg</small></dd></div>
      <div><dt>Powder left</dt><dd>{Math.round(run.hopper * 100)}<small>%</small></dd></div>
    </dl>
    <div className={styles.hold}><span>Simulated hold ≥ {THERMAL.qualifying} K</span><strong>{run.held.toFixed(1)} / 10 s</strong>
      <progress value={run.held} max={THERMAL.seconds} aria-label="Continuous incandescent hold" /></div>
    <p className={styles.note}>{run.held >= THERMAL.seconds ? 'Open the contact to end the trial.' : trialHint(run)}</p>
    {run.reading && <p className="font-semibold text-[#365340]"><Check className="inline" size={15} /> Patent trial recorded</p>}
  </>
}

export function DeMoleynsHud({ focus, moving, area, go, leave, run, act, work, inspection, inspect, reading, guide }: {
  focus: Station | null; moving: string | null; area: string; go: (id: StationId) => void; leave: () => void
  run: Trial; act: Operate; work: VisitorWork; inspection: Inspection; inspect: (mode: Inspection) => void
  reading: Reading | null; guide: () => void
}) {
  const [dialog, setDialog] = useState<'help' | 'evidence' | null>(null)
  const id = focus?.id
  const station = !!focus?.width
  const next = id === 'battery' ? 'globe' : id === 'globe' ? 'trial' : id === 'trial' ? 'ledger' : 'street'
  return <div className={styles.hud + ' ' + styles.patent}>
    <header className={styles.header}><div className={styles.identity}>
      <button aria-label="Return to timeline" title="Return to timeline" onClick={() => useExplorer.getState().returnToGateway()}><ArrowLeft size={18} /></button>
      <div><p>Cheltenham <span>·</span> 1841</p><h1>De Moleyns’ workshop</h1></div>
    </div><div className={styles.tools}>
      <button aria-label="Walking controls" title="Walking controls" onClick={() => setDialog('help')}><HelpCircle /></button>
      <button aria-label="Achievement cabinet" title="Achievement cabinet" onClick={() => useExplorer.getState().setAchievementsOpen(true)}><Trophy /></button>
    </div></header>
    {station && focus ? <aside key={id} aria-label={focus.name} className={styles.panel}>
      <div className={styles.panelHead}><div><p>{area}</p><h2>{focus.name}</h2></div>
        <button aria-label="Leave station" onClick={leave}><X size={16} /></button></div>
      <WorkControls work={work}>
        {id === 'battery' && <BatteryBench {...{ run, act }} />}
        {id === 'globe' && <GlobeBench {...{ run, act }} />}
        {id === 'trial' && <IgnitionBench {...{ run, act }} />}
        {(id === 'battery' || id === 'globe') && <>
          {run.closed && <p className={styles.note}>Open the contact at the ignition bench to change the apparatus.</p>}
          <Choices label="Inspect assembly" options={['Assembly', 'Cutaway', 'X-ray'] as const} selected={inspection} choose={inspect} />
        </>}
        {id === 'ledger' && <>
          <p className={styles.note}><strong>Documented (primary)</strong> · British Patent No. 9053, sealed 21 August 1841.</p>
          <p className={styles.note}><strong>Simulated trial</strong> · {reading
            ? `${BATTERIES[reading.battery]}, ${reading.cells} cells, ${POWDERS[reading.powder].name.toLowerCase()}. Held for 10 s at ${Math.round(reading.kelvin)} K, ${reading.mmHg.toFixed(1)} mmHg and ${Math.round(reading.soot * 100)}% soot.`
            : 'A ten-second incandescent hold will enter a reading here.'}</p>
          <button onClick={() => setDialog('evidence')}><BookOpen size={15} /> Read patent and prior-art audit</button>
        </>}
      </WorkControls>
      <button className={styles.primary} onClick={() => go(next)}>
        {id === 'battery' ? 'Walk to globe & pump' : id === 'globe' ? 'Walk to ignition' : id === 'trial' ? 'Walk to patent ledger' : 'Walk back to the street'} <ArrowRight size={14} />
      </button>
    </aside> : <section className={styles.arrival} aria-label="Workshop approach">
      <p>{area}</p><h2>{moving ? 'Walking to ' + moving : id === 'street' ? 'The patent of 1841' : id === 'entry' ? 'Entrance passage' : 'Explore the workshop'}</h2>
      {id === 'street' ? <>
        <p>{DEMOLEYNS_SUMMARY}</p>
        <p className={styles.provenance}>Documented (primary) · Writing as Frederick William Mullins, he described a sustaining battery and rubber insulation in 1836.</p>
        <p className={styles.provenance}>Reconstructed assumption · Regency terrace after the Cheltenham town surveys.</p>
      </> : !moving && <p>Walk with WASD, drag to turn, or choose a destination below. Press E beside a bench to work there.</p>}
      <button className={styles.primary} onClick={moving ? leave : () => go(id === 'street' ? 'entry' : 'battery')}>
        {moving ? 'Stop walking' : id === 'street' ? 'Enter the workshop' : 'Visit the battery bench'} {!moving && <ArrowRight size={15} />}
      </button>
    </section>}
    <footer className={styles.footer}><nav aria-label="Walking destinations">
      {STATIONS.map(s => <button key={s.id} aria-current={id === s.id ? 'location' : undefined} onClick={() => go(s.id)}>{s.name}</button>)}
    </nav></footer>
    <Dialog open={dialog !== null} onOpenChange={v => { if (!v) setDialog(null) }}><DialogContent aria-describedby={undefined} className="max-h-[82dvh] overflow-y-auto bg-[#f7efdf] text-[#2f362c] sm:max-w-2xl">
      <DialogTitle className="font-serif text-2xl">{dialog === 'help' ? 'Walking controls' : 'BP 9053 · Patent and prior-art audit'}</DialogTitle>
      {dialog === 'help' ? <><p>Use WASD to walk. Drag or use the left and right arrow keys to turn the third-person camera. Tap the floor or choose a bench to walk there. E inspects a nearby station and Escape steps away.</p>
        <button className="justify-self-start underline" onClick={() => { setDialog(null); guide() }}>Open text guide</button></> : <DeMoleynsRecords />}
    </DialogContent></Dialog>
  </div>
}
